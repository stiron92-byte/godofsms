from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.database import get_db
from app.models import User, Payment, Consultation, Booking
from app.schemas import PaymentCreate, PaymentResponse
from app.dependencies import get_current_user
from typing import Optional, List
from uuid import UUID
from datetime import datetime
import math

router = APIRouter(prefix="/payments", tags=["결제 관리"])

@router.post("", response_model=PaymentResponse)
async def create_payment(
    payment_data: PaymentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 요청 생성 (고객만 가능)"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 결제를 요청할 수 있습니다."
        )
    
    # 상담 조회 및 검증
    consultation = db.query(Consultation).filter(Consultation.id == payment_data.consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인 (해당 고객의 상담인지)
    if consultation.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인의 상담에만 결제할 수 있습니다."
        )
    
    # 상담 상태 확인
    if consultation.status not in ["scheduled", "in_progress"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="예약되거나 진행 중인 상담만 결제할 수 있습니다."
        )
    
    # 이미 결제가 완료되었는지 확인
    existing_payment = db.query(Payment).filter(
        Payment.consultation_id == payment_data.consultation_id,
        Payment.status == "completed"
    ).first()
    
    if existing_payment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 결제가 완료된 상담입니다."
        )
    
    # 금액 검증
    if payment_data.amount != consultation.total_price:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="결제 금액이 상담 금액과 일치하지 않습니다."
        )
    
    # 결제 생성
    payment = Payment(
        consultation_id=payment_data.consultation_id,
        amount=payment_data.amount,
        payment_method=payment_data.payment_method,
        status="pending",
        payment_url=f"https://payment.gateway.com/pay/{UUID().hex}"  # 실제 결제 게이트웨이 URL
    )
    
    db.add(payment)
    db.commit()
    db.refresh(payment)
    
    return payment

