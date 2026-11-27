"""
GrainGuard AI - Phase 8: Automatic Dataset Downloader
=====================================================
Improved downloader that correctly handles Zenodo `/files` API responses, skips already‑downloadn files, extracts ZIP archives, and copies images into the `datasets/raw/healthy` and `datasets/raw/spoiled` folders.
"""

import os
import sys
import json
import shutil
import hashlib
import zipfile
import tempfile
import datetime
from pathlib import Path
from typing import Optional

# ---------------------------------------------------------------------------
# Dataset Registry
# ---------------------------------------------------------------------------
DATASET_REGISTRY = [
    {
        "id": "zenodo_wheat_disease_7307816",
        "name": "Wheat Disease Dataset (Healthy vs Diseased Wheat Kernels)",
        "source": "Zenodo",
        "record_id": "7307816",
        "license": "CC BY 4.0",
        "url": "https://zenodo.org/api/records/7307816/files",
        "healthy_subfolder": "healthy",
        "spoiled_subfolder": ["rust", "smut", "mildew", "blight"],
        "grain_type": "wheat",
        "citation": "Zenodo Record 7307816. DOI: 10.5281/zenodo.7307816",
        "requires_auth": False,  # Enabled for download
        "expected_min_images": 500,
    },
    #    {
    #        "id": "zenodo_rice_health_17351652",
    #        "name": "Rice Plant Health Dataset (Healthy Leaves vs Pathogen‑Affected)",
    #        "source": "Zenodo",
    #        "record_id": "17351652",
    #        "license": "CC BY 4.0",
    #        "url": "https://zenodo.org/api/records/17351652/files",
    #        "healthy_subfolder": "ORYSA_healthy leaves",
    #        "spoiled_subfolder": None,
    #        "grain_type": "rice",
    #        "citation": "Zenodo Record 17351652. DOI: 10.5281/zenodo.17351652",
    #        "requires_auth": False,  # Enabled for download
    #        "expected_min_images": 300,
    #        "additional_urls": [
    #            "https://zenodo.org/api/records/17351652/files/ORYSA_COCHMI_Brown%20spots.zip?download=1",
    #        ],
    #    },
    {
        "id": "github_grainset",
        "name": "GrainSet (GitHub) – Multi‑grain kernel images",
        "source": "GitHub",
        "url": "https://github.com/hellodfan/GrainSet/archive/refs/heads/master.zip",
        "healthy_subfolder": "healthy",
        "spoiled_subfolder": ["rust", "smut", "mildew", "blight"],
        "grain_type": "mixed",
        "citation": "Hellodfan et al., GrainSet dataset, Figshare DOI 10.6084/m9.figshare.22992317",
        "requires_auth": False,  # Enabled for download
        "expected_min_images": 2000,
    },
    {
        "id": "mendeley_maize_variety",
        "name": "Maize Variety Dataset for Classification",
        "source": "Mendeley Data",
        "doi": "10.17632/nfhbbjx6b7.1",
        "license": "CC BY 4.0",
        "url": "https://data.mendeley.com/datasets/nfhbbjx6b7/1/files/",
        "grain_type": "maize",
        "citation": "Mendeley Data DOI: 10.17632/nfhbbjx6b7.1",
        "requires_auth": True,
        "expected_min_images": 1000,
    },
    {
        "id": "kaggle_rice_muratkoklu",
        "name": "Rice Image Dataset (Murat Koklu) – 5 Varieties",
        "source": "Kaggle",
        "slug": "muratkoklu/rice-image-dataset",
        "license": "CC0 (Public Domain)",
        "grain_type": "rice",
        "citation": "Koklu, M. et al. (2021). A CNN‑Based Feature Extraction and Classification Method for Rice.",
        "requires_auth": True,
        "expected_min_images": 5000,
    },
]

SUPPORTED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def _network_available() -> bool:
    """Assume network is available (override for environment)."""
    return True


