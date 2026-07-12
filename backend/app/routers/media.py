from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from typing import List
import boto3
from botocore.config import Config
import uuid
from app.config import settings
from app.models.user import User
from app.utils.auth import get_current_user

router = APIRouter()

def get_r2_client():
    return boto3.client(
        "s3",
        endpoint_url=settings.CLOUDFLARE_R2_ENDPOINT,
        aws_access_key_id=settings.CLOUDFLARE_R2_ACCESS_KEY,
        aws_secret_access_key=settings.CLOUDFLARE_R2_SECRET_KEY,
        config=Config(signature_version="s3v4"),
        region_name="auto",
    )

@router.post("/upload", response_model=List[str])
async def upload_photos(
    files: List[UploadFile] = File(...),
    current_user: User = Depends(get_current_user)
):
    print(f"=== UPLOAD CALLED: {len(files)} files ===")
    urls = []
    client = get_r2_client()

    for file in files:
        print(f"Processing: {file.filename}")
        ext = file.filename.split(".")[-1].lower()
        key = f"listings/{current_user.id}/{uuid.uuid4()}.{ext}"
        content = await file.read()
        print(f"Size: {len(content)} bytes")

        client.put_object(
            Bucket=settings.CLOUDFLARE_R2_BUCKET,
            Key=key,
            Body=content,
            ContentType=file.content_type,
        )

        url = f"{settings.CLOUDFLARE_R2_PUBLIC_URL}/{key}"
        print(f"URL: {url}")
        urls.append(url)

    print(f"=== RETURNING {len(urls)} URLs ===")
    return urls