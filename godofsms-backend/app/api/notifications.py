from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Consultation, Message, Booking
from app.dependencies import get_current_user
from typing import Optional, List, Dict
from uuid import UUID
from datetime import datetime
import requests
import json
import os

router = APIRouter(prefix="/notifications", tags=["푸시 알림"])

# Firebase 설정
FCM_SERVER_KEY = os.getenv("FCM_SERVER_KEY")
FCM_URL = "https://fcm.googleapis.com/fcm/send"

# 알림 타입 정의
class NotificationType:
    CONSULTATION_STARTED = "consultation_started"
    CONSULTATION_COMPLETED = "consultation_completed"
    NEW_MESSAGE = "new_message"
    BOOKING_CONFIRMED = "booking_confirmed"
    BOOKING_CANCELLED = "booking_cancelled"
    PAYMENT_COMPLETED = "payment_completed"
    REVIEW_RECEIVED = "review_received"

class NotificationManager:
    def __init__(self):
        self.headers = {
            'Authorization': f'key={FCM_SERVER_KEY}',
            'Content-Type': 'application/json'
        }
    
    async def send_notification(self, fcm_token: str, title: str, body: str, data: Dict = None):
        """단일 사용자에게 푸시 알림 전송"""
        if not fcm_token or not FCM_SERVER_KEY:
            return False
        
        payload = {
            "to": fcm_token,
            "notification": {
                "title": title,
                "body": body,
                "sound": "default",
                "badge": 1
            },
            "data": data or {}
        }
        
        try:
            response = requests.post(FCM_URL, headers=self.headers, json=payload)
            return response.status_code == 200
        except Exception as e:
            print(f"FCM 전송 실패: {e}")
            return False
    
    async def send_multicast_notification(self, fcm_tokens: List[str], title: str, body: str, data: Dict = None):
        """여러 사용자에게 푸시 알림 전송"""
        if not fcm_tokens or not FCM_SERVER_KEY:
            return False
        
        payload = {
            "registration_ids": fcm_tokens,
            "notification": {
                "title": title,
                "body": body,
                "sound": "default",
                "badge": 1
            },
            "data": data or {}
        }
        
        try:
            response = requests.post(FCM_URL, headers=self.headers, json=payload)
            return response.status_code == 200
        except Exception as e:
            print(f"FCM 멀티캐스트 전송 실패: {e}")
            return False

notification_manager = NotificationManager()

@router.post("/register-token")
async def register_fcm_token(
    fcm_token: str,
    device_type: str = "android",  # android, ios
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """FCM 토큰 등록"""
    
    # 사용자 정보에 FCM 토큰 저장 (실제로는 별도 테이블 필요)
    # 현재는 간단히 사용자 모델에 저장
    current_user.fcm_token = fcm_token
    current_user.device_type = device_type
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {
        "success": True,
        "message": "FCM 토큰이 등록되었습니다.",
        "data": {
            "user_id": str(current_user.id),
            "device_type": device_type,
            "registered_at": datetime.utcnow().isoformat()
        }
    }

@router.post("/send-test")
async def send_test_notification(
    title: str = "테스트 알림",
    body: str = "푸시 알림 테스트입니다.",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """테스트 푸시 알림 전송"""
    
    if not current_user.fcm_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="FCM 토큰이 등록되지 않았습니다."
        )
    
    success = await notification_manager.send_notification(
        fcm_token=current_user.fcm_token,
        title=title,
        body=body,
        data={
            "type": "test",
            "user_id": str(current_user.id)
        }
    )
    
    if success:
        return {
            "success": True,
            "message": "테스트 알림이 전송되었습니다."
        }
    else:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="알림 전송에 실패했습니다."
        )

@router.post("/consultation-started")
async def notify_consultation_started(
    consultation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 시작 알림 전송"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 상담 시작 알림을 전송할 수 있습니다."
        )
    
    # 상담 정보 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 고객 정보 조회
    customer = db.query(User).filter(User.id == consultation.user_id).first()
    if not customer or not customer.fcm_token:
        return {"success": False, "message": "고객의 FCM 토큰이 없습니다."}
    
    # 알림 전송
    success = await notification_manager.send_notification(
        fcm_token=customer.fcm_token,
        title="상담이 시작되었습니다",
        body=f"{current_user.name} 선생님과의 상담이 시작되었습니다.",
        data={
            "type": NotificationType.CONSULTATION_STARTED,
            "consultation_id": str(consultation_id),
            "teacher_id": str(current_user.id),
            "teacher_name": current_user.name
        }
    )
    
    return {
        "success": success,
        "message": "상담 시작 알림이 전송되었습니다." if success else "알림 전송에 실패했습니다."
    }

@router.post("/consultation-completed")
async def notify_consultation_completed(
    consultation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 완료 알림 전송"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 상담 완료 알림을 전송할 수 있습니다."
        )
    
    # 상담 정보 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 고객 정보 조회
    customer = db.query(User).filter(User.id == consultation.user_id).first()
    if not customer or not customer.fcm_token:
        return {"success": False, "message": "고객의 FCM 토큰이 없습니다."}
    
    # 알림 전송
    success = await notification_manager.send_notification(
        fcm_token=customer.fcm_token,
        title="상담이 완료되었습니다",
        body=f"{current_user.name} 선생님과의 상담이 완료되었습니다. 리뷰를 작성해주세요.",
        data={
            "type": NotificationType.CONSULTATION_COMPLETED,
            "consultation_id": str(consultation_id),
            "teacher_id": str(current_user.id),
            "teacher_name": current_user.name
        }
    )
    
    return {
        "success": success,
        "message": "상담 완료 알림이 전송되었습니다." if success else "알림 전송에 실패했습니다."
    }

