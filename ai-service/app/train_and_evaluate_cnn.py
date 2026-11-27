import os
import json
import pathlib
from datetime import datetime
import shutil

import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader
import torchvision
from torchvision import transforms, models

from sklearn.metrics import (accuracy_score, precision_score, recall_score, f1_score,
                             roc_auc_score, average_precision_score, confusion_matrix,
                             roc_curve, precision_recall_curve)
import matplotlib.pyplot as plt
import seaborn as sns

# ------------------- Configuration -------------------
DATA_ROOT = pathlib.Path(os.getenv('AI_SERVICE_ROOT', r'C:\Users\as\OneDrive\Desktop\AI crop\ai-service'))
RAW_DIR = DATA_ROOT / 'datasets' / 'raw'
PROCESSED_DIR = DATA_ROOT / 'datasets' / 'processed'
RESULTS_DIR = DATA_ROOT / 'results' / f'phase9_{datetime.now().strftime("%Y%m%d_%H%M%S")}'
RESULTS_DIR.mkdir(parents=True, exist_ok=True)

BATCH_SIZE = 64
MAX_EPOCHS = 5
PATIENCE = 5
SEED = 42
torch.manual_seed(SEED)

# ------------------- Verify counts -------------------
train_dir = PROCESSED_DIR / 'train'
val_dir = PROCESSED_DIR / 'validation'
test_dir = PROCESSED_DIR / 'test'

if not all(p.is_dir() for p in [train_dir, val_dir, test_dir]):
    raise RuntimeError('Processed train/validation/test directories are missing.')

# Helper to count images per class
def count_images(root):
    classes = [d.name for d in root.iterdir() if d.is_dir()]
    counts = {}
    for cls in classes:
        cls_path = root / cls
        cnt = sum(1 for f in cls_path.rglob('*') if f.is_file() and f.suffix.lower() in {'.jpg', '.jpeg', '.png', '.bmp', '.webp'})
        counts[cls] = cnt
    return counts

train_counts = count_images(train_dir)
val_counts = count_images(val_dir)
test_counts = count_images(test_dir)

print('Train counts:', train_counts)
print('Validation counts:', val_counts)
print('Test counts:', test_counts)

# Save counts info
with open(RESULTS_DIR / 'data_counts.json', 'w') as f:
    json.dump({'train': train_counts, 'validation': val_counts, 'test': test_counts}, f, indent=2)

# ------------------- Data loaders -------------------
# Class mapping (ImageFolder sorts alphabetically)
# We'll enforce mapping to {'healthy':0, 'spoiled':1}
class_to_idx = {'healthy': 0, 'spoiled': 1}

# Transforms
train_transform = transforms.Compose([
    transforms.RandomResizedCrop(224),
    transforms.RandomHorizontalFlip(),
    transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2, hue=0.1),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])
val_test_transform = transforms.Compose([
    transforms.Resize(256),
    transforms.CenterCrop(224),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
])

# Custom datasets to enforce our class mapping
class CustomImageFolder(torch.utils.data.Dataset):
    def __init__(self, root, transform=None):
        self.dataset = torchvision.datasets.ImageFolder(str(root), transform=transform)
        # remap class_to_idx to our expected mapping order
        # ImageFolder creates its own class_to_idx based on alphabetical order. We will map accordingly.
        # Build a map from original idx to our idx (0=healthy,1=spoiled)
        orig_map = self.dataset.class_to_idx
        # Determine which original index corresponds to healthy/spoiled
        mapping = {}
        for name, idx in orig_map.items():
            target = class_to_idx.get(name.lower())
            if target is None:
                raise RuntimeError(f'Unexpected class folder {name} in {root}')
            mapping[idx] = target
        self.idx_map = mapping
        self.transform = transform
    def __len__(self):
        return len(self.dataset)
    def __getitem__(self, i):
        path, orig_label = self.dataset.samples[i]
        img = self.dataset.loader(path)
        if self.transform:
            img = self.transform(img)
        label = self.idx_map[orig_label]
        return img, label