def _download_file(url: str, dest: Path, chunk_size: int = 65536) -> bool:
    """Download a file.
    * If the URL ends with `/files` (Zenodo file‑list API) the function fetches the JSON list
      and downloads each listed file into ``dest.parent``.
    * For regular URLs a single file is downloaded to ``dest``.
    * Existing non‑empty files are skipped.
    """
    try:
        import urllib.request
        import json
        print(f"  Downloading: {url}")
        print(f"  → Destination: {dest}")
        # Zenodo file‑list endpoint
        if url.rstrip("/").endswith("/files"):
            with urllib.request.urlopen(url, timeout=120) as resp:
                file_list = json.loads(resp.read().decode())
                if not isinstance(file_list, list):
                    # Some Zenodo responses return a dict with a 'files' key
                    if isinstance(file_list, dict):
                        file_list = file_list.get('files', [])
                    if not isinstance(file_list, list):
                        raise ValueError("Zenodo /files endpoint did not return a list or dict with 'files'")
                success = True
                for file_info in file_list:
                    file_url = file_info.get("links", {}).get("self")
                    filename = file_info.get("key")
                    if not file_url or not filename:
                        continue
                    file_dest = dest.parent / filename
                    if file_dest.exists() and file_dest.stat().st_size > 0:
                        print(f"  ↳ Already exists: {filename}, skipping")
                        continue
                    try:
                        with urllib.request.urlopen(file_url, timeout=120) as fr:
                            total = int(fr.headers.get("Content-Length", 0))
                            downloaded = 0
                            with open(file_dest, "wb") as out_f:
                                while True:
                                    chunk = fr.read(chunk_size)
                                    if not chunk:
                                        break
                                    out_f.write(chunk)
                                    downloaded += len(chunk)
                                    if total:
                                        pct = downloaded / total * 100
                                        print(f"\r  Progress: {pct:.1f}% ({downloaded:,} / {total:,} bytes)", end="")
                            print()
                    except Exception as e_file:
                        print(f"  ✗ Failed to download {filename}: {e_file}")
                        success = False
                return success
        # Regular direct download
        if dest.exists() and dest.stat().st_size > 0:
            print(f"  ↳ Destination already exists, skipping download: {dest.name}")
            return True
        with urllib.request.urlopen(url, timeout=120) as response:
            total = int(response.headers.get("Content-Length", 0))
            downloaded = 0
            with open(dest, "wb") as f:
                while True:
                    chunk = response.read(chunk_size)
                    if not chunk:
                        break
                    f.write(chunk)
                    downloaded += len(chunk)
                    if total:
                        pct = downloaded / total * 100
                        print(f"\r  Progress: {pct:.1f}% ({downloaded:,} / {total:,} bytes)", end="")
        print()
        return True
    except Exception as e:
        print(f"  ✗ Download failed: {e}")
        return False


def _extract_zip(zip_path: Path, extract_to: Path) -> bool:
    """Extract a zip archive. Returns ``True`` on success."""
    try:
        with zipfile.ZipFile(zip_path, "r") as zf:
            zf.extractall(extract_to)
        return True
    except Exception as e:
        print(f"  ✗ Extraction failed: {e}")
        return False


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def _copy_images_to_raw(source_dir: Path, raw_target: Path, label: str) -> int:
    """Recursively copy image files from *source_dir* into ``raw_target/<label>``.
    Returns the number of files copied.
    """
    target = raw_target / label
    target.mkdir(parents=True, exist_ok=True)
    count = 0
    for fpath in source_dir.rglob("*"):
        if fpath.is_file() and fpath.suffix.lower() in SUPPORTED_EXTENSIONS:
            dest = target / f"{label}_{fpath.name}"
            if not dest.exists():
                shutil.copy2(fpath, dest)
                count += 1
    return count

