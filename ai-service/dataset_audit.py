import json
from pathlib import Path
from PIL import Image

ROOT = Path(r"C:\Users\as\OneDrive\Desktop\AI crop\ai-service")
RAW = ROOT / "datasets" / "raw"
healthy_dir = RAW / "healthy"
spoiled_dir = RAW / "spoiled"

SUPPORTED = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

result = {
    "total_healthy": 0,
    "total_spoiled": 0,
    "valid_healthy": 0,
    "valid_spoiled": 0,
    "corrupted_healthy": 0,
    "corrupted_spoiled": 0,
    "unsupported_healthy": 0,
    "unsupported_spoiled": 0,
    "format_counts": {},
    "size_stats": {"min_width": None, "max_width": None, "avg_width": None,
                    "min_height": None, "max_height": None, "avg_height": None},
    "imbalance_ratio": None,
}

widths = []
heights = []


def process_dir(dir_path, label):
    for f in dir_path.iterdir():
        if not f.is_file():
            continue
        ext = f.suffix.lower()
        if label == 'healthy':
            result['total_healthy'] += 1
        else:
            result['total_spoiled'] += 1
        if ext not in SUPPORTED:
            if label == 'healthy':
                result['unsupported_healthy'] += 1
            else:
                result['unsupported_spoiled'] += 1
            continue
        fmt = ext.lstrip('.')
        result['format_counts'][fmt] = result['format_counts'].get(fmt, 0) + 1
        try:
            with Image.open(f) as img:
                img.verify()
            with Image.open(f) as img2:
                w, h = img2.size
                widths.append(w)
                heights.append(h)
            if label == 'healthy':
                result['valid_healthy'] += 1
            else:
                result['valid_spoiled'] += 1
        except Exception:
            if label == 'healthy':
                result['corrupted_healthy'] += 1
            else:
                result['corrupted_spoiled'] += 1

process_dir(healthy_dir, 'healthy')
process_dir(spoiled_dir, 'spoiled')

if widths:
    result['size_stats']['min_width'] = min(widths)
    result['size_stats']['max_width'] = max(widths)
    result['size_stats']['avg_width'] = sum(widths)/len(widths)
    result['size_stats']['min_height'] = min(heights)
    result['size_stats']['max_height'] = max(heights)
    result['size_stats']['avg_height'] = sum(heights)/len(heights)

if result['total_spoiled'] > 0:
    result['imbalance_ratio'] = round(result['total_healthy'] / result['total_spoiled'], 2)

print(json.dumps(result, indent=2))
