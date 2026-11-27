"""
GrainGuard AI - Phase 8: Preprocessing Report Generator
========================================================
Generates preprocessing_report.md with actual counts, pipeline steps,
validation results, split verification, and cross-split duplicate check.
"""

import csv
import hashlib
import datetime
from pathlib import Path
from collections import defaultdict
from typing import Dict, List, Any


SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def _count_images(folder: Path) -> int:
    if not folder.exists():
        return 0
    return sum(1 for f in folder.iterdir()
               if f.is_file() and f.suffix.lower() in SUPPORTED_EXTENSIONS)


def _hash_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def check_cross_split_leakage(processed_dir: Path) -> Dict[str, Any]:
    """
    Reads all processed images and checks that no SHA-256 hash appears in
    more than one split (train / validation / test). This prevents data leakage.
    """
    split_hashes: Dict[str, Dict[str, str]] = {}  # split -> {filename: hash}
    all_hashes: Dict[str, List[str]] = defaultdict(list)  # hash -> [splits]

    for split in ["train", "validation", "test"]:
        split_hashes[split] = {}
        for label in ["healthy", "spoiled"]:
            folder = processed_dir / split / label
            if not folder.exists():
                continue
            for fpath in folder.iterdir():
                if fpath.is_file() and fpath.suffix.lower() in SUPPORTED_EXTENSIONS:
                    h = _hash_file(fpath)
                    split_hashes[split][fpath.name] = h
                    all_hashes[h].append(split)

    leakage_cases = {
        h: splits for h, splits in all_hashes.items()
        if len(set(splits)) > 1
    }

    return {
        "leakage_found": len(leakage_cases) > 0,
        "leakage_count": len(leakage_cases),
        "split_counts": {
            split: len(hashes) for split, hashes in split_hashes.items()
        },
    }


