import io
from PIL import Image
from typing import Tuple, Dict, Any
from fastapi import HTTPException, UploadFile, status

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "bmp", "webp"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB limit


async def validate_and_process_image(file: UploadFile) -> Tuple[bytes, Dict[str, Any]]:
    """
    Validates uploaded image format, size, and header integrity.
    Returns:
        (image_bytes, metadata_dict)
    Raises:
        HTTPException if image is invalid, corrupted, or unsupported.
    """
    if not file or not file.filename:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No grain image file provided or filename is empty."
        )

    # Check extension
    extension = file.filename.split(".")[-1].lower() if "." in file.filename else ""
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format '.{extension}'. Allowed formats: {', '.join(sorted(ALLOWED_EXTENSIONS))}"
        )

    # Read bytes and check size
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty (0 bytes)."
        )
    if len(contents) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Image size exceeds maximum limit of {MAX_FILE_SIZE_BYTES // (1024 * 1024)}MB."
        )

    # Verify PIL can open and parse image header
    try:
        with Image.open(io.BytesIO(contents)) as img:
            img.verify()  # Verifies file integrity without decoding entire image

        # Reopen to read dimensions safely
        with Image.open(io.BytesIO(contents)) as img:
            width, height = img.size
            format_name = img.format
            mode = img.mode

        metadata = {
            "filename": file.filename,
            "width": width,
            "height": height,
            "format": format_name,
            "color_mode": mode,
            "size_bytes": len(contents)
        }
        return contents, metadata

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Corrupted or invalid image file. Parser error: {str(e)}"
        )
