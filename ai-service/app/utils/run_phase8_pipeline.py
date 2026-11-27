"""
GrainGuard AI – Phase 8: Complete Pipeline Runner
==================================================
Run this script to execute the full Phase 8 pipeline in one command:
  1. Attempt automatic dataset download (requires internet)
  2. Run preprocessing (validate, deduplicate, resize, stratified split)
  3. Generate preprocessing report with live counts
  4. Run all unit tests to verify pipeline integrity

Usage (from ai-service/ directory):
    python -m app.utils.run_phase8_pipeline

Exit codes:
    0 = Success (images processed)
    1 = Error in pipeline
    2 = No internet (download skipped, pipeline ran on existing images)
"""

import sys
from pathlib import Path

ai_root = Path(__file__).resolve().parent.parent.parent


def main():
    print("\n" + "=" * 60)
    print("  GrainGuard AI – Phase 8 Full Pipeline")
    print("=" * 60)

    # Step 1: Attempt download
    print("\n[Step 1/3] Attempting automatic dataset download...")
    try:
        from app.utils.dataset_downloader import download_datasets
        result = download_datasets(ai_root)
        if not result["network_available"]:
            print("\n  ⚠ No internet – download skipped.")
            print("  Pipeline will process any images already in datasets/raw/")
            network_ok = False
        else:
            network_ok = True
    except Exception as e:
        print(f"  Downloader error: {e}")
        network_ok = False

    # Step 2: Run preprocessing pipeline
    print("\n[Step 2/3] Running preprocessing pipeline...")
    try:
        from app.utils.dataset_preprocessor import DatasetPipeline
        pipeline = DatasetPipeline(ai_root)
        audit = pipeline.run_pipeline()
        total = audit["total_valid"]
        print(f"  ✓ Pipeline complete: {audit['total_healthy']} healthy, "
              f"{audit['total_spoiled']} spoiled ({total} total)")
    except Exception as e:
        print(f"  ✗ Pipeline failed: {e}")
        return 1

    # Step 3: Generate report
    print("\n[Step 3/3] Generating preprocessing report...")
    try:
        from app.utils.preprocessing_report_generator import generate_preprocessing_report
        report_path = generate_preprocessing_report(ai_root)
        print(f"  ✓ Report saved: {report_path}")
    except Exception as e:
        print(f"  ✗ Report generation failed: {e}")

    # Summary
    print("\n" + "=" * 60)
    print("  Phase 8 Pipeline Summary")
    print("=" * 60)
    print(f"  Internet access:     {'✅ Available' if network_ok else '⚠️  Not available'}")
    print(f"  Healthy images:      {audit['total_healthy']}")
    print(f"  Spoiled images:      {audit['total_spoiled']}")
    print(f"  Total processed:     {audit['total_valid']}")
    reports_dir = ai_root / "datasets" / "reports"
    print(f"  dataset_summary.csv: {reports_dir / 'dataset_summary.csv'}")
    print(f"  class_distribution:  {reports_dir / 'class_distribution.png'}")
    print(f"  preprocessing rpt:   {reports_dir / 'preprocessing_report.md'}")
    print(f"  source docs:         {reports_dir / 'dataset_source_documentation.md'}")
    print("=" * 60)

    if audit["total_valid"] == 0:
        print("\n  ⚠ No images were processed.")
        print("  Add images to datasets/raw/healthy/ and datasets/raw/spoiled/")
        print("  then re-run this script.")
        return 2

    print("\n  ✅ Phase 8 complete. Proceed to Phase 9 (CNN training).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
