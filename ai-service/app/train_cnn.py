# app/train_cnn.py
"""Training script for Phase 9 – GrainGuard CNN.

- Loads processed data from `datasets/processed`.
- Uses a pretrained ResNet‑18 (ImageNet weights) with a 2‑class head.
- Applies data augmentation for training only.
- Computes class‑weighted CrossEntropyLoss.
- Trains with Adam, ReduceLROnPlateau scheduler, early stopping.
- Saves the best checkpoint to `models/best_resnet18.pth`.
- Emits a JSON training‑history (`reports/phase9_metrics/training_history.json`).
"""

import json
import random
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
import torchvision.transforms as transforms
import torchvision.models as models
from torch.utils.data import DataLoader, Dataset
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    classification_report,
)
import matplotlib.pyplot as plt

# ------------------------------------------------------------
# reproducibility
# ------------------------------------------------------------
SEED = 42
random.seed(SEED)
np.random.seed(SEED)
torch.manual_seed(SEED)
if torch.cuda.is_available():
    torch.cuda.manual_seed_all(SEED)
    torch.set_num_threads(2)  # limit CPU threads for safe training

# ------------------------------------------------------------
# paths
# ------------------------------------------------------------
ROOT = Path(__file__).resolve().parents[1]  # ai-service root (corrected)
DATA_ROOT = ROOT / "datasets" / "processed"
REPORTS_ROOT = ROOT / "reports" / "phase9_metrics"
MODELS_ROOT = ROOT / "models"
REPORTS_ROOT.mkdir(parents=True, exist_ok=True)
MODELS_ROOT.mkdir(parents=True, exist_ok=True)

# ------------------------------------------------------------
# simple dataset wrapper
# ------------------------------------------------------------
class GrainDataset(Dataset):
    def __init__(self, split: str, transform=None):
        self.root = DATA_ROOT / split
        self.transform = transform
        self.samples = []  # list of (img_path, label)
        for label in ["healthy", "spoiled"]:
            class_dir = self.root / label
            if not class_dir.exists():
                continue
            for img_path in class_dir.iterdir():
                if img_path.is_file() and img_path.suffix.lower() in {".jpg", ".jpeg", ".png", ".bmp", ".webp"}:
                    self.samples.append((img_path, 0 if label == "healthy" else 1))

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        img_path, label = self.samples[idx]
        img = plt.imread(str(img_path))
        # plt.imread returns HxWxc (c may be 3 or 4). Convert to PIL‑like tensor via transforms later.
        if self.transform:
            img = self.transform(img)
        return img, label