@router.get("")
async def get_payments(
    page: int = Query(1, ge=1, description="페이지 번호"),
    limit: int = Query(20, ge=1, le=100, description="페이지당 항목 수"),
    status_filter: Optional[str] = Query(None, description="결제 상태 필터 (pending, completed, failed, cancelled)"),
    payment_method: Optional[str] = Query(None, description="결제 방법 필터 (card, bank_transfer, kakao_pay)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 내역 조회"""
    
    # 기본 쿼리 구성
    if current_user.user_type == "customer":
        # 고객: 자신이 결제한 내역만 조회
        query = db.query(Payment).join(Consultation).filter(Consultation.user_id == current_user.id)
    elif current_user.user_type == "shaman":
        # 무당: 자신의 상담에 대한 결제 내역 조회
        query = db.query(Payment).join(Consultation).filter(Consultation.teacher_id == current_user.id)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 상태 필터
    if status_filter:
        query = query.filter(Payment.status == status_filter)
    
    # 결제 방법 필터
    if payment_method:
        query = query.filter(Payment.payment_method == payment_method)
    
    # 전체 개수 조회
    total_count = query.count()
    
    # 페이지네이션 및 정렬
    offset = (page - 1) * limit
    payments = query.order_by(desc(Payment.created_at)).offset(offset).limit(limit).all()
    
    # 응답 데이터 구성
    payments_data = []
    for payment in payments:
        # 상담 정보 조회
        consultation = db.query(Consultation).filter(Consultation.id == payment.consultation_id).first()
        
        # 무당 정보 조회
        teacher = db.query(User).filter(User.id == consultation.teacher_id).first()
        
        payments_data.append({
            "id": payment.id,
            "consultation_id": payment.consultation_id,
            "teacher_name": teacher.name if teacher else "알 수 없음",
            "amount": payment.amount,
            "payment_method": payment.payment_method,
            "status": payment.status,
            "payment_url": payment.payment_url,
            "paid_at": payment.paid_at,
            "created_at": payment.created_at
        })
    
    # 페이지네이션 정보
    total_pages = math.ceil(total_count / limit)
    
    return {
        "success": True,
        "data": {
            "payments": payments_data,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_count,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }

@router.get("/{payment_id}")
async def get_payment_detail(
    payment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 상세 정보 조회"""
    
    # 결제 조회
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="결제를 찾을 수 없습니다."
        )
    
    # 상담 정보 조회
    consultation = db.query(Consultation).filter(Consultation.id == payment.consultation_id).first()
    
    # 권한 확인 (상담 참여자만 조회 가능)
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 관련 사용자 정보 조회
    teacher = db.query(User).filter(User.id == consultation.teacher_id).first()
    user = db.query(User).filter(User.id == consultation.user_id).first()
    
    return {
        "success": True,
        "data": {
            "id": payment.id,
            "consultation_id": payment.consultation_id,
            "teacher_name": teacher.name if teacher else "알 수 없음",
            "customer_name": user.name if user else "알 수 없음",
            "amount": payment.amount,
            "payment_method": payment.payment_method,
            "status": payment.status,
            "payment_url": payment.payment_url,
            "paid_at": payment.paid_at,
            "created_at": payment.created_at
        }
    }

@router.put("/{payment_id}/status")
async def update_payment_status(
    payment_id: UUID,
    status: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 상태 변경 (관리자 또는 결제 시스템에서 호출)"""
    
    # 결제 조회
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="결제를 찾을 수 없습니다."
        )
    
    # 상태 변경
    payment.status = status
    
    # 완료 상태로 변경 시 결제 완료 시간 기록
    if status == "completed":
        payment.paid_at = datetime.utcnow()
    
    db.commit()
    db.refresh(payment)
    
    return {
        "success": True,
        "message": f"결제 상태가 '{status}'로 변경되었습니다.",
        "data": {
            "payment_id": payment_id,
            "status": payment.status,
            "paid_at": payment.paid_at
        }
    }

@router.post("/{payment_id}/complete")
async def complete_payment(
    payment_id: UUID,
    transaction_id: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 완료 처리 (결제 시스템 콜백)"""
    
    # 결제 조회
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="결제를 찾을 수 없습니다."
        )
    
    # 이미 완료된 결제인지 확인
    if payment.status == "completed":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 완료된 결제입니다."
        )
    
    # 결제 완료 처리
    payment.status = "completed"
    payment.paid_at = datetime.utcnow()
    
    # 트랜잭션 ID 저장 (payment_url에 추가)
    if transaction_id:
        payment.payment_url = f"{payment.payment_url}?txn_id={transaction_id}"
    
    db.commit()
    db.refresh(payment)
    
    return {
        "success": True,
        "message": "결제가 완료되었습니다.",
        "data": {
            "payment_id": payment_id,
            "status": payment.status,
            "paid_at": payment.paid_at
        }
    }

@router.post("/{payment_id}/cancel")
async def cancel_payment(
    payment_id: UUID,
    reason: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 취소"""
    
    # 결제 조회
    payment = db.query(Payment).filter(Payment.id == payment_id).first()
    
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="결제를 찾을 수 없습니다."
        )
    
    # 상담 정보 조회
    consultation = db.query(Consultation).filter(Consultation.id == payment.consultation_id).first()
    
    # 권한 확인 (고객만 취소 가능)
    if consultation.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인의 결제만 취소할 수 있습니다."
        )
    
    # 상태 확인
    if payment.status in ["completed", "cancelled"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 완료되거나 취소된 결제입니다."
        )
    
    # 결제 취소
    payment.status = "cancelled"
    db.commit()
    db.refresh(payment)
    
    return {
        "success": True,
        "message": "결제가 취소되었습니다.",
        "data": {
            "payment_id": payment_id,
            "status": payment.status,
            "cancelled_at": datetime.utcnow()
        }
    }

@router.get("/stats/summary")
async def get_payment_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """결제 통계 조회"""
    
    if current_user.user_type == "customer":
        # 고객 통계
        total_payments = db.query(Payment).join(Consultation).filter(
            Consultation.user_id == current_user.id
        ).count()
        
        completed_payments = db.query(Payment).join(Consultation).filter(
            Consultation.user_id == current_user.id,
            Payment.status == "completed"
        ).count()
        
        total_spent = db.query(func.sum(Payment.amount)).join(Consultation).filter(
            Consultation.user_id == current_user.id,
            Payment.status == "completed"
        ).scalar() or 0
        
        return {
            "success": True,
            "data": {
                "total_payments": total_payments,
                "completed_payments": completed_payments,
                "total_spent": total_spent
            }
        }
        
    elif current_user.user_type == "shaman":
        # 무당 통계
        total_payments = db.query(Payment).join(Consultation).filter(
            Consultation.teacher_id == current_user.id
        ).count()
        
        completed_payments = db.query(Payment).join(Consultation).filter(
            Consultation.teacher_id == current_user.id,
            Payment.status == "completed"
        ).count()
        
        total_earned = db.query(func.sum(Payment.amount)).join(Consultation).filter(
            Consultation.teacher_id == current_user.id,
            Payment.status == "completed"
        ).scalar() or 0
        
        return {
            "success": True,
            "data": {
                "total_payments": total_payments,
                "completed_payments": completed_payments,
                "total_earned": total_earned
            }
        }
    
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
