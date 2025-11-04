from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc, and_
from app.database import get_db
from app.models import User, Payment, Consultation, Review
from app.dependencies import get_current_user
from typing import Optional, List
from uuid import UUID
from datetime import datetime, date, timedelta
import math

router = APIRouter(prefix="/settlements", tags=["정산 관리"])

@router.get("")
async def get_settlements(
    page: int = Query(1, ge=1, description="페이지 번호"),
    limit: int = Query(20, ge=1, le=100, description="페이지당 항목 수"),
    status_filter: Optional[str] = Query(None, description="정산 상태 필터 (pending, completed)"),
    period: Optional[str] = Query(None, description="정산 기간 필터 (YYYY-MM 형식)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """정산 내역 조회 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 정산 내역을 조회할 수 있습니다."
        )
    
    # 기본 쿼리: 해당 무당의 완료된 결제들
    query = db.query(Payment).join(Consultation).filter(
        Consultation.teacher_id == current_user.id,
        Payment.status == "completed"
    )
    
    # 기간 필터
    if period:
        try:
            year, month = period.split('-')
            start_date = date(int(year), int(month), 1)
            if int(month) == 12:
                end_date = date(int(year) + 1, 1, 1)
            else:
                end_date = date(int(year), int(month) + 1, 1)
            
            query = query.filter(
                and_(
                    Payment.paid_at >= start_date,
                    Payment.paid_at < end_date
                )
            )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="기간 형식이 올바르지 않습니다. (YYYY-MM 형식 사용)"
            )
    
    # 전체 개수 조회
    total_count = query.count()
    
    # 페이지네이션
    offset = (page - 1) * limit
    payments = query.order_by(desc(Payment.paid_at)).offset(offset).limit(limit).all()
    
    # 정산 데이터 구성
    settlements_data = []
    for payment in payments:
        consultation = db.query(Consultation).filter(Consultation.id == payment.consultation_id).first()
        
        # 수수료 계산 (10% 가정)
        commission_rate = 0.1
        commission = int(payment.amount * commission_rate)
        net_amount = payment.amount - commission
        
        settlements_data.append({
            "id": payment.id,
            "consultation_id": payment.consultation_id,
            "amount": payment.amount,
            "commission": commission,
            "net_amount": net_amount,
            "commission_rate": commission_rate,
            "paid_at": payment.paid_at,
            "status": "completed"  # 완료된 결제만 정산 대상
        })
    
    # 페이지네이션 정보
    total_pages = math.ceil(total_count / limit)
    
    return {
        "success": True,
        "data": {
            "settlements": settlements_data,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_count,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }

@router.get("/summary")
async def get_settlement_summary(
    period: Optional[str] = Query(None, description="정산 기간 필터 (YYYY-MM 형식)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """정산 요약 정보 조회 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 정산 요약을 조회할 수 있습니다."
        )
    
    # 기본 쿼리
    query = db.query(Payment).join(Consultation).filter(
        Consultation.teacher_id == current_user.id,
        Payment.status == "completed"
    )
    
    # 기간 필터
    if period:
        try:
            year, month = period.split('-')
            start_date = date(int(year), int(month), 1)
            if int(month) == 12:
                end_date = date(int(year) + 1, 1, 1)
            else:
                end_date = date(int(year), int(month) + 1, 1)
            
            query = query.filter(
                and_(
                    Payment.paid_at >= start_date,
                    Payment.paid_at < end_date
                )
            )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="기간 형식이 올바르지 않습니다. (YYYY-MM 형식 사용)"
            )
    
    # 통계 계산
    payments = query.all()
    
    total_earnings = sum(payment.amount for payment in payments)
    commission_rate = 0.1
    total_commission = int(total_earnings * commission_rate)
    net_amount = total_earnings - total_commission
    
    # 상담 건수
    consultation_count = len(payments)
    
    # 평균 상담 금액
    avg_consultation_amount = total_earnings / consultation_count if consultation_count > 0 else 0
    
    return {
        "success": True,
        "data": {
            "period": period or "전체",
            "total_earnings": total_earnings,
            "commission_rate": commission_rate,
            "total_commission": total_commission,
            "net_amount": net_amount,
            "consultation_count": consultation_count,
            "avg_consultation_amount": round(avg_consultation_amount)
        }
    }

@router.get("/monthly")
async def get_monthly_settlements(
    year: int = Query(..., description="연도"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """월별 정산 내역 조회 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 월별 정산을 조회할 수 있습니다."
        )
    
    monthly_data = []
    commission_rate = 0.1
    
    for month in range(1, 13):
        # 해당 월의 시작일과 종료일
        start_date = date(year, month, 1)
        if month == 12:
            end_date = date(year + 1, 1, 1)
        else:
            end_date = date(year, month + 1, 1)
        
        # 해당 월의 완료된 결제들 조회
        payments = db.query(Payment).join(Consultation).filter(
            Consultation.teacher_id == current_user.id,
            Payment.status == "completed",
            and_(
                Payment.paid_at >= start_date,
                Payment.paid_at < end_date
            )
        ).all()
        
        # 월별 통계 계산
        total_earnings = sum(payment.amount for payment in payments)
        total_commission = int(total_earnings * commission_rate)
        net_amount = total_earnings - total_commission
        consultation_count = len(payments)
        
        monthly_data.append({
            "month": month,
            "month_name": f"{year}년 {month}월",
            "total_earnings": total_earnings,
            "commission": total_commission,
            "net_amount": net_amount,
            "consultation_count": consultation_count
        })
    
    return {
        "success": True,
        "data": {
            "year": year,
            "monthly_settlements": monthly_data
        }
    }

@router.get("/recent")
async def get_recent_settlements(
    days: int = Query(30, ge=1, le=365, description="최근 일수"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """최근 정산 내역 조회 (무당만 가능)"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 최근 정산을 조회할 수 있습니다."
        )
    
    # 최근 N일간의 완료된 결제들 조회
    cutoff_date = datetime.utcnow() - timedelta(days=days)
    
    payments = db.query(Payment).join(Consultation).filter(
        Consultation.teacher_id == current_user.id,
        Payment.status == "completed",
        Payment.paid_at >= cutoff_date
    ).order_by(desc(Payment.paid_at)).all()
    
    # 정산 데이터 구성
    settlements_data = []
    commission_rate = 0.1
    
    for payment in payments:
        consultation = db.query(Consultation).filter(Consultation.id == payment.consultation_id).first()
        
        commission = int(payment.amount * commission_rate)
        net_amount = payment.amount - commission
        
        settlements_data.append({
            "id": payment.id,
            "consultation_id": payment.consultation_id,
            "amount": payment.amount,
            "commission": commission,
            "net_amount": net_amount,
            "paid_at": payment.paid_at,
            "days_ago": (datetime.utcnow() - payment.paid_at).days
        })
    
    # 총계 계산
    total_earnings = sum(payment.amount for payment in payments)
    total_commission = int(total_earnings * commission_rate)
    total_net_amount = total_earnings - total_commission
    
    return {
        "success": True,
        "data": {
            "period_days": days,
            "total_earnings": total_earnings,
            "total_commission": total_commission,
            "total_net_amount": total_net_amount,
            "settlement_count": len(settlements_data),
            "settlements": settlements_data
        }
    }

@router.get("/commission-rates")
async def get_commission_rates(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """수수료율 정보 조회"""
    
    if current_user.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="무당만 수수료율을 조회할 수 있습니다."
        )
    
    # 현재 수수료율 (실제로는 설정 테이블에서 가져와야 함)
    commission_rate = 0.1  # 10%
    
    return {
        "success": True,
        "data": {
            "commission_rate": commission_rate,
            "commission_percentage": f"{commission_rate * 100}%",
            "description": "플랫폼 수수료는 총 결제 금액의 10%입니다.",
            "effective_date": "2024-01-01"
        }
    }
