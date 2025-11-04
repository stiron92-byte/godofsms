from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func, desc
from app.database import get_db
from app.models import User, Consultation, Booking, Review, Message
from app.schemas import ConsultationResponse
from app.dependencies import get_current_user
from typing import Optional, List
from uuid import UUID
from datetime import datetime, date
import math

router = APIRouter(prefix="/consultations", tags=["상담 관리"])

@router.get("/stats/summary/public")
async def get_public_stats_summary(db: Session = Depends(get_db)):
    """공개 통계 요약 (로그인 불필요)"""
    try:
        # 전체 통계 계산
        total_consultations = db.query(Consultation).count()
        completed_consultations = db.query(Consultation).filter(
            Consultation.status == "completed"
        ).count()
        
        # 오늘 예약 수
        today = date.today()
        today_reservations = db.query(Booking).filter(
            func.date(Booking.start_time) == today
        ).count()
        
        # 이번 달 상담 수
        current_month = datetime.now().month
        current_year = datetime.now().year
        monthly_consultations = db.query(Consultation).filter(
            func.extract('month', Consultation.created_at) == current_month,
            func.extract('year', Consultation.created_at) == current_year
        ).count()
        
        return {
            "success": True,
            "data": {
                "todayReservations": today_reservations,
                "monthlyConsultations": monthly_consultations,
                "upcomingReservations": 0,  # 로그인 전에는 0
                "completedConsultations": completed_consultations,
                "totalConsultations": total_consultations
            }
        }
    except Exception as e:
        return {
            "success": False,
            "data": {
                "todayReservations": 0,
                "monthlyConsultations": 0,
                "upcomingReservations": 0,
                "completedConsultations": 0,
                "totalConsultations": 0
            }
        }

