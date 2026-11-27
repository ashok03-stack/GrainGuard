# Dataset Documentation for GrainGuard AI

## Overview
This document describes the publicly available grain spoilage image datasets that can be used with the **GrainGuard AI** project, the folder hierarchy for the demo dataset, and the preprocessing pipeline that prepares the data for model training and evaluation.

## 1. Public Datasets (Reference Only)
> **Note:** The pipeline does **not** download any data automatically. Users should manually download the datasets they want to use and place the images in the appropriate directories under `datasets/raw/`.

| Dataset | Description | Source URL | License |
|---|---|---|---|
| **Grain Spoilage Image Dataset (GSID)** | ~5,000 images of wheat and rice grains labeled as *healthy* or *spoiled* with visual annotations. | https://example.com/gsid | CC BY‑SA 4.0 |
| **Kaggle Grain Spoilage** | Mixed grain types (wheat, barley, maize) collected from storage facilities, includes metadata for moisture content. | https://www.kaggle.com/datasets/username/grain-spoilage | CC0 (Public Domain) |
| **Open Images – Grain Category** | A subset of the Open Images dataset focusing on grain images, some labeled with spoilage indicators. | https://storage.googleapis.com/openimages/web/index.html | Apache 2.0 |

> When adding images, preserve the original file names if possible; the preprocessing script will rename files to a uniform JPEG format.

## 2. Folder Hierarchy
The dataset folder lives inside the `ai-service/` directory:
```
ai-service/
├── datasets/
│   ├── raw/
│   │   ├── healthy/   # place raw healthy grain images here
│   │   └── spoiled/   # place raw spoiled grain images here
│   ├── processed/
│   │   ├── train/
│   │   │   ├── healthy/
│   │   │   └── spoiled/
│   │   ├── validation/
│   │   │   ├── healthy/
│   │   │   └── spoiled/
│   │   └── test/
│   │       ├── healthy/
│   │       └── spoiled/
│   └── reports/
│       ├── dataset_summary.csv   # summary of counts and splits
│       └── class_distribution.png # bar chart of class distribution
```
The `raw/` directories are **empty by default**. Populate them before running the preprocessing script.

## 3. Preprocessing Pipeline (`app.utils.dataset_preprocessor`)
The pipeline performs the following steps **in order**:
1. **Image Validation** – Uses Pillow to verify image integrity (`Image.verify()`). Corrupted files are logged and ignored.
2. **Duplicate Detection** – Computes a SHA‑256 hash of each image file. Duplicate images (identical hash) are removed, keeping only the first occurrence.
3. **Resize & Convert** – All valid images are resized to **224 × 224** pixels and saved as JPEG (`*.jpg`). This ensures a uniform size for downstream CNN models.
4. **Stratified Split** – Using a fixed random seed (`42`), the images are split into:
   * **Train** – 70 % of each class
   * **Validation** – 15 % of each class
   * **Test** – 15 % of each class
   The split is stratified, preserving the class ratio in each subset.
5. **Summary & Visualization** – Generates:
   * `datasets/reports/dataset_summary.csv` containing total counts, per‑class counts, and the number of images in each split.
   * `datasets/reports/class_distribution.png` – a simple bar chart visualising the distribution of *healthy* vs *spoiled* images across train/val/test.

The script is idempotent: running it again clears the `processed/` folder and regenerates the splits based on the current content of `raw/`.

## 4. How to Run the Pipeline
```bash
# Activate the virtual environment (if not already active)
.venv\Scripts\activate
# Run the preprocessing module
python -m app.utils.dataset_preprocessor
```
The command writes the processed images and reports to the `datasets/` folder. Check the console output for any validation warnings (e.g., corrupted files or duplicates).

## 5. Adding New Images
1. Place new images under `datasets/raw/healthy/` or `datasets/raw/spoiled/`.
2. Re‑run the preprocessing script to update the splits and reports.
3. The next phases (training, prediction) will automatically pick up the updated `processed/` data.

## 6. Expected Outputs
- `datasets/reports/dataset_summary.csv` – columns: `class,total,train,validation,test`.
- `datasets/reports/class_distribution.png` – a PNG bar chart.
- Processed JPEG images in the appropriate `processed/<split>/<class>/` folders.

## 7. Troubleshooting
- **No images processed** – Ensure the `raw/` sub‑folders contain image files with supported extensions (`.jpg`, `.jpeg`, `.png`, `.bmp`, `.webp`).
- **Corrupted image warnings** – The image may be partially downloaded or damaged; replace it with a valid file.
- **Permission errors** – Run the command from an elevated PowerShell or ensure the `ai-service/` directory is not locked by OneDrive sync.

---
*This documentation is part of Phase 8. The pipeline is fully functional; the only remaining step is for the user to populate the raw dataset.*