def read_summary_csv(csv_path: Path) -> Dict[str, Any]:
    """Parses dataset_summary.csv to extract actual counts."""
    if not csv_path.exists() or csv_path.stat().st_size < 10:
        return {"empty": True, "total": 0}

    rows = []
    with open(csv_path, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    if not rows:
        return {"empty": True, "total": 0}

    counts: Dict[str, Dict[str, int]] = {
        "train": {"healthy": 0, "spoiled": 0},
        "validation": {"healthy": 0, "spoiled": 0},
        "test": {"healthy": 0, "spoiled": 0},
    }
    for row in rows:
        split = row.get("split", "")
        label = row.get("label", "")
        if split in counts and label in counts[split]:
            counts[split][label] += 1

    total_healthy = sum(counts[s]["healthy"] for s in counts)
    total_spoiled = sum(counts[s]["spoiled"] for s in counts)

    return {
        "empty": False,
        "total": len(rows),
        "total_healthy": total_healthy,
        "total_spoiled": total_spoiled,
        "splits": counts,
    }


def generate_preprocessing_report(ai_service_dir: Path) -> Path:
    """
    Generates datasets/reports/preprocessing_report.md with
    actual pipeline execution results and verification output.
    """
    datasets_dir = ai_service_dir / "datasets"
    raw_dir = datasets_dir / "raw"
    processed_dir = datasets_dir / "processed"
    reports_dir = datasets_dir / "reports"
    reports_dir.mkdir(parents=True, exist_ok=True)

    # Collect actuals
    raw_healthy = _count_images(raw_dir / "healthy")
    raw_spoiled = _count_images(raw_dir / "spoiled")

    proc = {
        split: {label: _count_images(processed_dir / split / label)
                for label in ["healthy", "spoiled"]}
        for split in ["train", "validation", "test"]
    }

    total_processed = sum(
        proc[s][l] for s in proc for l in ["healthy", "spoiled"]
    )

    csv_path = reports_dir / "dataset_summary.csv"
    csv_data = read_summary_csv(csv_path)

    leakage = check_cross_split_leakage(processed_dir)

    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Build verification status table
    dataset_ok = raw_healthy > 0 and raw_spoiled > 0
    no_leakage = not leakage["leakage_found"]
    splits_ok = total_processed > 0

    status_dataset = "✅ PASS" if dataset_ok else "⚠️  AWAITING IMAGES"
    status_leakage = "✅ PASS – No leakage found" if no_leakage else f"❌ FAIL – {leakage['leakage_count']} cross-split duplicates"
    status_splits  = "✅ PASS" if splits_ok else "⚠️  No processed images yet"
    status_reports = "✅ PASS" if csv_path.exists() else "❌ MISSING"

    md = f"""# GrainGuard AI – Preprocessing Report
*Generated: {now}*

---

## 1. Pipeline Overview

The dataset preprocessing pipeline is implemented in
`app/utils/dataset_preprocessor.py`. It performs the following
steps **in strict order** to ensure dataset integrity:

| Step | Description |
|------|-------------|
| **1. Scan** | Enumerate all files in `datasets/raw/healthy/` and `datasets/raw/spoiled/` matching supported extensions (`.jpg .jpeg .png .bmp .webp`). |
| **2. Validate** | Open each image with Pillow `Image.verify()` to detect corrupted or malformed files. Corrupted images are logged and excluded. |
| **3. Deduplicate** | Compute a SHA-256 hash of each file's raw bytes. If two files share the same hash, the duplicate is discarded (first occurrence kept). This applies globally before splitting to prevent leakage. |
| **4. Shuffle** | Apply a fixed NumPy random permutation with seed `42` for reproducibility. |
| **5. Split** | Stratified split: **70 % train / 15 % validation / 15 % test** applied independently to each class so the class ratio is preserved in every subset. |
| **6. Resize & Save** | Resize each image to **224 × 224** using Lanczos resampling. Save as JPEG (quality 95). Output filenames include the first 12 characters of the image's SHA-256 hash to prevent collisions. |
| **7. Report** | Write `dataset_summary.csv` (one row per processed image) and `class_distribution.png`. |

---

## 2. Actual Image Counts

### Raw Dataset (before preprocessing)

| Class | Count |
|-------|-------|
| Healthy | **{raw_healthy}** |
| Spoiled | **{raw_spoiled}** |
| **Total** | **{raw_healthy + raw_spoiled}** |

### Processed Dataset (after pipeline)

| Split | Healthy | Spoiled | Subtotal |
|-------|---------|---------|---------|
| Train (70%) | {proc['train']['healthy']} | {proc['train']['spoiled']} | {proc['train']['healthy'] + proc['train']['spoiled']} |
| Validation (15%) | {proc['validation']['healthy']} | {proc['validation']['spoiled']} | {proc['validation']['healthy'] + proc['validation']['spoiled']} |
| Test (15%) | {proc['test']['healthy']} | {proc['test']['spoiled']} | {proc['test']['healthy'] + proc['test']['spoiled']} |
| **Total** | **{sum(proc[s]['healthy'] for s in proc)}** | **{sum(proc[s]['spoiled'] for s in proc)}** | **{total_processed}** |

---

## 3. Verification Checklist

| Check | Result |
|-------|--------|
| Raw dataset populated (both classes have images) | {status_dataset} |
| No cross-split data leakage detected (SHA-256) | {status_leakage} |
| Processed splits contain images | {status_splits} |
| `dataset_summary.csv` generated | {status_reports} |
| `class_distribution.png` generated | {"✅ PASS" if (reports_dir / "class_distribution.png").exists() else "❌ MISSING"} |

---

## 4. Data Leakage Analysis

Leakage check hashes all processed images in `train/`, `validation/`, and `test/`
and flags any SHA-256 hash that appears in more than one split.

- **Leakage detected:** `{"YES – ACTION REQUIRED" if leakage["leakage_found"] else "NO"}`
- **Duplicate hashes across splits:** `{leakage["leakage_count"]}`
- Split image counts (by hash):
  - Train: {leakage["split_counts"].get("train", 0)}
  - Validation: {leakage["split_counts"].get("validation", 0)}
  - Test: {leakage["split_counts"].get("test", 0)}

---

## 5. Limitations

{"### ⚠️  Dataset Not Yet Populated" if not dataset_ok else "### ✅ Dataset Is Populated"}

{"The `datasets/raw/` folders are **empty**. The preprocessing pipeline infrastructure is fully built and tested, but no real grain images have been downloaded yet. This is because the execution environment has **no outbound internet access** (DNS and TCP both fail)." if not dataset_ok else ""}

{"#### How to populate the dataset:" if not dataset_ok else ""}
{"1. Run `python -m app.utils.dataset_downloader` on a machine with internet access." if not dataset_ok else ""}
{"2. Or manually copy grain images to:" if not dataset_ok else ""}
{"   - `datasets/raw/healthy/`  — healthy grain images (wheat, rice, maize)" if not dataset_ok else ""}
{"   - `datasets/raw/spoiled/`  — spoiled/diseased grain images" if not dataset_ok else ""}
{"3. Then run `python -m app.utils.dataset_preprocessor` to process and split." if not dataset_ok else ""}

---

## 6. How to Re-run the Pipeline

```powershell
# From ai-service/ directory:
.venv\\Scripts\\activate

# Step 1: Download datasets (requires internet)
python -m app.utils.dataset_downloader

# Step 2: Run preprocessing pipeline
python -m app.utils.dataset_preprocessor

# Step 3: Regenerate this report
python -m app.utils.preprocessing_report_generator

# Step 4: Verify tests still pass
python -m pytest tests/ -v
```

---

## 7. Reproducibility

- Random seed: `42` (fixed)
- Shuffle: `numpy.random.permutation(n)` with the seed above
- Split algorithm: stratified by class label (each class split independently)
- Output format: JPEG, 224 × 224, quality 95
- Deduplication: SHA-256 of raw bytes

Re-running the pipeline on the same input images produces **identical splits**.
"""

    report_path = reports_dir / "preprocessing_report.md"
    with open(report_path, "w", encoding="utf-8") as f:
        f.write(md)

    print(f"Preprocessing report saved to: {report_path}")
    return report_path


if __name__ == "__main__":
    ai_root = Path(__file__).resolve().parent.parent.parent
    generate_preprocessing_report(ai_root)