@router.get("")
async def get_consultations(
    page: int = Query(1, ge=1, description="페이지 번호"),
    limit: int = Query(20, ge=1, le=100, description="페이지당 항목 수"),
    status_filter: Optional[str] = Query(None, description="상담 상태 필터 (scheduled, in_progress, completed, cancelled)"),
    consultation_type: Optional[str] = Query(None, description="상담 유형 필터 (chat, call)"),
    teacher_id: Optional[UUID] = Query(None, description="특정 점술사 필터"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 내역 조회"""
    
    # 기본 쿼리 구성
    if current_user.user_type == "customer":
        # 고객: 자신이 예약한 상담만 조회
        query = db.query(Consultation).filter(Consultation.user_id == current_user.id)
    elif current_user.user_type == "shaman":
        # 무당: 자신이 진행한 상담만 조회
        query = db.query(Consultation).filter(Consultation.teacher_id == current_user.id)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 상태 필터
    if status_filter:
        query = query.filter(Consultation.status == status_filter)
    
    # 상담 유형 필터
    if consultation_type:
        query = query.filter(Consultation.consultation_type == consultation_type)
    
    # 특정 점술사 필터 (고객만 사용 가능)
    if teacher_id and current_user.user_type == "customer":
        query = query.filter(Consultation.teacher_id == teacher_id)
    
    # 전체 개수 조회
    total_count = query.count()
    
    # 페이지네이션 및 정렬
    offset = (page - 1) * limit
    consultations = query.order_by(desc(Consultation.created_at)).offset(offset).limit(limit).all()
    
    # 응답 데이터 구성
    consultations_data = []
    for consultation in consultations:
        # 관련 사용자 정보 조회
        teacher = db.query(User).filter(User.id == consultation.teacher_id).first()
        user = db.query(User).filter(User.id == consultation.user_id).first()
        
        # 리뷰 정보 조회
        review = db.query(Review).filter(Review.consultation_id == consultation.id).first()
        
        consultations_data.append({
            "id": consultation.id,
            "teacher_id": consultation.teacher_id,
            "teacher_name": teacher.name if teacher else "알 수 없음",
            "teacher_image": teacher.profile_image_url if teacher else None,
            "consultation_type": consultation.consultation_type,
            "scheduled_at": consultation.scheduled_at,
            "completed_at": consultation.completed_at,
            "duration": consultation.duration,
            "status": consultation.status,
            "total_price": consultation.total_price,
            "question": consultation.question,
            "rating": review.rating if review else None,
            "review": review.comment if review else None,
            "created_at": consultation.created_at
        })
    
    # 페이지네이션 정보
    total_pages = math.ceil(total_count / limit)
    
    return {
        "success": True,
        "data": {
            "consultations": consultations_data,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_count,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }

@router.get("/{consultation_id}")
async def get_consultation_detail(
    consultation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 상세 정보 조회"""
    
    # 상담 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인 (상담 참여자만 조회 가능)
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 관련 사용자 정보 조회
    teacher = db.query(User).filter(User.id == consultation.teacher_id).first()
    user = db.query(User).filter(User.id == consultation.user_id).first()
    
    # 메시지 조회 (채팅 상담인 경우)
    messages = []
    if consultation.consultation_type == "chat":
        messages_query = db.query(Message).filter(
            Message.consultation_id == consultation_id
        ).order_by(Message.created_at)
        
        for message in messages_query.all():
            sender = db.query(User).filter(User.id == message.sender_id).first()
            messages.append({
                "id": message.id,
                "sender_id": message.sender_id,
                "sender_name": sender.name if sender else "알 수 없음",
                "sender_type": message.sender_type,
                "content": message.content,
                "message_type": message.message_type,
                "is_read": message.is_read,
                "timestamp": message.created_at
            })
    
    # 리뷰 정보 조회
    review = db.query(Review).filter(Review.consultation_id == consultation_id).first()
    
    return {
        "success": True,
        "data": {
            "id": consultation.id,
            "teacher_id": consultation.teacher_id,
            "teacher_name": teacher.name if teacher else "알 수 없음",
            "teacher_image": teacher.profile_image_url if teacher else None,
            "consultation_type": consultation.consultation_type,
            "scheduled_at": consultation.scheduled_at,
            "completed_at": consultation.completed_at,
            "duration": consultation.duration,
            "status": consultation.status,
            "total_price": consultation.total_price,
            "question": consultation.question,
            "messages": messages,
            "rating": review.rating if review else None,
            "review": review.comment if review else None,
            "created_at": consultation.created_at,
            "updated_at": consultation.updated_at
        }
    }

@router.put("/{consultation_id}/status")
async def update_consultation_status(
    consultation_id: UUID,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 상태 변경 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 상담 상태를 변경할 수 있습니다."
        )
    
    # 상담 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인 (해당 무당의 상담인지)
    if consultation.teacher_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 상태 변경
    consultation.status = status
    consultation.updated_at = datetime.utcnow()
    
    # 완료 상태로 변경 시 완료 시간 기록
    if status == "completed":
        consultation.completed_at = datetime.utcnow()
        # 상담 시간 계산 (예약된 시간 기준)
        if consultation.scheduled_at:
            duration = (consultation.completed_at - consultation.scheduled_at).total_seconds() / 60
            consultation.duration = int(duration)
    
    db.commit()
    db.refresh(consultation)
    
    return {
        "success": True,
        "message": f"상담 상태가 '{status}'로 변경되었습니다.",
        "data": {
            "consultation_id": consultation_id,
            "status": consultation.status,
            "updated_at": consultation.updated_at
        }
    }

@router.post("/{consultation_id}/start")
async def start_consultation(
    consultation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 시작 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 상담을 시작할 수 있습니다."
        )
    
    # 상담 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인
    if consultation.teacher_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 상태 확인
    if consultation.status != "scheduled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="예약된 상담만 시작할 수 있습니다."
        )
    
    # 상담 시작
    consultation.status = "in_progress"
    consultation.scheduled_at = datetime.utcnow()  # 실제 시작 시간 기록
    consultation.updated_at = datetime.utcnow()
    
    db.commit()
    db.refresh(consultation)
    
    return {
        "success": True,
        "message": "상담이 시작되었습니다.",
        "data": {
            "consultation_id": consultation_id,
            "status": consultation.status,
            "started_at": consultation.scheduled_at
        }
    }

@router.post("/{consultation_id}/complete")
async def complete_consultation(
    consultation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 완료 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 상담을 완료할 수 있습니다."
        )
    
    # 상담 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인
    if consultation.teacher_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 상태 확인
    if consultation.status != "in_progress":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="진행 중인 상담만 완료할 수 있습니다."
        )
    
    # 상담 완료
    consultation.status = "completed"
    consultation.completed_at = datetime.utcnow()
    consultation.updated_at = datetime.utcnow()
    
    # 상담 시간 계산
    if consultation.scheduled_at:
        duration = (consultation.completed_at - consultation.scheduled_at).total_seconds() / 60
        consultation.duration = int(duration)
    
    db.commit()
    db.refresh(consultation)
    
    return {
        "success": True,
        "message": "상담이 완료되었습니다.",
        "data": {
            "consultation_id": consultation_id,
            "status": consultation.status,
            "completed_at": consultation.completed_at,
            "duration": consultation.duration
        }
    }

