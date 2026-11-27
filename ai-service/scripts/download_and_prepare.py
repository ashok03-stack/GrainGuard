
import os, json, urllib.request, zipfile, shutil, sys
from pathlib import Path

# Configuration
AI_ROOT = Path(r'C:\Users\as\OneDrive\Desktop\AI crop\ai-service')
DOWNLOADS_DIR = AI_ROOT / 'datasets' / 'downloads'
RAW_DIR = AI_ROOT / 'datasets' / 'raw'
STAGING_WHEAT = AI_ROOT / 'datasets' / 'staging' / 'wheat'
STAGING_GRAINSET = AI_ROOT / 'datasets' / 'staging' / 'grainset'
REPORTS_DIR = AI_ROOT / 'datasets' / 'reports'

SUPPORTED_EXT = {'.jpg', '.jpeg', '.png', '.bmp', '.webp'}

def ensure_dirs():
    for d in [DOWNLOADS_DIR, RAW_DIR / 'healthy', RAW_DIR / 'spoiled', STAGING_WHEAT, STAGING_GRAINSET, REPORTS_DIR]:
        d.mkdir(parents=True, exist_ok=True)

def download_zenodo_files():
    api_url = 'https://zenodo.org/api/records/7307816/files'
    print('Fetching Zenodo file list...')
    with urllib.request.urlopen(api_url, timeout=30) as resp:
        data = resp.read().decode()
    try:
        parsed = json.loads(data)
    except json.JSONDecodeError as e:
        print('Failed to parse Zenodo JSON:', e)
        return []
    # Zenodo may return a list or a dict with 'files' key
    if isinstance(parsed, dict) and 'files' in parsed:
        files = parsed['files']
    elif isinstance(parsed, list):
        files = parsed
    else:
        print('Unexpected Zenodo response format')
        files = []
    downloaded = []
    for file_info in files:
        filename = file_info.get('key')
        if not filename:
            continue
        # Prefer the explicit download link if present, otherwise self link
        link = file_info.get('links', {}).get('download') or file_info.get('links', {}).get('self')
        if not link:
            continue
        dest_path = DOWNLOADS_DIR / filename
        if dest_path.exists():
            print(f'Skipping already downloaded {filename}')
            downloaded.append(dest_path)
            continue
        print(f'Downloading {filename} from Zenodo...')
        try:
            with urllib.request.urlopen(link, timeout=120) as resp, open(dest_path, 'wb') as out:
                shutil.copyfileobj(resp, out)
            downloaded.append(dest_path)
        except Exception as e:
            print(f'Failed to download {filename}: {e}')
    return downloaded

def download_grainset():
    url = 'https://github.com/hellodfan/GrainSet/archive/refs/heads/master.zip'
    filename = 'grainset_master.zip'
    dest_path = DOWNLOADS_DIR / filename
    if dest_path.exists():
        print('GrainSet zip already present, skipping download')
        return dest_path
    print('Downloading GrainSet from GitHub...')
    try:
        with urllib.request.urlopen(url, timeout=120) as resp, open(dest_path, 'wb') as out:
            shutil.copyfileobj(resp, out)
        return dest_path
    except Exception as e:
        print('Failed to download GrainSet:', e)
        return None

def extract_zip(zip_path: Path, extract_to: Path):
    if not zip_path.exists():
        print(f'Archive not found: {zip_path}')
        return
    if any(extract_to.iterdir()):
        print(f'Skipping extraction, target not empty: {extract_to}')
        return
    print(f'Extracting {zip_path.name} to {extract_to}')
    try:
        with zipfile.ZipFile(zip_path, 'r') as zf:
            zf.extractall(extract_to)
    except Exception as e:
        print(f'Extraction failed for {zip_path.name}: {e}')

def collect_images(staging_root: Path, label_map: dict):
    """Walk staging_root, map each image to a label using its immediate parent folder.
    label_map: dict mapping known folder names (lowercase) -> 'healthy' or 'spoiled'.
    Returns list of (src_path, label) for kept images and a set of excluded folder names.
    """
    kept = []
    excluded_folders = set()
    for root, dirs, files in os.walk(staging_root):
        for f in files:
            ext = Path(f).suffix.lower()
            if ext not in SUPPORTED_EXT:
                continue
            src_path = Path(root) / f
            parent = Path(root).name.lower()
            if parent in label_map:
                kept.append((src_path, label_map[parent]))
            else:
                excluded_folders.add(parent)
    return kept, excluded_folders

def copy_to_raw(images):
    for src, label in images:
        dest_dir = RAW_DIR / label
        dest_dir.mkdir(parents=True, exist_ok=True)
        # Preserve original filename, prefix with hash to avoid collisions
        hash_prefix = hashlib.sha256(str(src).encode()).hexdigest()[:8]
        dest_name = f"{hash_prefix}_{src.name}"
        dest_path = dest_dir / dest_name
        shutil.copy2(src, dest_path)

def run_preprocessing():
    # Import the pipeline and execute
    sys.path.append(str(AI_ROOT))
    from app.utils.dataset_preprocessor import DatasetPipeline
    pipeline = DatasetPipeline(AI_ROOT)
    result = pipeline.run_pipeline()
    print('Preprocessing result:', result)
    return result

def main():
    ensure_dirs()
    # Step 1: download archives
    zenodo_files = download_zenodo_files()
    grainset_zip = download_grainset()
    # Step 2: extract archives
    for zf in zenodo_files:
        extract_zip(zf, STAGING_WHEAT)
    if grainset_zip:
        extract_zip(grainset_zip, STAGING_GRAINSET)
    # Step 3: define label mappings based on known folder names
    # Wheat dataset documentation defines these folders as healthy or disease (spoilage)
    wheat_label_map = {
        'healthy': 'healthy',
        'rust': 'spoiled',
        'smut': 'spoiled',
        'mildew': 'spoiled',
        'blight': 'spoiled'
    }
    # GrainSet has mixed grain types; we keep only folders named 'healthy' or known spoilage terms
    grainset_label_map = {
        'healthy': 'healthy',
        'rust': 'spoiled',
        'smut': 'spoiled',
        'mildew': 'spoiled',
        'blight': 'spoiled'
    }
    # Step 4: collect images respecting original labels
    wheat_images, wheat_excluded = collect_images(STAGING_WHEAT, wheat_label_map)
    grain_images, grain_excluded = collect_images(STAGING_GRAINSET, grainset_label_map)
    total_images = len(wheat_images) + len(grain_images)
    print(f'Collected {len(wheat_images)} wheat images, {len(grain_images)} grainset images. Total kept: {total_images}')
    if wheat_excluded:
        print('Wheat excluded folders (ignored):', wheat_excluded)
    if grain_excluded:
        print('GrainSet excluded folders (ignored):', grain_excluded)
    # Step 5: copy to raw dataset folders
    copy_to_raw(wheat_images + grain_images)
    # Step 6: run validation, deduplication and stratified split
    result = run_preprocessing()
    # Verify processed splits contain images
    splits = ['train', 'validation', 'test']
    for split in splits:
        for lbl in ['healthy', 'spoiled']:
            path = AI_ROOT / 'datasets' / 'processed' / split / lbl
            count = sum(1 for _ in path.iterdir() if _.is_file())
            print(f'{split}/{lbl} contains {count} images')
    print('Done.')

if __name__ == '__main__':
    main()