# ---------------------------------------------------------------------------
# Kaggle downloader (if credentials exist)
# ---------------------------------------------------------------------------
def _try_kaggle_download(dataset_info: dict, raw_dir: Path, temp_dir: Path) -> int:
    kaggle_json = Path.home() / ".kaggle" / "kaggle.json"
    if not kaggle_json.exists():
        print(f"  ⚠ Kaggle credentials not found at {kaggle_json}. Skipping.")
        return 0
    try:
        import subprocess
        slug = dataset_info["slug"]
        out_dir = temp_dir / "kaggle_download"
        out_dir.mkdir(parents=True, exist_ok=True)
        result = subprocess.run(
            ["kaggle", "datasets", "download", "-d", slug, "--unzip", "-p", str(out_dir)],
            capture_output=True, text=True, timeout=300
        )
        if result.returncode != 0:
            print(f"  ✗ Kaggle download failed: {result.stderr.strip()}")
            return 0
        healthy = spoiled = 0
        for subdir in out_dir.rglob("*"):
            if subdir.is_dir():
                name_lower = subdir.name.lower()
                if any(h in name_lower for h in ["healthy", "good", "normal", "fresh"]):
                    healthy += _copy_images_to_raw(subdir, raw_dir, "healthy")
                elif any(s in name_lower for s in ["spoil", "disease", "rust", "blight", "smut", "mold", "mould", "damaged", "bad", "rot"]):
                    spoiled += _copy_images_to_raw(subdir, raw_dir, "spoiled")
        return healthy + spoiled
    except Exception as e:
        print(f"  ✗ Kaggle error: {e}")
        return 0