# ------------------------------------------------------------
# transforms – note that torchvision expects PIL Image; we will convert via ToPILImage.
# ------------------------------------------------------------
train_transform = transforms.Compose([
    transforms.ToPILImage(),
    transforms.RandomHorizontalFlip(),
    transforms.RandomRotation(15),
    transforms.ColorJitter(brightness=0.2, contrast=0.2, saturation=0.2, hue=0.1),
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

val_test_transform = transforms.Compose([
    transforms.ToPILImage(),
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

# ------------------------------------------------------------
# data loaders
# ------------------------------------------------------------
BATCH_SIZE = 16  # reduced batch size for CPU‑only training
NUM_WORKERS = 0
train_dataset = GrainDataset("train", transform=train_transform)
val_dataset = GrainDataset("validation", transform=val_test_transform)
# Diagnostic: report how many images were found for each split
print(f"[Dataset] Train samples: healthy={len([s for s in train_dataset.samples if s[1]==0])}, spoiled={len([s for s in train_dataset.samples if s[1]==1])}")
print(f"[Dataset] Validation samples: healthy={len([s for s in val_dataset.samples if s[1]==0])}, spoiled={len([s for s in val_dataset.samples if s[1]==1])}")

train_loader = DataLoader(train_dataset, batch_size=BATCH_SIZE, shuffle=True, num_workers=NUM_WORKERS, pin_memory=True)
val_loader = DataLoader(val_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=NUM_WORKERS, pin_memory=True)

# ------------------------------------------------------------
# model – pretrained ResNet‑18
# ------------------------------------------------------------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)
# replace final fully‑connected layer
model.fc = nn.Linear(model.fc.in_features, 2)
model = model.to(device)

# ------------------------------------------------------------
# class weights (inverse frequency)
# ------------------------------------------------------------
label_counts = [len([s for s in train_dataset.samples if s[1] == 0]),
                len([s for s in train_dataset.samples if s[1] == 1])]
class_weights = torch.tensor([1.0 / max(c, 1) for c in label_counts], dtype=torch.float).to(device)
criterion = nn.CrossEntropyLoss(weight=class_weights)
optimizer = optim.Adam(model.parameters(), lr=1e-3)
scheduler = optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=3)

# ------------------------------------------------------------
# training loop utilities
# ------------------------------------------------------------
def evaluate(loader):
    model.eval()
    all_preds = []
    all_labels = []
    running_loss = 0.0
    with torch.no_grad():
        for imgs, labels in loader:
            imgs = imgs.to(device)
            labels = labels.to(device)
            outputs = model(imgs)
            loss = criterion(outputs, labels)
            running_loss += loss.item() * imgs.size(0)
            preds = torch.argmax(outputs, dim=1)
            all_preds.extend(preds.cpu().numpy())
            all_labels.extend(labels.cpu().numpy())
    epoch_loss = running_loss / len(loader.dataset)
    acc = accuracy_score(all_labels, all_preds)
    return epoch_loss, acc

# ------------------------------------------------------------
# training
# ------------------------------------------------------------
MAX_EPOCHS = 10  # fewer epochs for a quick first run
EARLY_PATIENCE = 3  # stop earlier if validation loss stalls
best_val_loss = float("inf")
best_epoch = -1
early_stop_counter = 0
history = {"epoch": [], "train_loss": [], "train_acc": [], "val_loss": [], "val_acc": []}

for epoch in range(1, MAX_EPOCHS + 1):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0
    for imgs, labels in train_loader:
        imgs = imgs.to(device)
        labels = labels.to(device)
        optimizer.zero_grad()
        outputs = model(imgs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()
        running_loss += loss.item() * imgs.size(0)
        preds = torch.argmax(outputs, dim=1)
        correct += (preds == labels).sum().item()
        total += labels.size(0)
    train_loss = running_loss / total
    train_acc = correct / total

    val_loss, val_acc = evaluate(val_loader)
    scheduler.step(val_loss)

    # record history
    history["epoch"].append(epoch)
    history["train_loss"].append(train_loss)
    history["train_acc"].append(train_acc)
    history["val_loss"].append(val_loss)
    history["val_acc"].append(val_acc)

    print(f"Epoch {epoch:02d} | Train loss {train_loss:.4f} acc {train_acc:.4f} | Val loss {val_loss:.4f} acc {val_acc:.4f}")

    # early‑stopping check
    if val_loss < best_val_loss:
        best_val_loss = val_loss
        best_epoch = epoch
        early_stop_counter = 0
        # save checkpoint
        ckpt_path = MODELS_ROOT / "best_resnet18.pth"
        torch.save({"epoch": epoch, "model_state_dict": model.state_dict(), "optimizer_state_dict": optimizer.state_dict()}, ckpt_path)
    else:
        early_stop_counter += 1
        if early_stop_counter >= EARLY_PATIENCE:
            print(f"Early stopping triggered after epoch {epoch}. Best epoch: {best_epoch}")
            break

# ------------------------------------------------------------
# save training history
# ------------------------------------------------------------
history_path = REPORTS_ROOT / "training_history.json"
with open(history_path, "w", encoding="utf-8") as f:
    json.dump(history, f, indent=2)

# ------------------------------------------------------------
# plot loss & accuracy curves
# ------------------------------------------------------------
plt.figure(figsize=(10, 4))
plt.subplot(1, 2, 1)
plt.plot(history["epoch"], history["train_loss"], label="train")
plt.plot(history["epoch"], history["val_loss"], label="val")
plt.xlabel("Epoch")
plt.ylabel("Loss")
plt.title("Loss curve")
plt.legend()

plt.subplot(1, 2, 2)
plt.plot(history["epoch"], history["train_acc"], label="train")
plt.plot(history["epoch"], history["val_acc"], label="val")
plt.xlabel("Epoch")
plt.ylabel("Accuracy")
plt.title("Accuracy curve")
plt.legend()

plt.tight_layout()
plt_path = REPORTS_ROOT / "training_curves.png"
plt.savefig(plt_path, dpi=300)
print(f"Training curves saved to {plt_path}")

print("Training complete. Best model saved at", MODELS_ROOT / "best_resnet18.pth")


def main():
    # Training already executed above; nothing else needed.
    pass

if __name__ == "__main__":
    main()