train_dataset = CustomImageFolder(train_dir, transform=train_transform)
val_dataset = CustomImageFolder(val_dir, transform=val_test_transform)
test_dataset = CustomImageFolder(test_dir, transform=val_test_transform)

# Function to create DataLoader with automatic batch size reduction on OOM
def create_loader(dataset, batch_size, shuffle=False):
    return DataLoader(dataset, batch_size=batch_size, shuffle=shuffle, num_workers=2, pin_memory=True)

# ------------------- Model -------------------
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print('Using device:', device)

model = models.resnet18(pretrained=True)
num_ftrs = model.fc.in_features
model.fc = nn.Linear(num_ftrs, 2)
model = model.to(device)

criterion = nn.CrossEntropyLoss()
optimizer = optim.Adam(model.parameters(), lr=1e-3)
scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', factor=0.5, patience=2, verbose=True)

# ------------------- Training Loop -------------------
best_val_loss = float('inf')
best_epoch = -1
early_stop_counter = 0
train_losses, val_losses = [], []
train_accuracies, val_accuracies = [], []

batch_size = BATCH_SIZE
while True:
    try:
        train_loader = create_loader(train_dataset, batch_size, shuffle=True)
        val_loader = create_loader(val_dataset, batch_size, shuffle=False)
        break
    except RuntimeError as e:
        if 'out of memory' in str(e).lower():
            batch_size = max(1, batch_size // 2)
            print(f'GPU OOM, reducing batch size to {batch_size}')
        else:
            raise

for epoch in range(1, MAX_EPOCHS + 1):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0
    for inputs, labels in train_loader:
        inputs = inputs.to(device)
        labels = labels.to(device)
        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        running_loss += loss.item() * inputs.size(0)
        _, preds = torch.max(outputs, 1)
        correct += (preds == labels).sum().item()
        total += labels.size(0)
    epoch_loss = running_loss / total
    epoch_acc = correct / total
    train_losses.append(epoch_loss)
    train_accuracies.append(epoch_acc)

    # Validation
    model.eval()
    val_running_loss = 0.0
    val_correct = 0
    val_total = 0
    with torch.no_grad():
        for inputs, labels in val_loader:
            inputs = inputs.to(device)
            labels = labels.to(device)
            outputs = model(inputs)
            loss = criterion(outputs, labels)
            val_running_loss += loss.item() * inputs.size(0)
            _, preds = torch.max(outputs, 1)
            val_correct += (preds == labels).sum().item()
            val_total += labels.size(0)
    val_epoch_loss = val_running_loss / val_total
    val_epoch_acc = val_correct / val_total
    val_losses.append(val_epoch_loss)
    val_accuracies.append(val_epoch_acc)
    scheduler.step(val_epoch_loss)

    print(f'Epoch {epoch}/{MAX_EPOCHS} - Train loss: {epoch_loss:.4f} Acc: {epoch_acc:.4f} | Val loss: {val_epoch_loss:.4f} Acc: {val_epoch_acc:.4f}')

    # Early stopping check
    if val_epoch_loss < best_val_loss:
        best_val_loss = val_epoch_loss
        best_epoch = epoch
        early_stop_counter = 0
        # Save checkpoint
        ckpt_path = RESULTS_DIR / 'best_model.pth'
        torch.save({
            'epoch': epoch,
            'model_state_dict': model.state_dict(),
            'optimizer_state_dict': optimizer.state_dict(),
            'val_loss': val_epoch_loss,
            'val_accuracy': val_epoch_acc,
            'class_to_idx': class_to_idx
        }, ckpt_path)
    else:
        early_stop_counter += 1
        if early_stop_counter >= PATIENCE:
            print('Early stopping triggered')
            break

# ------------------- Evaluation on Test Set -------------------
# Load best model
ckpt = torch.load(RESULTS_DIR / 'best_model.pth', map_location=device)
model.load_state_dict(ckpt['model_state_dict'])
model.eval()

test_loader = create_loader(test_dataset, batch_size, shuffle=False)
all_labels = []
all_probs = []
all_preds = []
with torch.no_grad():
    for inputs, labels in test_loader:
        inputs = inputs.to(device)
        outputs = model(inputs)
        probs = torch.softmax(outputs, dim=1)[:, 1]  # probability of class 1 (spoiled)
        _, preds = torch.max(outputs, 1)
        all_labels.extend(labels.cpu().numpy())
        all_probs.extend(probs.cpu().numpy())
        all_preds.extend(preds.cpu().numpy())

accuracy = accuracy_score(all_labels, all_preds)
precision = precision_score(all_labels, all_preds, pos_label=1, zero_division=0)
recall = recall_score(all_labels, all_preds, pos_label=1, zero_division=0)
f1 = f1_score(all_labels, all_preds, pos_label=1, zero_division=0)
roc_auc = roc_auc_score(all_labels, all_probs)
pr_auc = average_precision_score(all_labels, all_probs)
conf_mat = confusion_matrix(all_labels, all_preds)

metrics = {
    'accuracy': accuracy,
    'precision': precision,
    'recall': recall,
    'f1_score': f1,
    'roc_auc': roc_auc,
    'pr_auc': pr_auc,
    'confusion_matrix': conf_mat.tolist()
}
with open(RESULTS_DIR / 'test_metrics.json', 'w') as f:
    json.dump(metrics, f, indent=2)
print('Test metrics:', metrics)

# ------------------- Visualizations -------------------
# Training/validation loss & accuracy
plt.figure(figsize=(10,4))
plt.subplot(1,2,1)
plt.plot(range(1, len(train_losses)+1), train_losses, label='Train')
plt.plot(range(1, len(val_losses)+1), val_losses, label='Val')
plt.xlabel('Epoch')
plt.ylabel('Loss')
plt.title('Loss')
plt.legend()
plt.subplot(1,2,2)
plt.plot(range(1, len(train_accuracies)+1), train_accuracies, label='Train')
plt.plot(range(1, len(val_accuracies)+1), val_accuracies, label='Val')
plt.xlabel('Epoch')
plt.ylabel('Accuracy')
plt.title('Accuracy')
plt.legend()
plt.tight_layout()
plt.savefig(RESULTS_DIR / 'train_val_curves.png')

# Confusion matrix heatmap
plt.figure(figsize=(6,5))
sns.heatmap(conf_mat, annot=True, fmt='d', cmap='Blues', xticklabels=['Healthy','Spoiled'], yticklabels=['Healthy','Spoiled'])
plt.ylabel('True')
plt.xlabel('Pred')
plt.title('Confusion Matrix')
plt.savefig(RESULTS_DIR / 'confusion_matrix.png')

# ROC curve
fpr, tpr, _ = roc_curve(all_labels, all_probs)
plt.figure()
plt.plot(fpr, tpr, label=f'ROC AUC = {roc_auc:.3f}')
plt.plot([0,1],[0,1],'--',color='gray')
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.title('ROC Curve')
plt.legend()
plt.savefig(RESULTS_DIR / 'roc_curve.png')

# Precision-Recall curve
precision_vals, recall_vals, _ = precision_recall_curve(all_labels, all_probs)
plt.figure()
plt.plot(recall_vals, precision_vals, label=f'PR AUC = {pr_auc:.3f}')
plt.xlabel('Recall')
plt.ylabel('Precision')
plt.title('Precision-Recall Curve')
plt.legend()
plt.savefig(RESULTS_DIR / 'pr_curve.png')

# Save class mapping info
with open(RESULTS_DIR / 'class_mapping.json', 'w') as f:
    json.dump(class_to_idx, f, indent=2)

print('All results saved to', RESULTS_DIR)
