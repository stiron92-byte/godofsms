from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from uuid import UUID
from enum import Enum

# 공통 응답 모델
class SuccessResponse(BaseModel):
    success: bool = True
    message: str = "요청이 성공적으로 처리되었습니다."
    data: Optional[Any] = None

class ErrorResponse(BaseModel):
    success: bool = False
    message: str = "요청 처리 중 오류가 발생했습니다."
    error_code: Optional[str] = None
    details: Optional[Dict[str, Any]] = None

# 인증 관련 스키마
class LoginRequest(BaseModel):
    email: str = Field(..., description="이메일 주소", example="user@example.com")
    password: str = Field(..., description="비밀번호", example="password123")

class RegisterRequest(BaseModel):
    email: str = Field(..., description="이메일 주소", example="user@example.com")
    password: str = Field(..., description="비밀번호", example="password123")
    name: str = Field(..., description="사용자 이름", example="홍길동")
    user_type: str = Field(..., description="사용자 타입", example="customer")

class TokenResponse(BaseModel):
    access_token: str = Field(..., description="액세스 토큰")
    token_type: str = Field(..., description="토큰 타입", example="bearer")
    expires_in: int = Field(..., description="토큰 만료 시간(초)", example=3600)

# 사용자 관련 스키마
class UserProfile(BaseModel):
    id: UUID = Field(..., description="사용자 ID")
    email: str = Field(..., description="이메일")
    name: str = Field(..., description="이름")
    user_type: str = Field(..., description="사용자 타입")
    profile_image_url: Optional[str] = Field(None, description="프로필 이미지 URL")
    created_at: datetime = Field(..., description="생성일시")
    updated_at: datetime = Field(..., description="수정일시")

class ShamanProfile(BaseModel):
    id: UUID = Field(..., description="무당 ID")
    name: str = Field(..., description="무당 이름")
    specialties: List[str] = Field(..., description="전문 분야")
    experience_years: int = Field(..., description="경력 년수")
    rating: float = Field(..., description="평점")
    review_count: int = Field(..., description="리뷰 수")
    profile_image_url: Optional[str] = Field(None, description="프로필 이미지 URL")
    certification_url: Optional[str] = Field(None, description="인증서 URL")
    is_online: bool = Field(..., description="온라인 상태")

# 스케줄 관련 스키마
class ScheduleCreate(BaseModel):
    date: datetime = Field(..., description="스케줄 날짜", example="2024-01-15T09:00:00")
    duration_minutes: int = Field(..., description="상담 시간(분)", example=60)
    max_bookings: int = Field(..., description="최대 예약 수", example=5)

class ScheduleResponse(BaseModel):
    id: UUID = Field(..., description="스케줄 ID")
    teacher_id: UUID = Field(..., description="무당 ID")
    date: datetime = Field(..., description="스케줄 날짜")
    duration_minutes: int = Field(..., description="상담 시간(분)")
    max_bookings: int = Field(..., description="최대 예약 수")
    current_bookings: int = Field(..., description="현재 예약 수")
    is_available: bool = Field(..., description="예약 가능 여부")

# 상담 관련 스키마
class ConsultationResponse(BaseModel):
    id: UUID = Field(..., description="상담 ID")
    user_id: UUID = Field(..., description="고객 ID")
    teacher_id: UUID = Field(..., description="무당 ID")
    status: str = Field(..., description="상담 상태")
    consultation_type: str = Field(..., description="상담 타입")
    scheduled_at: datetime = Field(..., description="예약 시간")
    started_at: Optional[datetime] = Field(None, description="시작 시간")
    completed_at: Optional[datetime] = Field(None, description="완료 시간")
    total_amount: int = Field(..., description="총 금액")

# 리뷰 관련 스키마
class ReviewCreate(BaseModel):
    teacher_id: UUID = Field(..., description="무당 ID")
    consultation_id: UUID = Field(..., description="상담 ID")
    rating: int = Field(..., description="평점 (1-5)", ge=1, le=5)
    content: str = Field(..., description="리뷰 내용", max_length=1000)

class ReviewResponse(BaseModel):
    id: UUID = Field(..., description="리뷰 ID")
    user_id: UUID = Field(..., description="작성자 ID")
    teacher_id: UUID = Field(..., description="무당 ID")
    consultation_id: UUID = Field(..., description="상담 ID")
    rating: int = Field(..., description="평점")
    content: str = Field(..., description="리뷰 내용")
    created_at: datetime = Field(..., description="작성일시")

