from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime, date, time
from uuid import UUID
from app.models import UserType, Gender, VerificationStatus, ConsultationType, BookingStatus, ConsultationStatus, MessageType, SenderType, PaymentMethod, PaymentStatus

# Base 스키마
class BaseSchema(BaseModel):
    class Config:
        from_attributes = True

# 사용자 관련 스키마
class UserBase(BaseSchema):
    name: str = Field(..., min_length=1, max_length=50)
    phone_number: Optional[str] = Field(None, pattern=r'^010-\d{4}-\d{4}$|^\d{11}$')
    birth_date: Optional[date] = None
    birth_time: Optional[time] = None
    gender: Optional[Gender] = None

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    user_type: UserType

class CustomerCreate(BaseSchema):
    name: str = Field(..., min_length=1, max_length=50)
    password: str = Field(..., min_length=8)
    email: Optional[str] = None
    phone_number: Optional[str] = Field(None, pattern=r'^010-\d{4}-\d{4}$|^\d{11}$')
    birth_date: Optional[date] = None
    birth_time: Optional[time] = None
    gender: Optional[Gender] = None
    user_type: UserType = UserType.CUSTOMER

class ShamanCreate(UserBase):
    password: str = Field(..., min_length=8)
    user_type: UserType = UserType.SHAMAN
    specialties: List[str] = Field(..., min_items=1)
    experience: int = Field(..., ge=0)
    description: str = Field(..., min_length=10)
    price_per_minute: int = Field(..., gt=0)
    certification_url: Optional[str] = None

class UserResponse(UserBase):
    id: UUID
    user_type: UserType
    profile_image_url: Optional[str] = None
    is_verified: bool
    verification_status: VerificationStatus
    created_at: datetime
    updated_at: Optional[datetime] = None

class UserUpdate(BaseSchema):
    name: Optional[str] = Field(None, min_length=1, max_length=50)
    profile_image_url: Optional[str] = None
    birth_date: Optional[date] = None
    birth_time: Optional[time] = None

# 무당 프로필 스키마
class ShamanProfileBase(BaseSchema):
    specialties: List[str]
    experience: int = Field(..., ge=0)
    description: str
    price_per_minute: int = Field(..., gt=0)
    certification_url: Optional[str] = None

class ShamanProfileResponse(ShamanProfileBase):
    id: UUID
    user_id: UUID
    rating: int
    review_count: int
    is_online: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

class ShamanProfileUpdate(BaseSchema):
    specialties: Optional[List[str]] = None
    experience: Optional[int] = Field(None, ge=0)
    description: Optional[str] = None
    price_per_minute: Optional[int] = Field(None, gt=0)
    certification_url: Optional[str] = None
    is_online: Optional[bool] = None

# 스케줄 관련 스키마
class TimeSlotCreate(BaseSchema):
    start_time: time
    end_time: time
    is_available: bool = True
    max_bookings: int = Field(1, ge=1)

class TimeSlotResponse(BaseSchema):
    id: UUID
    start_time: time
    end_time: time
    is_available: bool
    max_bookings: int
    current_bookings: int
    created_at: datetime

class ScheduleCreate(BaseSchema):
    date: date
    time_slots: List[TimeSlotCreate]

class ScheduleResponse(BaseSchema):
    id: UUID
    shaman_id: UUID
    date: date
    time_slots: List[TimeSlotResponse]
    created_at: datetime
    updated_at: Optional[datetime] = None

# 예약 관련 스키마
class BookingCreate(BaseSchema):
    shaman_id: UUID
    # 슬롯 기반 예약이 아닐 수도 있으므로 선택값 처리
    slot_id: Optional[UUID] = None
    date: date
    start_time: time
    end_time: time
    consultation_type: ConsultationType
    question: Optional[str] = None
    # 프런트에서 안내된 금액을 그대로 저장하고자 할 때 전달
    total_price: Optional[int] = None

class BookingResponse(BaseSchema):
    id: UUID
    shaman_id: UUID
    customer_id: UUID
    # 슬롯 기반이 아닐 수 있으므로 선택값 허용
    slot_id: Optional[UUID] = None
    date: date
    start_time: time
    end_time: time
    consultation_type: ConsultationType
    status: BookingStatus
    question: Optional[str] = None
    total_price: int
    created_at: datetime
    updated_at: Optional[datetime] = None

class BookingStatusUpdate(BaseSchema):
    status: BookingStatus

# 상담 관련 스키마
class ConsultationResponse(BaseSchema):
    id: UUID
    booking_id: UUID
    user_id: UUID
    teacher_id: UUID
    consultation_type: ConsultationType
    scheduled_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    duration: Optional[int] = None
    status: ConsultationStatus
    total_price: int
    question: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

# 메시지 관련 스키마
class MessageCreate(BaseSchema):
    content: str = Field(..., min_length=1)
    message_type: MessageType = MessageType.TEXT

class MessageResponse(BaseSchema):
    id: UUID
    consultation_id: UUID
    sender_id: UUID
    sender_type: SenderType
    content: str
    message_type: MessageType
    is_read: bool
    created_at: datetime

# 결제 관련 스키마
class PaymentCreate(BaseSchema):
    consultation_id: UUID
    amount: int = Field(..., gt=0)
    payment_method: PaymentMethod

class PaymentResponse(BaseSchema):
    id: UUID
    consultation_id: UUID
    amount: int
    payment_method: PaymentMethod
    status: PaymentStatus
    payment_url: Optional[str] = None
    paid_at: Optional[datetime] = None
    created_at: datetime

# 리뷰 관련 스키마
class ReviewCreate(BaseSchema):
    consultation_id: UUID
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None

class ReviewResponse(BaseSchema):
    id: UUID
    consultation_id: UUID
    user_id: UUID
    teacher_id: UUID
    rating: int
    comment: Optional[str] = None
    created_at: datetime

# 인증 관련 스키마
class LoginRequest(BaseSchema):
    email: Optional[str] = None
    phone_number: Optional[str] = Field(None, pattern=r'^010-\d{4}-\d{4}$|^\d{11}$')
    password: str = Field(..., min_length=8)

class TokenResponse(BaseSchema):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class RefreshTokenRequest(BaseSchema):
    refresh_token: str

# 페이지네이션 스키마
class PaginationParams(BaseSchema):
    page: int = Field(1, ge=1)
    limit: int = Field(20, ge=1, le=100)

class PaginatedResponse(BaseSchema):
    items: List[dict]
    total: int
    page: int
    limit: int
    pages: int
    has_next: bool
    has_prev: bool
