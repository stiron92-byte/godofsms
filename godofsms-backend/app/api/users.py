from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, ShamanProfile
from app.schemas import (
    UserResponse, UserUpdate, ShamanProfileResponse, ShamanProfileUpdate
)
from app.dependencies import get_current_user
from app.utils.security import get_password_hash, verify_password
from typing import Optional
import uuid
import os
from datetime import datetime

router = APIRouter(prefix="/users", tags=["사용자 관리"])

@router.get("/profile", response_model=UserResponse)
async def get_user_profile(
    current_user: User = Depends(get_current_user)
):
    """사용자 프로필 조회"""
    return current_user

@router.put("/profile", response_model=UserResponse)
async def update_user_profile(
    profile_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """사용자 프로필 수정"""
    # 업데이트할 필드들만 적용
    if profile_data.name is not None:
        current_user.name = profile_data.name
    if profile_data.profile_image_url is not None:
        current_user.profile_image_url = profile_data.profile_image_url
    if profile_data.birth_date is not None:
        current_user.birth_date = profile_data.birth_date
    if getattr(profile_data, 'birth_time', None) is not None:
        current_user.birth_time = profile_data.birth_time
    
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(current_user)
    
    return current_user

@router.post("/profile/image")
async def upload_profile_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """프로필 이미지 업로드"""
    # 파일 타입 검증
    if not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미지 파일만 업로드 가능합니다."
        )
    
    # 파일 크기 검증 (10MB 제한)
    if file.size > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="파일 크기는 10MB를 초과할 수 없습니다."
        )
    
    # 파일 확장자 추출
    file_extension = file.filename.split('.')[-1].lower()
    if file_extension not in ['jpg', 'jpeg', 'png', 'gif']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 파일 형식입니다. (jpg, jpeg, png, gif만 가능)"
        )
    
    # 고유한 파일명 생성
    unique_filename = f"{current_user.id}_{uuid.uuid4().hex}.{file_extension}"
    
    # 업로드 디렉토리 생성 (실제 환경에서는 S3 등 클라우드 스토리지 사용 권장)
    upload_dir = "uploads/profile_images"
    os.makedirs(upload_dir, exist_ok=True)
    
    # 파일 저장
    file_path = os.path.join(upload_dir, unique_filename)
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # 데이터베이스에 이미지 URL 업데이트
    image_url = f"/uploads/profile_images/{unique_filename}"
    current_user.profile_image_url = image_url
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(current_user)
    
    return {
        "message": "프로필 이미지가 업로드되었습니다.",
        "image_url": image_url,
        "user": current_user
    }

@router.get("/profile/shaman", response_model=ShamanProfileResponse)
async def get_shaman_profile(
    current_user: User = Depends(get_current_user)
):
    """무당 프로필 조회 (무당만 접근 가능)"""
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 접근 가능합니다."
        )
    
    if not current_user.shaman_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="무당 프로필을 찾을 수 없습니다."
        )
    
    return current_user.shaman_profile

@router.put("/profile/shaman", response_model=ShamanProfileResponse)
async def update_shaman_profile(
    profile_data: ShamanProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """무당 프로필 수정 (무당만 접근 가능)"""
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 접근 가능합니다."
        )
    
    shaman_profile = current_user.shaman_profile
    if not shaman_profile:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="무당 프로필을 찾을 수 없습니다."
        )
    
    # 업데이트할 필드들만 적용
    if profile_data.specialties is not None:
        shaman_profile.specialties = profile_data.specialties
    if profile_data.experience is not None:
        shaman_profile.experience = profile_data.experience
    if profile_data.description is not None:
        shaman_profile.description = profile_data.description
    if profile_data.price_per_minute is not None:
        shaman_profile.price_per_minute = profile_data.price_per_minute
    if profile_data.certification_url is not None:
        shaman_profile.certification_url = profile_data.certification_url
    if profile_data.is_online is not None:
        shaman_profile.is_online = profile_data.is_online
    
    shaman_profile.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(shaman_profile)
    
    return shaman_profile

@router.post("/profile/shaman/certification")
async def upload_certification(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """무당 인증서 업로드 (무당만 접근 가능)"""
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 접근 가능합니다."
        )
    
    # 파일 타입 검증 (PDF, 이미지 파일 허용)
    allowed_types = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg']
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="PDF 또는 이미지 파일만 업로드 가능합니다."
        )
    
    # 파일 크기 검증 (20MB 제한)
    if file.size > 20 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="파일 크기는 20MB를 초과할 수 없습니다."
        )
    
    # 파일 확장자 추출
    file_extension = file.filename.split('.')[-1].lower()
    if file_extension not in ['pdf', 'jpg', 'jpeg', 'png']:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="지원하지 않는 파일 형식입니다. (pdf, jpg, jpeg, png만 가능)"
        )
    
    # 고유한 파일명 생성
    unique_filename = f"cert_{current_user.id}_{uuid.uuid4().hex}.{file_extension}"
    
    # 업로드 디렉토리 생성
    upload_dir = "uploads/certifications"
    os.makedirs(upload_dir, exist_ok=True)
    
    # 파일 저장
    file_path = os.path.join(upload_dir, unique_filename)
    with open(file_path, "wb") as buffer:
        content = await file.read()
        buffer.write(content)
    
    # 데이터베이스에 인증서 URL 업데이트
    certification_url = f"/uploads/certifications/{unique_filename}"
    shaman_profile = current_user.shaman_profile
    if shaman_profile:
        shaman_profile.certification_url = certification_url
        shaman_profile.updated_at = datetime.utcnow()
        db.commit()
        db.refresh(shaman_profile)
    
    return {
        "message": "인증서가 업로드되었습니다.",
        "certification_url": certification_url
    }

@router.put("/password")
async def change_password(
    current_password: str,
    new_password: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """비밀번호 변경"""
    # 현재 비밀번호 확인
    if not verify_password(current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="현재 비밀번호가 올바르지 않습니다."
        )
    
    # 새 비밀번호 해싱 및 저장
    new_password_hash = get_password_hash(new_password)
    current_user.password_hash = new_password_hash
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {"message": "비밀번호가 변경되었습니다."}

@router.delete("/profile")
async def delete_user_account(
    password: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """회원 탈퇴"""
    # 비밀번호 확인
    if not verify_password(password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="비밀번호가 올바르지 않습니다."
        )
    
    # 사용자 삭제 (관련 데이터는 cascade로 자동 삭제)
    db.delete(current_user)
    db.commit()
    
    return {"message": "회원 탈퇴가 완료되었습니다."}