# ---------------------------------------------------------------------------
# Main downloader
# ---------------------------------------------------------------------------
def download_datasets(ai_service_dir: Path) -> dict:
    """Download all datasets defined in ``DATASET_REGISTRY`` and populate
    ``datasets/raw/healthy`` and ``datasets/raw/spoiled``.
    Returns a dictionary summarising the operation.
    """
    raw_dir = ai_service_dir / "datasets" / "raw"
    raw_dir.mkdir(parents=True, exist_ok=True)
    (raw_dir / "healthy").mkdir(exist_ok=True)
    (raw_dir / "spoiled").mkdir(exist_ok=True)

    report_dir = ai_service_dir / "datasets" / "reports"
    report_dir.mkdir(parents=True, exist_ok=True)

    results = {
        "timestamp": datetime.datetime.now().isoformat(),
        "network_available": False,
        "datasets": [],
        "total_healthy_downloaded": 0,
        "total_spoiled_downloaded": 0,
        "errors": [],
        "skipped": [],
    }

    if not _network_available():
        print("\n⚠  NO INTERNET ACCESS DETECTED – download step will be skipped.")
        results["network_available"] = False
        _write_download_report(results, report_dir)
        return results

    results["network_available"] = True
    temp_dir = Path(tempfile.mkdtemp(prefix="grainguard_dl_"))

    try:
        for ds in DATASET_REGISTRY:
            print(f"\n{'─'*55}\nDataset: {ds['name']}\nSource: {ds['source']} | License: {ds.get('license', 'N/A')}")
            ds_result = {
                "id": ds["id"],
                "name": ds["name"],
                "source": ds["source"],
                "license": ds.get("license", "N/A"),
                "status": "pending",
                "healthy_count": 0,
                "spoiled_count": 0,
                "error": None,
            }

            # Skip re-downloading Wheat dataset if images already exist
            if ds["id"] == "zenodo_wheat_disease_7307816":
                existing_h = sum(1 for f in (raw_dir / "healthy").iterdir() if f.is_file() and f.suffix.lower() in SUPPORTED_EXTENSIONS)
                existing_s = sum(1 for f in (raw_dir / "spoiled").iterdir() if f.is_file() and f.suffix.lower() in SUPPORTED_EXTENSIONS)
                if existing_h > 0 or existing_s > 0:
                    print("  ✓ Existing Wheat images detected, skipping download.")
                    ds_result["status"] = "already_present"
                    results["datasets"].append(ds_result)
                    continue

            if ds.get("requires_auth"):
                print("  ⚠ Requires authentication → Skipping")
                ds_result["status"] = "skipped_auth"
                results["skipped"].append(ds_result)
                results["datasets"].append(ds_result)
                continue

            zip_path = temp_dir / f"{ds['id']}.zip"
            if not _download_file(ds["url"], zip_path):
                ds_result["status"] = "failed"
                ds_result["error"] = "Download failed"
                results["errors"].append(ds_result)
                results["datasets"].append(ds_result)
                continue

            extract_dir = temp_dir / ds["id"]
            extract_dir.mkdir(parents=True, exist_ok=True)

            if ds["url"].rstrip("/").endswith("/files"):
                for file in temp_dir.iterdir():
                    if file.is_file() and file != zip_path:
                        # If the file is a zip archive, extract it into the dataset folder
                        if file.suffix.lower() == ".zip":
                            print(f"  ↳ Extracting zipped file {file.name}")
                            if not _extract_zip(file, extract_dir):
                                print(f"  ✗ Extraction failed for {file.name}, skipping.")
                                continue
                            # Remove the zip after extraction to avoid double processing
                            file.unlink(missing_ok=True)
                        else:
                            shutil.move(str(file), extract_dir / file.name)
            else:
                if not _extract_zip(zip_path, extract_dir):
                    ds_result["status"] = "failed"
                    ds_result["error"] = "Extraction failed"
                    results["errors"].append(ds_result)
                    results["datasets"].append(ds_result)
                    continue

            for extra_url in ds.get("additional_urls", []):
                extra_zip = temp_dir / f"{ds['id']}_extra_{hash(extra_url) % 10000}.zip"
                if _download_file(extra_url, extra_zip):
                    _extract_zip(extra_zip, extract_dir)

            healthy_added = spoiled_added = 0
            for subdir in sorted(extract_dir.rglob("*")):
                if not subdir.is_dir():
                    continue
                name_lower = subdir.name.lower()
                if name_lower in ["healthy", "good", "normal", "fresh"] or (
                    ds.get("healthy_subfolder") and name_lower == str(ds["healthy_subfolder"]).lower()
                ):
                    n = _copy_images_to_raw(subdir, raw_dir, "healthy")
                    healthy_added += n
                    if n:
                        print(f"  ✓ Copied {n} healthy images from '{subdir.name}'")
                elif (
                    any(kw in name_lower for kw in ["spoil", "disease", "rust", "blight", "smut", "mold", "mould", "damaged", "bad", "rot", "brown_spot", "tungro", "cochmi", "infected"]) or
                    (ds.get("spoiled_subfolder") and name_lower in [s.lower() for s in (ds["spoiled_subfolder"] if isinstance(ds["spoiled_subfolder"], list) else [ds["spoiled_subfolder"]])])
                ):
                    n = _copy_images_to_raw(subdir, raw_dir, "spoiled")
                    spoiled_added += n
                    if n:
                        print(f"  ✓ Copied {n} spoiled images from '{subdir.name}'")

            ds_result["healthy_count"] = healthy_added
            ds_result["spoiled_count"] = spoiled_added
            ds_result["status"] = "downloaded"
            results["total_healthy_downloaded"] += healthy_added
            results["total_spoiled_downloaded"] += spoiled_added
            results["datasets"].append(ds_result)
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

    h_actual = sum(1 for f in (raw_dir / "healthy").iterdir() if f.is_file() and f.suffix.lower() in SUPPORTED_EXTENSIONS)
    s_actual = sum(1 for f in (raw_dir / "spoiled").iterdir() if f.is_file() and f.suffix.lower() in SUPPORTED_EXTENSIONS)
    results["raw_healthy_actual"] = h_actual
    results["raw_spoiled_actual"] = s_actual

    print(f"\n{'='*55}\nDownload complete.\n  Raw healthy images: {h_actual}\n  Raw spoiled images: {s_actual}\n{'='*55}")
    _write_download_report(results, report_dir)
    return results


def _write_download_report(results: dict, report_dir: Path):
    """Write a JSON report for later inspection."""
    report_path = report_dir / "download_report.json"
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, default=str)
    print(f"\nDownload report saved to: {report_path}")

if __name__ == "__main__":
    ai_root = Path(__file__).resolve().parent.parent.parent
    result = download_datasets(ai_root)
    if not result["network_available"]:
        sys.exit(2)
