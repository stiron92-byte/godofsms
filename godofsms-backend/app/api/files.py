from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.dependencies import get_current_user
from typing import Optional, List
import boto3
import uuid
import os
from datetime import datetime
from botocore.exceptions import ClientError
import mimetypes

router = APIRouter(prefix="/files", tags=["파일 관리"])

# AWS S3 설정
S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "godofsms-uploads")
S3_REGION = os.getenv("S3_REGION", "ap-northeast-2")
AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")

# S3 클라이언트 초기화
s3_client = boto3.client(
    's3',
    region_name=S3_REGION,
    aws_access_key_id=AWS_ACCESS_KEY_ID,
    aws_secret_access_key=AWS_SECRET_ACCESS_KEY
)

# 허용된 파일 타입
ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
ALLOWED_DOCUMENT_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/aac']

# 파일 크기 제한 (바이트)
MAX_FILE_SIZE = {
    'profile_image': 10 * 1024 * 1024,  # 10MB
    'certification': 20 * 1024 * 1024,  # 20MB
    'chat_image': 5 * 1024 * 1024,      # 5MB
    'chat_audio': 10 * 1024 * 1024,    # 10MB
}

def validate_file(file: UploadFile, file_type: str) -> bool:
    """파일 유효성 검증"""
    # 파일 크기 검증
    if file.size > MAX_FILE_SIZE.get(file_type, 5 * 1024 * 1024):
        return False
    
    # 파일 타입 검증
    if file_type == 'profile_image' and file.content_type not in ALLOWED_IMAGE_TYPES:
        return False
    elif file_type == 'certification' and file.content_type not in ALLOWED_DOCUMENT_TYPES:
        return False
    elif file_type == 'chat_image' and file.content_type not in ALLOWED_IMAGE_TYPES:
        return False
    elif file_type == 'chat_audio' and file.content_type not in ALLOWED_AUDIO_TYPES:
        return False
    
    return True

def get_file_extension(content_type: str) -> str:
    """MIME 타입에서 파일 확장자 추출"""
    extension_map = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'image/webp': 'webp',
        'application/pdf': 'pdf',
        'audio/mpeg': 'mp3',
        'audio/wav': 'wav',
        'audio/mp4': 'm4a',
        'audio/aac': 'aac'
    }
    return extension_map.get(content_type, 'bin')

def generate_s3_key(user_id: str, file_type: str, file_extension: str) -> str:
    """S3 객체 키 생성"""
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    unique_id = str(uuid.uuid4())[:8]
    
    return f"{file_type}/{user_id}/{timestamp}_{unique_id}.{file_extension}"

async def upload_to_s3(file: UploadFile, s3_key: str) -> str:
    """S3에 파일 업로드"""
    try:
        # 파일 내용 읽기
        file_content = await file.read()
        
        # S3에 업로드
        s3_client.put_object(
            Bucket=S3_BUCKET_NAME,
            Key=s3_key,
            Body=file_content,
            ContentType=file.content_type,
            ACL='public-read'  # 공개 읽기 권한
        )
        
        # S3 URL 생성
        s3_url = f"https://{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/{s3_key}"
        return s3_url
        
    except ClientError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"S3 업로드 실패: {str(e)}"
        )

@router.post("/upload/profile-image")
async def upload_profile_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """프로필 이미지 업로드"""
    
    # 파일 유효성 검증
    if not validate_file(file, 'profile_image'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 파일 형식이거나 파일 크기가 너무 큽니다. (이미지 파일, 최대 10MB)"
        )
    
    # 파일 확장자 추출
    file_extension = get_file_extension(file.content_type)
    
    # S3 키 생성
    s3_key = generate_s3_key(str(current_user.id), 'profile_images', file_extension)
    
    # S3에 업로드
    s3_url = await upload_to_s3(file, s3_key)
    
    # 사용자 프로필 이미지 URL 업데이트
    current_user.profile_image_url = s3_url
    current_user.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(current_user)
    
    return {
        "success": True,
        "message": "프로필 이미지가 업로드되었습니다.",
        "data": {
            "image_url": s3_url,
            "file_size": file.size,
            "content_type": file.content_type,
            "uploaded_at": datetime.utcnow().isoformat()
        }
    }

