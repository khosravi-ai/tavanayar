import io
import uuid
from fastapi import HTTPException, UploadFile, status
from PIL import Image, ImageOps
from app.core.config import BASE_DIR

UPLOADS_DIR = BASE_DIR / "uploads"
ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}


async def save_compressed_webp(
    upload_file: UploadFile,
    subfolder: str,
    max_kb: int = 300,
    max_width: int = 1600,
) -> str:
    if upload_file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="فرمت فایل مجاز نیست. لطفاً تصویر با فرمت JPG، PNG یا WebP انتخاب کنید.",
        )

    raw_bytes = await upload_file.read()
    try:
        image = Image.open(io.BytesIO(raw_bytes))
        image = ImageOps.exif_transpose(image)
        if image.mode in ("RGBA", "P"):
            image = image.convert("RGB")
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="فایل ارسالی یک تصویر معتبر نیست.",
        )

    if image.width > max_width:
        ratio = max_width / float(image.width)
        new_height = int(float(image.height) * ratio)
        image = image.resize((max_width, new_height), Image.Resampling.LANCZOS)

    target_bytes = max_kb * 1024
    quality = 85
    output_buffer = io.BytesIO()

    while quality >= 30:
        output_buffer.seek(0)
        output_buffer.truncate(0)
        image.save(output_buffer, format="WEBP", quality=quality, method=6)
        if output_buffer.tell() <= target_bytes:
            break
        quality -= 10

    target_dir = UPLOADS_DIR / subfolder
    target_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}.webp"
    file_path = target_dir / filename

    with open(file_path, "wb") as f:
        f.write(output_buffer.getvalue())

    return f"/uploads/{subfolder}/{filename}"
