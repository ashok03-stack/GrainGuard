
import os, json, urllib.request, zipfile, shutil, sys
from pathlib import Path

# Define paths
ai_root = Path(r'C:\Users\as\OneDrive\Desktop\AI crop\ai-service')
raw_dir = ai_root / 'datasets' / 'raw'
raw_dir.mkdir(parents=True, exist_ok=True)
(raw_dir / 'healthy').mkdir(exist_ok=True)
(raw_dir / 'spoiled').mkdir(exist_ok=True)
temp_dir = ai_root / 'temp_downloads'
temp_dir.mkdir(parents=True, exist_ok=True)

def download(url, dest_path):
    print(f'Downloading {url} to {dest_path}')
    with urllib.request.urlopen(url, timeout=120) as resp, open(dest_path, 'wb') as out:
        shutil.copyfileobj(resp, out)
    return dest_path

# 1. Wheat Zenodo files endpoint
zenodo_api = 'https://zenodo.org/api/records/7307816/files'
with urllib.request.urlopen(zenodo_api) as resp:
    file_list = json.loads(resp.read().decode())

for file_info in file_list:
    file_url = file_info.get('links', {}).get('self')
    filename = file_info.get('key')
    if not file_url or not filename:
        continue
    dest = temp_dir / filename
    if not dest.exists():
        download(file_url, dest)

# 2. GrainSet zip
grainset_url = 'https://github.com/hellodfan/GrainSet/archive/refs/heads/master.zip'
grains_zip = temp_dir / 'grainset_master.zip'
if not grains_zip.exists():
    download(grainset_url, grains_zip)

# Extract all zip files in temp_dir
for zip_path in temp_dir.glob('*.zip'):
    extract_to = temp_dir / zip_path.stem
    extract_to.mkdir(parents=True, exist_ok=True)
    print(f'Extracting {zip_path} to {extract_to}')
    with zipfile.ZipFile(zip_path, 'r') as zf:
        zf.extractall(extract_to)

SUPPORTED = {'.jpg', '.jpeg', '.png', '.bmp', '.webp'}

def copy_images(src_root: Path):
    for root, dirs, files in os.walk(src_root):
        for f in files:
            ext = Path(f).suffix.lower()
            if ext not in SUPPORTED:
                continue
            src_path = Path(root) / f
            # Determine label heuristically
            parts = Path(root).parts
            label = None
            for part in parts:
                low = part.lower()
                if low in ('healthy', 'good', 'normal', 'fresh'):
                    label = 'healthy'
                    break
                if any(k in low for k in ['spoil','disease','rust','blight','smut','mold','mould','damaged','bad','rot','brown_spot','tungro','cochmi','infected']):
                    label = 'spoiled'
                    break
            if label is None:
                continue
            dest_dir = raw_dir / label
            dest_dir.mkdir(parents=True, exist_ok=True)
            dest_path = dest_dir / f"{label}_{src_path.name}"
            shutil.copy2(src_path, dest_path)

# Process extracted directories
for extracted in temp_dir.iterdir():
    if extracted.is_dir():
        copy_images(extracted)

# Summary
healthy_count = sum(1 for p in (raw_dir / 'healthy').iterdir() if p.is_file())
spoiled_count = sum(1 for p in (raw_dir / 'spoiled').iterdir() if p.is_file())
print('Copy finished. Healthy:', healthy_count, 'Spoiled:', spoiled_count)