@router.post("/{consultation_id}/cancel")
async def cancel_consultation(
    consultation_id: UUID,
    reason: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 취소 (고객 또는 무당 가능)"""
    
    # 상담 조회
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인 (상담 참여자만 취소 가능)
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 상태 확인
    if consultation.status in ["completed", "cancelled"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 완료되거나 취소된 상담입니다."
        )
    
    # 상담 취소
    consultation.status = "cancelled"
    consultation.updated_at = datetime.utcnow()
    
    # 취소 사유 저장 (question 필드에 추가)
    if reason:
        current_question = consultation.question or ""
        consultation.question = f"{current_question}\n[취소 사유: {reason}]"
    
    db.commit()
    db.refresh(consultation)
    
    return {
        "success": True,
        "message": "상담이 취소되었습니다.",
        "data": {
            "consultation_id": consultation_id,
            "status": consultation.status,
            "cancelled_at": consultation.updated_at
        }
    }

@router.get("/stats/summary")
async def get_consultation_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """상담 통계 조회"""
    
    if current_user.user_type == "customer":
        # 고객 통계
        total_consultations = db.query(Consultation).filter(Consultation.user_id == current_user.id).count()
        completed_consultations = db.query(Consultation).filter(
            Consultation.user_id == current_user.id,
            Consultation.status == "completed"
        ).count()
        
        # 총 지출 금액
        total_spent = db.query(func.sum(Consultation.total_price)).filter(
            Consultation.user_id == current_user.id,
            Consultation.status == "completed"
        ).scalar() or 0
        
        # 평균 상담 시간
        avg_duration = db.query(func.avg(Consultation.duration)).filter(
            Consultation.user_id == current_user.id,
            Consultation.status == "completed",
            Consultation.duration.isnot(None)
        ).scalar() or 0
        
    elif current_user.user_type == "shaman":
        # 무당 통계
        total_consultations = db.query(Consultation).filter(Consultation.teacher_id == current_user.id).count()
        completed_consultations = db.query(Consultation).filter(
            Consultation.teacher_id == current_user.id,
            Consultation.status == "completed"
        ).count()
        
        # 총 수익 금액
        total_earned = db.query(func.sum(Consultation.total_price)).filter(
            Consultation.teacher_id == current_user.id,
            Consultation.status == "completed"
        ).scalar() or 0
        
        # 평균 상담 시간
        avg_duration = db.query(func.avg(Consultation.duration)).filter(
            Consultation.teacher_id == current_user.id,
            Consultation.status == "completed",
            Consultation.duration.isnot(None)
        ).scalar() or 0
        
        # 평균 평점
        avg_rating = db.query(func.avg(Review.rating)).join(Consultation).filter(
            Consultation.teacher_id == current_user.id,
            Review.teacher_id == current_user.id
        ).scalar() or 0
        
        # 리뷰 개수
        review_count = db.query(Review).filter(Review.teacher_id == current_user.id).count()
        
        return {
            "success": True,
            "data": {
                "total_consultations": total_consultations,
                "completed_consultations": completed_consultations,
                "total_earned": total_earned,
                "avg_duration": round(avg_duration, 1),
                "avg_rating": round(avg_rating, 1),
                "review_count": review_count
            }
        }
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    return {
        "success": True,
        "data": {
            "total_consultations": total_consultations,
            "completed_consultations": completed_consultations,
            "total_spent": total_spent,
            "avg_duration": round(avg_duration, 1)
        }
    }
