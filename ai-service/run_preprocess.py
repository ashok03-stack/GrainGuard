import json
from pathlib import Path
from app.utils.dataset_preprocessor import DatasetPipeline

if __name__ == "__main__":
    ai_root = Path(__file__).resolve().parent
    pipeline = DatasetPipeline(ai_root)
    result = pipeline.run_pipeline()
    print(json.dumps(result, indent=2))
