# app/evaluate_cnn.py
"""Evaluation script for Phase 9 – GrainGuard CNN.

- Loads the best checkpoint saved by `train_cnn.py`.
- Runs inference on the untouched test split (`datasets/processed/test`).
- Computes accuracy, precision, recall, F1, ROC‑AUC, PR‑AUC, confusion matrix, and a full classification report.
- Saves metrics as JSON and writes a Markdown summary.
- Generates visualizations: confusion‑matrix heatmap, ROC curve, PR curve.
"""

import json
import os
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torchvision.models as models
import torchvision.transforms as transforms
from torch.utils.data import DataLoader, Dataset
import matplotlib.pyplot as plt
import seaborn as sns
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

# ------------------------------------------------------------
# Paths
# ------------------------------------------------------------
ROOT = Path(__file__).resolve().parents[2]
DATA_ROOT = ROOT / "datasets" / "processed"
REPORTS_ROOT = ROOT / "reports" / "phase9_metrics"
MODELS_ROOT = ROOT / "models"
REPORTS_ROOT.mkdir(parents=True, exist_ok=True)

# ------------------------------------------------------------
# Dataset wrapper (same as in train_cnn.py)
# ------------------------------------------------------------
class GrainDataset(Dataset):
    def __init__(self, split: str, transform=None):
        self.root = DATA_ROOT / split
        self.transform = transform
        self.samples = []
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
        if self.transform:
            img = self.transform(img)
        return img, label

# ------------------------------------------------------------
# Transforms for test (no augmentation)
# ------------------------------------------------------------
test_transform = transforms.Compose([
    transforms.ToPILImage(),
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
])

BATCH_SIZE = 32
NUM_WORKERS = 2

test_dataset = GrainDataset("test", transform=test_transform)
test_loader = DataLoader(test_dataset, batch_size=BATCH_SIZE, shuffle=False, num_workers=NUM_WORKERS, pin_memory=True)

# ------------------------------------------------------------
# Load model checkpoint
# ------------------------------------------------------------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model_path = MODELS_ROOT / "best_resnet18.pth"
if not model_path.exists():
    raise FileNotFoundError(f"Model checkpoint not found at {model_path}")

model = models.resnet18(weights=models.ResNet18_Weights.IMAGENET1K_V1)
model.fc = nn.Linear(model.fc.in_features, 2)
checkpoint = torch.load(model_path, map_location=device)
model.load_state_dict(checkpoint["model_state_dict"])
model = model.to(device)
model.eval()

all_preds = []
all_probs = []
all_labels = []
with torch.no_grad():
    for imgs, labels in test_loader:
        imgs = imgs.to(device)
        labels = labels.to(device)
        outputs = model(imgs)
        probs = torch.softmax(outputs, dim=1)[:, 1]  # probability of class "spoiled"
        preds = torch.argmax(outputs, dim=1)
        all_preds.extend(preds.cpu().numpy())
        all_probs.extend(probs.cpu().numpy())
        all_labels.extend(labels.cpu().numpy())

# ------------------------------------------------------------
# Metrics calculation
# ------------------------------------------------------------
accuracy = accuracy_score(all_labels, all_preds)
precision = precision_score(all_labels, all_preds, pos_label=1, zero_division=0)
recall = recall_score(all_labels, all_preds, pos_label=1, zero_division=0)
f1 = f1_score(all_labels, all_preds, pos_label=1, zero_division=0)
roc_auc = roc_auc_score(all_labels, all_probs)
pr_auc = average_precision_score(all_labels, all_probs)
conf_mat = confusion_matrix(all_labels, all_preds)
class_report = classification_report(all_labels, all_preds, target_names=["healthy", "spoiled"], output_dict=True)

metrics = {
    "accuracy": accuracy,
    "precision": precision,
    "recall": recall,
    "f1": f1,
    "roc_auc": roc_auc,
    "pr_auc": pr_auc,
    "confusion_matrix": conf_mat.tolist(),
    "classification_report": class_report,
}

# ------------------------------------------------------------
# Save metrics JSON
# ------------------------------------------------------------
metrics_path = REPORTS_ROOT / "test_metrics.json"
with open(metrics_path, "w", encoding="utf-8") as f:
    json.dump(metrics, f, indent=2)
print(f"Test metrics saved to {metrics_path}")

# ------------------------------------------------------------
# Visualizations
# ------------------------------------------------------------
# Confusion matrix heatmap
plt.figure(figsize=(6, 5))
sns.heatmap(conf_mat, annot=True, fmt="d", cmap="Blues", xticklabels=["healthy", "spoiled"], yticklabels=["healthy", "spoiled"])
plt.xlabel("Predicted")
plt.ylabel("True")
plt.title("Confusion Matrix (Test Set)")
conf_path = REPORTS_ROOT / "confusion_matrix.png"
plt.savefig(conf_path, dpi=300)
plt.close()
print(f"Confusion matrix plot saved to {conf_path}")

# ROC curve
from sklearn.metrics import roc_curve
fpr, tpr, _ = roc_curve(all_labels, all_probs)
plt.figure()
plt.plot(fpr, tpr, label=f"ROC AUC = {roc_auc:.3f}")
plt.plot([0, 1], [0, 1], "--", color="gray")
plt.xlabel("False Positive Rate")
plt.ylabel("True Positive Rate")
plt.title("ROC Curve (Test Set)")
plt.legend(loc="lower right")
roc_path = REPORTS_ROOT / "roc_curve.png"
plt.savefig(roc_path, dpi=300)
plt.close()
print(f"ROC curve saved to {roc_path}")

# Precision‑Recall curve
from sklearn.metrics import precision_recall_curve
prec, rec, _ = precision_recall_curve(all_labels, all_probs)
plt.figure()
plt.plot(rec, prec, label=f"PR AUC = {pr_auc:.3f}")
plt.xlabel("Recall")
plt.ylabel("Precision")
plt.title("Precision‑Recall Curve (Test Set)")
plt.legend(loc="lower left")
pr_path = REPORTS_ROOT / "pr_curve.png"
plt.savefig(pr_path, dpi=300)
plt.close()
print(f"Precision‑Recall curve saved to {pr_path}")

# ------------------------------------------------------------
# Markdown summary (optional quick view)
# ------------------------------------------------------------
md_path = REPORTS_ROOT / "evaluation_summary.md"
with open(md_path, "w", encoding="utf-8") as f:
    f.write("# Test Set Evaluation Summary\n\n")
    f.write(f"**Accuracy:** {accuracy:.4f}\n\n")
    f.write(f"**Precision (spoiled):** {precision:.4f}\n\n")
    f.write(f"**Recall (spoiled):** {recall:.4f}\n\n")
    f.write(f"**F1‑score (spoiled):** {f1:.4f}\n\n")
    f.write(f"**ROC‑AUC:** {roc_auc:.4f}\n\n")
    f.write(f"**PR‑AUC:** {pr_auc:.4f}\n\n")
    f.write("![Confusion Matrix](${conf_path.name})\n\n")
    f.write("![ROC Curve](${roc_path.name})\n\n")
    f.write("![PR Curve](${pr_path.name})\n")
print(f"Markdown summary written to {md_path}")