@router.post("/new-message")
async def notify_new_message(
    consultation_id: UUID,
    message_content: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """새 메시지 알림 전송"""
    
    # 상담 정보 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 상대방 사용자 정보 조회
    target_user_id = consultation.teacher_id if current_user.id == consultation.user_id else consultation.user_id
    target_user = db.query(User).filter(User.id == target_user_id).first()
    
    if not target_user or not target_user.fcm_token:
        return {"success": False, "message": "상대방의 FCM 토큰이 없습니다."}
    
    # 알림 전송
    success = await notification_manager.send_notification(
        fcm_token=target_user.fcm_token,
        title=f"{current_user.name}님의 메시지",
        body=message_content[:50] + "..." if len(message_content) > 50 else message_content,
        data={
            "type": NotificationType.NEW_MESSAGE,
            "consultation_id": str(consultation_id),
            "sender_id": str(current_user.id),
            "sender_name": current_user.name
        }
    )
    
    return {
        "success": success,
        "message": "메시지 알림이 전송되었습니다." if success else "알림 전송에 실패했습니다."
    }

@router.post("/booking-confirmed")
async def notify_booking_confirmed(
    booking_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """예약 확인 알림 전송"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 예약 확인 알림을 전송할 수 있습니다."
        )
    
    # 예약 정보 조회
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="예약을 찾을 수 없습니다."
        )
    
    # 고객 정보 조회
    customer = db.query(User).filter(User.id == booking.customer_id).first()
    if not customer or not customer.fcm_token:
        return {"success": False, "message": "고객의 FCM 토큰이 없습니다."}
    
    # 알림 전송
    success = await notification_manager.send_notification(
        fcm_token=customer.fcm_token,
        title="예약이 확인되었습니다",
        body=f"{current_user.name} 선생님이 예약을 확인했습니다.",
        data={
            "type": NotificationType.BOOKING_CONFIRMED,
            "booking_id": str(booking_id),
            "teacher_id": str(current_user.id),
            "teacher_name": current_user.name,
            "scheduled_at": booking.date.isoformat()
        }
    )
    
    return {
        "success": success,
        "message": "예약 확인 알림이 전송되었습니다." if success else "알림 전송에 실패했습니다."
    }

@router.post("/payment-completed")
async def notify_payment_completed(
    consultation_id: UUID,
    amount: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 완료 알림 전송"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 결제 완료 알림을 전송할 수 있습니다."
        )
    
    # 상담 정보 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 무당 정보 조회
    teacher = db.query(User).filter(User.id == consultation.teacher_id).first()
    if not teacher or not teacher.fcm_token:
        return {"success": False, "message": "무당의 FCM 토큰이 없습니다."}
    
    # 알림 전송
    success = await notification_manager.send_notification(
        fcm_token=teacher.fcm_token,
        title="결제가 완료되었습니다",
        body=f"{current_user.name}님이 {amount:,}원을 결제했습니다.",
        data={
            "type": NotificationType.PAYMENT_COMPLETED,
            "consultation_id": str(consultation_id),
            "customer_id": str(current_user.id),
            "customer_name": current_user.name,
            "amount": amount
        }
    )
    
    return {
        "success": success,
        "message": "결제 완료 알림이 전송되었습니다." if success else "알림 전송에 실패했습니다."
    }

@router.post("/review-received")
async def notify_review_received(
    review_id: UUID,
    rating: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """리뷰 수신 알림 전송"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 리뷰 알림을 전송할 수 있습니다."
        )
    
    # 리뷰 정보 조회 (실제로는 Review 모델 필요)
    # 현재는 간단히 처리
    from app.models import Review
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="리뷰를 찾을 수 없습니다."
        )
    
    # 무당 정보 조회
    teacher = db.query(User).filter(User.id == review.teacher_id).first()
    if not teacher or not teacher.fcm_token:
        return {"success": False, "message": "무당의 FCM 토큰이 없습니다."}
    
    # 알림 전송
    success = await notification_manager.send_notification(
        fcm_token=teacher.fcm_token,
        title="새로운 리뷰가 등록되었습니다",
        body=f"{current_user.name}님이 {rating}점 리뷰를 남겼습니다.",
        data={
            "type": NotificationType.REVIEW_RECEIVED,
            "review_id": str(review_id),
            "customer_id": str(current_user.id),
            "customer_name": current_user.name,
            "rating": rating
        }
    )
    
    return {
        "success": success,
        "message": "리뷰 알림이 전송되었습니다." if success else "알림 전송에 실패했습니다."
    }

@router.get("/settings")
async def get_notification_settings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """알림 설정 조회"""
    
    return {
        "success": True,
        "data": {
            "fcm_token_registered": bool(current_user.fcm_token),
            "device_type": getattr(current_user, 'device_type', None),
            "notification_types": {
                "consultation_started": True,
                "consultation_completed": True,
                "new_message": True,
                "booking_confirmed": True,
                "payment_completed": True,
                "review_received": True
            }
        }
    }

@router.put("/settings")
async def update_notification_settings(
    settings: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """알림 설정 업데이트"""
    
    # 실제로는 별도 테이블에 설정 저장
    # 현재는 간단히 처리
    current_user.notification_settings = json.dumps(settings)
    current_user.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {
        "success": True,
        "message": "알림 설정이 업데이트되었습니다.",
        "data": settings
    }
