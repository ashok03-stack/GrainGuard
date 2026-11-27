import pytest
from pathlib import Path
from PIL import Image
from app.utils.dataset_preprocessor import (
    calculate_file_hash,
    validate_and_load_image,
    DatasetPipeline
)


def test_calculate_file_hash(tmp_path: Path):
    sample_file = tmp_path / "test.txt"
    sample_file.write_text("grainguard dataset hash test")
    h1 = calculate_file_hash(sample_file)
    h2 = calculate_file_hash(sample_file)
    assert h1 == h2
    assert len(h1) == 64


def test_validate_and_load_image_corrupt(tmp_path: Path):
    bad_img = tmp_path / "corrupt.jpg"
    bad_img.write_bytes(b"not a real image binary data string")
    result = validate_and_load_image(bad_img)
    assert result is None


def test_validate_and_load_image_valid(tmp_path: Path):
    good_img = tmp_path / "valid.jpg"
    img = Image.new("RGB", (128, 128), color=(200, 180, 100))
    img.save(good_img, "JPEG")
    loaded = validate_and_load_image(good_img)
    assert loaded is not None
    assert loaded.size == (128, 128)


def test_pipeline_workflow(tmp_path: Path):
    raw_healthy = tmp_path / "datasets" / "raw" / "healthy"
    raw_spoiled = tmp_path / "datasets" / "raw" / "spoiled"
    raw_healthy.mkdir(parents=True)
    raw_spoiled.mkdir(parents=True)

    # Create 10 distinct healthy images (distinct patterns)
    for i in range(10):
        img_h = Image.new("RGB", (64, 64), color=(20 * i, 150, 50))
        img_h.save(raw_healthy / f"healthy_{i}.png", "PNG")

    # Create 10 distinct spoiled images
    for i in range(10):
        img_s = Image.new("RGB", (64, 64), color=(50, 20 * i, 120))
        img_s.save(raw_spoiled / f"spoiled_{i}.png", "PNG")

    # Add 1 identical duplicate to test deduplication
    img_dup = Image.new("RGB", (64, 64), color=(0, 150, 50))
    img_dup.save(raw_healthy / "healthy_duplicate.png", "PNG")

    pipeline = DatasetPipeline(tmp_path)
    audit = pipeline.run_pipeline(train_ratio=0.70, val_ratio=0.15, test_ratio=0.15)

    assert audit["total_healthy"] == 10  # 11 files scanned, 1 duplicate pruned = 10 unique
    assert audit["total_spoiled"] == 10
    assert audit["total_valid"] == 20

    train_healthy = list((tmp_path / "datasets" / "processed" / "train" / "healthy").glob("*.jpg"))
    val_healthy = list((tmp_path / "datasets" / "processed" / "validation" / "healthy").glob("*.jpg"))
    test_healthy = list((tmp_path / "datasets" / "processed" / "test" / "healthy").glob("*.jpg"))

    assert len(train_healthy) == 7
    assert len(val_healthy) + len(test_healthy) == 3

    sample_processed = Image.open(train_healthy[0])
    assert sample_processed.size == (224, 224)