@router.post("/upload/certification")
async def upload_certification(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """무당 인증서 업로드 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 인증서를 업로드할 수 있습니다."
        )
    
    # 파일 유효성 검증
    if not validate_file(file, 'certification'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 파일 형식이거나 파일 크기가 너무 큽니다. (PDF, 이미지 파일, 최대 20MB)"
        )
    
    # 파일 확장자 추출
    file_extension = get_file_extension(file.content_type)
    
    # S3 키 생성
    s3_key = generate_s3_key(str(current_user.id), 'certifications', file_extension)
    
    # S3에 업로드
    s3_url = await upload_to_s3(file, s3_key)
    
    # 무당 프로필 인증서 URL 업데이트
    if current_user.shaman_profile:
        current_user.shaman_profile.certification_url = s3_url
        current_user.shaman_profile.updated_at = datetime.utcnow()
        db.commit()
    
    return {
        "success": True,
        "message": "인증서가 업로드되었습니다.",
        "data": {
            "certification_url": s3_url,
            "file_size": file.size,
            "content_type": file.content_type,
            "uploaded_at": datetime.utcnow().isoformat()
        }
    }

@router.post("/upload/chat-image")
async def upload_chat_image(
    file: UploadFile = File(...),
    consultation_id: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """채팅 이미지 업로드"""
    
    # 파일 유효성 검증
    if not validate_file(file, 'chat_image'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 파일 형식이거나 파일 크기가 너무 큽니다. (이미지 파일, 최대 5MB)"
        )
    
    # 파일 확장자 추출
    file_extension = get_file_extension(file.content_type)
    
    # S3 키 생성
    s3_key = generate_s3_key(str(current_user.id), f'chat_images/{consultation_id}', file_extension)
    
    # S3에 업로드
    s3_url = await upload_to_s3(file, s3_key)
    
    return {
        "success": True,
        "message": "채팅 이미지가 업로드되었습니다.",
        "data": {
            "image_url": s3_url,
            "file_size": file.size,
            "content_type": file.content_type,
            "consultation_id": consultation_id,
            "uploaded_at": datetime.utcnow().isoformat()
        }
    }

@router.post("/upload/chat-audio")
async def upload_chat_audio(
    file: UploadFile = File(...),
    consultation_id: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """채팅 음성 메시지 업로드"""
    
    # 파일 유효성 검증
    if not validate_file(file, 'chat_audio'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 파일 형식이거나 파일 크기가 너무 큽니다. (음성 파일, 최대 10MB)"
        )
    
    # 파일 확장자 추출
    file_extension = get_file_extension(file.content_type)
    
    # S3 키 생성
    s3_key = generate_s3_key(str(current_user.id), f'chat_audio/{consultation_id}', file_extension)
    
    # S3에 업로드
    s3_url = await upload_to_s3(file, s3_key)
    
    return {
        "success": True,
        "message": "음성 메시지가 업로드되었습니다.",
        "data": {
            "audio_url": s3_url,
            "file_size": file.size,
            "content_type": file.content_type,
            "consultation_id": consultation_id,
            "uploaded_at": datetime.utcnow().isoformat()
        }
    }

@router.delete("/delete/{file_type}")
async def delete_file(
    file_type: str,
    file_url: str = Form(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """파일 삭제"""
    
    try:
        # S3 URL에서 키 추출
        if S3_BUCKET_NAME in file_url:
            s3_key = file_url.split(f"{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/")[1]
            
            # S3에서 파일 삭제
            s3_client.delete_object(Bucket=S3_BUCKET_NAME, Key=s3_key)
            
            # 데이터베이스에서 URL 제거
            if file_type == 'profile_image':
                current_user.profile_image_url = None
            elif file_type == 'certification' and current_user.shaman_profile:
                current_user.shaman_profile.certification_url = None
            
            current_user.updated_at = datetime.utcnow()
            db.commit()
            
            return {
                "success": True,
                "message": "파일이 삭제되었습니다."
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="유효하지 않은 파일 URL입니다."
            )
            
    except ClientError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"파일 삭제 실패: {str(e)}"
        )

@router.get("/presigned-url")
async def get_presigned_url(
    file_type: str,
    file_name: str,
    content_type: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """S3 프리사인드 URL 생성 (클라이언트 직접 업로드용)"""
    
    # 파일 확장자 추출
    file_extension = get_file_extension(content_type)
    
    # S3 키 생성
    s3_key = generate_s3_key(str(current_user.id), file_type, file_extension)
    
    try:
        # 프리사인드 URL 생성 (업로드용)
        presigned_url = s3_client.generate_presigned_url(
            'put_object',
            Params={
                'Bucket': S3_BUCKET_NAME,
                'Key': s3_key,
                'ContentType': content_type,
                'ACL': 'public-read'
            },
            ExpiresIn=3600  # 1시간 유효
        )
        
        # 최종 파일 URL
        final_url = f"https://{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/{s3_key}"
        
        return {
            "success": True,
            "data": {
                "presigned_url": presigned_url,
                "final_url": final_url,
                "s3_key": s3_key,
                "expires_in": 3600
            }
        }
        
    except ClientError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"프리사인드 URL 생성 실패: {str(e)}"
        )

@router.get("/list")
async def list_user_files(
    file_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """사용자 파일 목록 조회"""
    
    try:
        # S3에서 사용자 파일 목록 조회
        prefix = f"{file_type}/{current_user.id}/" if file_type else f"{current_user.id}/"
        
        response = s3_client.list_objects_v2(
            Bucket=S3_BUCKET_NAME,
            Prefix=prefix
        )
        
        files = []
        if 'Contents' in response:
            for obj in response['Contents']:
                files.append({
                    "key": obj['Key'],
                    "url": f"https://{S3_BUCKET_NAME}.s3.{S3_REGION}.amazonaws.com/{obj['Key']}",
                    "size": obj['Size'],
                    "last_modified": obj['LastModified'].isoformat(),
                    "file_type": obj['Key'].split('/')[0]
                })
        
        return {
            "success": True,
            "data": {
                "files": files,
                "total_count": len(files)
            }
        }
        
    except ClientError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"파일 목록 조회 실패: {str(e)}"
        )