# 결제 관련 스키마
class PaymentCreate(BaseModel):
    consultation_id: UUID = Field(..., description="상담 ID")
    amount: int = Field(..., description="결제 금액")
    payment_method: str = Field(..., description="결제 방법", example="card")

class PaymentResponse(BaseModel):
    id: UUID = Field(..., description="결제 ID")
    consultation_id: UUID = Field(..., description="상담 ID")
    amount: int = Field(..., description="결제 금액")
    payment_method: str = Field(..., description="결제 방법")
    status: str = Field(..., description="결제 상태")
    created_at: datetime = Field(..., description="결제일시")

# 정산 관련 스키마
class SettlementResponse(BaseModel):
    id: UUID = Field(..., description="정산 ID")
    teacher_id: UUID = Field(..., description="무당 ID")
    period_start: datetime = Field(..., description="정산 기간 시작")
    period_end: datetime = Field(..., description="정산 기간 종료")
    total_amount: int = Field(..., description="총 금액")
    commission_rate: float = Field(..., description="수수료율")
    commission_amount: int = Field(..., description="수수료 금액")
    settlement_amount: int = Field(..., description="정산 금액")
    status: str = Field(..., description="정산 상태")

# 채팅 관련 스키마
class MessageCreate(BaseModel):
    content: str = Field(..., description="메시지 내용", max_length=1000)
    message_type: str = Field(..., description="메시지 타입", example="text")

class MessageResponse(BaseModel):
    id: UUID = Field(..., description="메시지 ID")
    consultation_id: UUID = Field(..., description="상담 ID")
    sender_id: UUID = Field(..., description="발신자 ID")
    sender_type: str = Field(..., description="발신자 타입")
    content: str = Field(..., description="메시지 내용")
    message_type: str = Field(..., description="메시지 타입")
    is_read: bool = Field(..., description="읽음 여부")
    created_at: datetime = Field(..., description="발송일시")

# 파일 업로드 관련 스키마
class FileUploadResponse(BaseModel):
    image_url: Optional[str] = Field(None, description="이미지 URL")
    audio_url: Optional[str] = Field(None, description="음성 URL")
    certification_url: Optional[str] = Field(None, description="인증서 URL")
    file_size: int = Field(..., description="파일 크기")
    content_type: str = Field(..., description="파일 타입")
    uploaded_at: datetime = Field(..., description="업로드일시")

# 푸시 알림 관련 스키마
class FCMTokenRegister(BaseModel):
    fcm_token: str = Field(..., description="FCM 토큰")
    device_type: str = Field(..., description="디바이스 타입", example="android")

class NotificationSettings(BaseModel):
    consultation_started: bool = Field(True, description="상담 시작 알림")
    consultation_completed: bool = Field(True, description="상담 완료 알림")
    new_message: bool = Field(True, description="새 메시지 알림")
    booking_confirmed: bool = Field(True, description="예약 확인 알림")
    payment_completed: bool = Field(True, description="결제 완료 알림")
    review_received: bool = Field(True, description="리뷰 수신 알림")

# 페이지네이션 관련 스키마
class PaginationParams(BaseModel):
    page: int = Field(1, description="페이지 번호", ge=1)
    limit: int = Field(20, description="페이지당 항목 수", ge=1, le=100)

class PaginationResponse(BaseModel):
    current_page: int = Field(..., description="현재 페이지")
    limit: int = Field(..., description="페이지당 항목 수")
    total_count: int = Field(..., description="전체 항목 수")
    total_pages: int = Field(..., description="전체 페이지 수")
    has_more: bool = Field(..., description="다음 페이지 존재 여부")

# 에러 코드 정의
class ErrorCodes:
    VALIDATION_ERROR = "VALIDATION_ERROR"
    AUTHENTICATION_ERROR = "AUTHENTICATION_ERROR"
    AUTHORIZATION_ERROR = "AUTHORIZATION_ERROR"
    NOT_FOUND = "NOT_FOUND"
    DUPLICATE_ERROR = "DUPLICATE_ERROR"
    PAYMENT_ERROR = "PAYMENT_ERROR"
    FILE_UPLOAD_ERROR = "FILE_UPLOAD_ERROR"
    NOTIFICATION_ERROR = "NOTIFICATION_ERROR"
    INTERNAL_ERROR = "INTERNAL_ERROR"
