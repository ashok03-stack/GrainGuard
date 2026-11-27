import json
from pathlib import Path
import sys
# Ensure the project root is in PYTHONPATH
project_root = Path(__file__).resolve().parents[1]
sys.path.append(str(project_root))
from app.train_cnn import GrainDataset, DATA_ROOT

splits = ['train', 'validation', 'test']
report = {}
for split in splits:
    ds = GrainDataset(split)
    healthy = len([s for s in ds.samples if s[1] == 0])
    spoiled = len([s for s in ds.samples if s[1] == 1])
    report[split] = {'healthy': healthy, 'spoiled': spoiled}
print(json.dumps(report, indent=2))
