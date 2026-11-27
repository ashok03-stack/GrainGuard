"""
GrainGuard AI - Dataset Preprocessor & Pipeline Engine
Phase 8: Validation, Deduplication, Standardization, Stratified Splitting, and Audit
"""

import os
import hashlib
import shutil
import glob
from pathlib import Path
from typing import Dict, List, Tuple, Optional, Any
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend for headless execution
import matplotlib.pyplot as plt
from PIL import Image

TARGET_IMAGE_SIZE = (224, 224)  # Standard PyTorch ResNet / MobileNet / CNN input size
SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
RANDOM_SEED = 42


def calculate_file_hash(filepath: Path) -> str:
    """Calculates SHA-256 hash of a file for duplicate detection."""
    hasher = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()


def validate_and_load_image(filepath: Path) -> Optional[Image.Image]:
    """
    Validates image header, checks for corruption, and ensures file is readable.
    Returns RGB PIL Image or None if corrupted.
    """
    try:
        with Image.open(filepath) as img:
            img.verify()  # Check structure without loading full image into RAM

        with Image.open(filepath) as img:
            rgb_img = img.convert("RGB")
            return rgb_img
    except Exception as e:
        print(f"Warning: Corrupted image rejected: {filepath} ({str(e)})")
        return None


class DatasetPipeline:
    def __init__(self, ai_service_dir: Path):
        self.base_dir = ai_service_dir
        self.raw_dir = ai_service_dir / "datasets" / "raw"
        self.processed_dir = ai_service_dir / "datasets" / "processed"
        self.reports_dir = ai_service_dir / "datasets" / "reports"
        self.reports_dir.mkdir(parents=True, exist_ok=True)

    def scan_raw_images(self) -> Dict[str, List[Path]]:
        """Scans raw/healthy and raw/spoiled folders for images."""
        catalog = {"healthy": [], "spoiled": []}
        for label in ["healthy", "spoiled"]:
            folder = self.raw_dir / label
            if folder.exists():
                for fpath in folder.iterdir():
                    if fpath.is_file() and fpath.suffix.lower() in SUPPORTED_EXTENSIONS:
                        catalog[label].append(fpath)
        return catalog

    def run_pipeline(
        self,
        train_ratio: float = 0.70,
        val_ratio: float = 0.15,
        test_ratio: float = 0.15
    ) -> Dict[str, Any]:
        """
        Executes complete preprocessing:
        1. Validation and corruption detection
        2. SHA-256 Deduplication (prevent data leakage across splits)
        3. Uniform resizing (224x224)
        4. Stratified splitting (70% train / 15% validation / 15% test)
        5. Summary table export and class distribution plot generation
        """
        assert abs(train_ratio + val_ratio + test_ratio - 1.0) < 1e-4, "Splits must sum to 1.0"
        np.random.seed(RANDOM_SEED)

        raw_catalog = self.scan_raw_images()
        records: List[Dict[str, Any]] = []
        seen_hashes = set()

        valid_samples: Dict[str, List[Tuple[Path, str, Image.Image]]] = {"healthy": [], "spoiled": []}

        for label, file_list in raw_catalog.items():
            for fpath in file_list:
                file_hash = calculate_file_hash(fpath)
                if file_hash in seen_hashes:
                    print(f"Duplicate image skipped: {fpath.name}")
                    continue
                seen_hashes.add(file_hash)

                img = validate_and_load_image(fpath)
                if img is None:
                    continue  # corrupted

                valid_samples[label].append((fpath, file_hash, img))

        total_healthy = len(valid_samples["healthy"])
        total_spoiled = len(valid_samples["spoiled"])
        total_valid = total_healthy + total_spoiled

        print(f"\n--- DATASET SCAN AUDIT ---")
        print(f"Valid Healthy Samples: {total_healthy}")
        print(f"Valid Spoiled Samples: {total_spoiled}")
        print(f"Total Unique Valid Samples: {total_valid}")

        if total_valid > 0:
            for split in ["train", "validation", "test"]:
                for label in ["healthy", "spoiled"]:
                    target_dir = self.processed_dir / split / label
                    shutil.rmtree(target_dir, ignore_errors=True)
                    target_dir.mkdir(parents=True, exist_ok=True)

            for label in ["healthy", "spoiled"]:
                samples = valid_samples[label]
                n = len(samples)
                if n == 0:
                    continue

                indices = np.random.permutation(n)
                n_train = int(round(n * train_ratio))
                n_val = int(round(n * val_ratio))
                train_idx = indices[:n_train]
                val_idx = indices[n_train:n_train + n_val]
                test_idx = indices[n_train + n_val:]

                split_assignments = [
                    ("train", train_idx),
                    ("validation", val_idx),
                    ("test", test_idx)
                ]

                for split_name, idx_list in split_assignments:
                    target_folder = self.processed_dir / split_name / label
                    for i in idx_list:
                        fpath, fhash, img = samples[i]
                        resized_img = img.resize(TARGET_IMAGE_SIZE, Image.Resampling.LANCZOS)
                        save_name = f"{label}_{fhash[:12]}.jpg"
                        dest_path = target_folder / save_name
                        resized_img.save(dest_path, "JPEG", quality=95)

                        records.append({
                            "original_filename": fpath.name,
                            "processed_filename": save_name,
                            "sha256": fhash,
                            "label": label,
                            "split": split_name,
                            "original_width": img.width,
                            "original_height": img.height,
                            "processed_width": TARGET_IMAGE_SIZE[0],
                            "processed_height": TARGET_IMAGE_SIZE[1]
                        })

        df = pd.DataFrame(records)
        summary_csv_path = self.reports_dir / "dataset_summary.csv"
        df.to_csv(summary_csv_path, index=False)
        print(f"Saved dataset summary CSV to: {summary_csv_path}")

        chart_path = self.reports_dir / "class_distribution.png"
        self._generate_distribution_chart(df, total_healthy, total_spoiled, chart_path)

        return {
            "total_healthy": total_healthy,
            "total_spoiled": total_spoiled,
            "total_valid": total_valid,
            "summary_csv": str(summary_csv_path),
            "chart_image": str(chart_path)
        }

    def _generate_distribution_chart(self, df: pd.DataFrame, total_h: int, total_s: int, output_path: Path):
        fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 5))

        classes = ["Healthy Grain", "Spoiled Grain"]
        counts = [total_h, total_s]
        colors = ["#2e7d32", "#c62828"]

        bars = ax1.bar(classes, counts, color=colors, width=0.5)
        ax1.set_title("Overall Class Distribution (Ground Truth)", fontsize=12, fontweight="bold")
        ax1.set_ylabel("Number of Samples")
        for bar in bars:
            height = bar.get_height()
            ax1.annotate(f"{height}",
                         xy=(bar.get_x() + bar.get_width() / 2, height),
                         xytext=(0, 3), textcoords="offset points",
                         ha="center", va="bottom", fontweight="bold")

        if not df.empty:
            split_df = df.groupby(["split", "label"]).size().unstack(fill_value=0)
            split_df.plot(kind="bar", stacked=True, ax=ax2, color=["#2e7d32", "#c62828"])
            ax2.set_title("Stratified Train (70%) / Val (15%) / Test (15%)", fontsize=12, fontweight="bold")
            ax2.set_ylabel("Count")
            ax2.set_xlabel("Split")
            ax2.legend(["Healthy", "Spoiled"])
        else:
            ax2.text(0.5, 0.5, "Awaiting Raw Image Ingestion\n(Sample Counts: 0)",
                     ha="center", va="center", transform=ax2.transAxes, fontsize=11, color="gray")
            ax2.set_title("Split Breakdown", fontsize=12)

        plt.tight_layout()
        plt.savefig(output_path, dpi=300)
        plt.close()
        print(f"Saved distribution chart to: {output_path}")


if __name__ == "__main__":
    ai_root = Path(__file__).resolve().parent.parent.parent
    pipeline = DatasetPipeline(ai_root)
    result = pipeline.run_pipeline()
    print("Dataset pipeline execution finished successfully.")
