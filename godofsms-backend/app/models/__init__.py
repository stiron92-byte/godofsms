from sqlalchemy import Column, String, Boolean, DateTime, Enum, Text, Integer, ForeignKey, JSON, Time, Date, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
import enum

from app.database import Base

class UserType(str, enum.Enum):
    CUSTOMER = "customer"
    SHAMAN = "shaman"

class Gender(str, enum.Enum):
    MALE = "M"
    FEMALE = "F"

class VerificationStatus(str, enum.Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    phone_number = Column(String(20), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    name = Column(String(50), nullable=False)
    email = Column(String(100), unique=True, nullable=True)
    birth_date = Column(Date)
    birth_time = Column(Time)
    gender = Column(Enum(Gender))
    user_type = Column(Enum(UserType), nullable=False)
    profile_image_url = Column(String(500))
    is_verified = Column(Boolean, default=False)
    verification_status = Column(Enum(VerificationStatus), default=VerificationStatus.PENDING)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계
    shaman_profile = relationship("ShamanProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    schedules = relationship("Schedule", back_populates="shaman", cascade="all, delete-orphan")
    bookings_as_customer = relationship("Booking", foreign_keys="Booking.customer_id", back_populates="customer")
    bookings_as_shaman = relationship("Booking", foreign_keys="Booking.shaman_id", back_populates="shaman")
    consultations_as_user = relationship("Consultation", foreign_keys="Consultation.user_id", back_populates="user")
    consultations_as_teacher = relationship("Consultation", foreign_keys="Consultation.teacher_id", back_populates="teacher")
    reviews_as_user = relationship("Review", foreign_keys="Review.user_id", back_populates="user")
    reviews_as_teacher = relationship("Review", foreign_keys="Review.teacher_id", back_populates="teacher")
    messages = relationship("Message", back_populates="sender_user")

class ShamanProfile(Base):
    __tablename__ = "shaman_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    specialties = Column(JSON)  # ["타로", "사주", "궁합"]
    experience = Column(Integer, default=0)  # 경력 년수
    description = Column(Text)
    price_per_minute = Column(Integer, nullable=False)
    certification_url = Column(String(500))
    rating = Column(Integer, default=0)  # 평점 (0-5)
    review_count = Column(Integer, default=0)
    is_online = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계
    user = relationship("User", back_populates="shaman_profile")

class Schedule(Base):
    __tablename__ = "schedules"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    shaman_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    date = Column(Date, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계
    shaman = relationship("User", back_populates="schedules")
    time_slots = relationship("TimeSlot", back_populates="schedule", cascade="all, delete-orphan")

class TimeSlot(Base):
    __tablename__ = "time_slots"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    schedule_id = Column(UUID(as_uuid=True), ForeignKey("schedules.id"), nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    is_available = Column(Boolean, default=True)
    max_bookings = Column(Integer, default=1)
    current_bookings = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 관계
    schedule = relationship("Schedule", back_populates="time_slots")
    bookings = relationship("Booking", back_populates="time_slot")

class BookingStatus(str, enum.Enum):
    PENDING = "pending"
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class ConsultationType(str, enum.Enum):
    CHAT = "chat"
    CALL = "call"

class Booking(Base):
    __tablename__ = "bookings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    shaman_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    slot_id = Column(UUID(as_uuid=True), ForeignKey("time_slots.id"), nullable=False)
    date = Column(Date, nullable=False)
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    consultation_type = Column(Enum(ConsultationType), nullable=False)
    status = Column(Enum(BookingStatus), default=BookingStatus.PENDING)
    question = Column(Text)
    total_price = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계
    shaman = relationship("User", foreign_keys=[shaman_id], back_populates="bookings_as_shaman")
    customer = relationship("User", foreign_keys=[customer_id], back_populates="bookings_as_customer")
    time_slot = relationship("TimeSlot", back_populates="bookings")
    consultation = relationship("Consultation", back_populates="booking", uselist=False, cascade="all, delete-orphan")

class ConsultationStatus(str, enum.Enum):
    SCHEDULED = "scheduled"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    booking_id = Column(UUID(as_uuid=True), ForeignKey("bookings.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    teacher_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    consultation_type = Column(Enum(ConsultationType), nullable=False)
    scheduled_at = Column(DateTime(timezone=True))
    completed_at = Column(DateTime(timezone=True))
    duration = Column(Integer)  # 분 단위
    status = Column(Enum(ConsultationStatus), default=ConsultationStatus.SCHEDULED)
    total_price = Column(Integer, nullable=False)
    question = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # 관계
    booking = relationship("Booking", back_populates="consultation")
    user = relationship("User", foreign_keys=[user_id], back_populates="consultations_as_user")
    teacher = relationship("User", foreign_keys=[teacher_id], back_populates="consultations_as_teacher")
    messages = relationship("Message", back_populates="consultation", cascade="all, delete-orphan")
    payments = relationship("Payment", back_populates="consultation", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="consultation", cascade="all, delete-orphan")

class MessageType(str, enum.Enum):
    TEXT = "text"
    IMAGE = "image"
    VOICE = "voice"

class SenderType(str, enum.Enum):
    USER = "user"
    TEACHER = "teacher"

class Message(Base):
    __tablename__ = "messages"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    consultation_id = Column(UUID(as_uuid=True), ForeignKey("consultations.id"), nullable=False)
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    sender_type = Column(Enum(SenderType), nullable=False)
    content = Column(Text, nullable=False)
    message_type = Column(Enum(MessageType), default=MessageType.TEXT)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 관계
    consultation = relationship("Consultation", back_populates="messages")
    sender_user = relationship("User", back_populates="messages")

class PaymentMethod(str, enum.Enum):
    CARD = "card"
    BANK_TRANSFER = "bank_transfer"
    KAKAO_PAY = "kakao_pay"

class PaymentStatus(str, enum.Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

class Payment(Base):
    __tablename__ = "payments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    consultation_id = Column(UUID(as_uuid=True), ForeignKey("consultations.id"), nullable=False)
    amount = Column(Integer, nullable=False)
    payment_method = Column(Enum(PaymentMethod), nullable=False)
    status = Column(Enum(PaymentStatus), default=PaymentStatus.PENDING)
    payment_url = Column(String(500))
    paid_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 관계
    consultation = relationship("Consultation", back_populates="payments")

class Review(Base):
    __tablename__ = "reviews"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    consultation_id = Column(UUID(as_uuid=True), ForeignKey("consultations.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    teacher_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    rating = Column(Integer, nullable=False)  # 1-5
    comment = Column(Text)
    is_public = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # 관계
    consultation = relationship("Consultation", back_populates="reviews")
    user = relationship("User", foreign_keys=[user_id], back_populates="reviews_as_user")
    teacher = relationship("User", foreign_keys=[teacher_id], back_populates="reviews_as_teacher")

class Product(Base):
    __tablename__ = "products"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    price = Column(Integer, nullable=False)
    category = Column(String(50), nullable=False)
    image_url = Column(String(500))
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class FavoriteTeacher(Base):
    __tablename__ = "favorite_teachers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    teacher_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    __table_args__ = (
        UniqueConstraint('user_id', 'teacher_id', name='uq_favorite_user_teacher'),
    )


class InquiryStatus(str, enum.Enum):
    OPEN = "open"
    ANSWERED = "answered"
    CLOSED = "closed"


class Inquiry(Base):
    __tablename__ = "inquiries"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    status = Column(Enum(InquiryStatus), default=InquiryStatus.OPEN)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
