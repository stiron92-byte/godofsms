from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from app.database import get_db
from app.models import User, Review, Consultation, Booking
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from app.schemas import ReviewCreate, ReviewResponse
from app.dependencies import get_current_user
from typing import Optional, List
from uuid import UUID
import math

router = APIRouter(prefix="/reviews", tags=["리뷰 관리"])

@router.get("/public")
async def get_public_reviews(
    limit: int = Query(10, ge=1, le=50, description="조회할 후기 수"),
    db: Session = Depends(get_db)
):
    """공개 후기 목록 조회 (홈 화면용, 로그인 불필요)"""
    try:
        print(f"후기 조회 시작 - limit: {limit}")
        
        # 최신 후기 조회
        reviews = db.query(Review).filter(
            Review.is_public == True
        ).order_by(Review.created_at.desc()).limit(limit).all()
        
        print(f"조회된 후기 수: {len(reviews)}")
        
        reviews_data = []
        for review in reviews:
            # 고객 정보
            customer = db.query(User).filter(User.id == review.user_id).first()
            # 선생님 정보
            teacher = db.query(User).filter(User.id == review.teacher_id).first()
            
            print(f"후기 ID: {review.id}, 고객: {customer.name if customer else 'None'}, 선생님: {teacher.name if teacher else 'None'}")
            
            reviews_data.append({
                "id": str(review.id),
                "rating": review.rating,
                "comment": review.comment,
                "user_name": customer.name if customer else "익명",
                "teacher_name": teacher.name if teacher else "알 수 없음",
                "teacher_image": teacher.profile_image_url if teacher else None,
                "created_at": review.created_at.isoformat()
            })
        
        print(f"반환할 후기 데이터 수: {len(reviews_data)}")
        
        return {
            "success": True,
            "data": {
                "reviews": reviews_data
            }
        }
    except Exception as e:
        print(f"후기 조회 오류: {str(e)}")
        return {
            "success": True,
            "data": {
                "reviews": []
            }
        }

@router.post("", response_model=ReviewResponse)
@router.post("/", response_model=ReviewResponse)
async def create_review(
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """리뷰 작성 (고객만 가능)"""
    print("[reviews.create] 요청 도착:", {
        "user_id": str(current_user.id),
        "consultation_id": str(review_data.consultation_id),
        "rating": review_data.rating,
        "comment_len": len(review_data.comment or "")
    })
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 리뷰를 작성할 수 있습니다."
        )
    
    # 상담 조회 및 검증
    consultation = db.query(Consultation).filter(Consultation.id == review_data.consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인 (해당 고객의 상담인지)
    if consultation.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인의 상담에만 리뷰를 작성할 수 있습니다."
        )
    
    # 상담 완료 여부 확인: 상태가 completed가 아니어도 예약 종료 시각이 지났다면 허용
    if consultation.status != "completed":
        # 1) Booking 종료시각 기반(naive, 서버 로컬 기준) - 로컬 UX와 일치
        end_dt = None
        seoul_tz = ZoneInfo("Asia/Seoul")
        try:
            booking = (
                db.query(Booking)
                .filter(Booking.id == consultation.booking_id)
                .first()
            )
            if booking and booking.date and booking.end_time:
                # 예약/상담은 KST 기준으로 운영 → 서울 타임존으로 인식
                end_dt = datetime.combine(booking.date, booking.end_time).replace(tzinfo=seoul_tz)
        except Exception:
            end_dt = None
        # 2) Fallback: Consultation.scheduled_at + duration (aware일 수 있음)
        if end_dt is None and consultation.scheduled_at and consultation.duration is not None:
            end_dt = (consultation.scheduled_at + timedelta(minutes=int(consultation.duration)))
            if end_dt.tzinfo is None:
                end_dt = end_dt.replace(tzinfo=seoul_tz)

        # 비교 기준 now 계산
        now_dt = datetime.now(seoul_tz)

        print("[reviews.create] 상태 검사:", {
            "consultation_status": consultation.status,
            "scheduled_at": str(consultation.scheduled_at),
            "duration": consultation.duration,
            "booking_id": str(consultation.booking_id) if getattr(consultation, "booking_id", None) else None,
            "computed_end_dt": str(end_dt),
            "now_dt": str(now_dt)
        })
        if end_dt is None or end_dt > now_dt:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="완료된 상담에만 리뷰를 작성할 수 있습니다. (end_dt 계산 실패 또는 아직 종료 전)"
            )
    
    # 이미 리뷰가 작성되었는지 확인
    existing_review = db.query(Review).filter(
        Review.consultation_id == review_data.consultation_id,
        Review.user_id == current_user.id
    ).first()
    
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="이미 리뷰를 작성한 상담입니다."
        )
    
    # 리뷰 생성
    review = Review(
        consultation_id=review_data.consultation_id,
        user_id=current_user.id,
        teacher_id=consultation.teacher_id,
        rating=review_data.rating,
        comment=review_data.comment
    )
    
    db.add(review)
    # 상태 미완료였고 시간이 지났다면 완료로 전환
    if consultation.status != "completed":
        consultation.status = "completed"
        consultation.completed_at = datetime.now(consultation.scheduled_at.tzinfo) if consultation.scheduled_at else datetime.utcnow()
    db.commit()
    db.refresh(review)
    
    # 무당의 평점 업데이트
    update_teacher_rating(db, consultation.teacher_id)
    
    print("[reviews.create] 리뷰 생성 완료:", {
        "review_id": str(review.id),
        "teacher_id": str(review.teacher_id),
        "rating": review.rating
    })
    return review

@router.get("/my")
async def get_my_reviews(
    page: int = Query(1, ge=1, description="페이지 번호"),
    limit: int = Query(20, ge=1, le=100, description="페이지당 항목 수"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """내가 작성한 리뷰 목록 조회"""
    
    # 리뷰 조회
    query = db.query(Review).filter(Review.user_id == current_user.id)
    total_count = query.count()
    
    # 페이지네이션
    offset = (page - 1) * limit
    reviews = query.order_by(desc(Review.created_at)).offset(offset).limit(limit).all()
    
    # 응답 데이터 구성
    reviews_data = []
    for review in reviews:
        # 무당 정보 조회
        teacher = db.query(User).filter(User.id == review.teacher_id).first()
        
        reviews_data.append({
            "id": review.id,
            "teacher_id": review.teacher_id,
            "teacher_name": teacher.name if teacher else "알 수 없음",
            "teacher_image": teacher.profile_image_url if teacher else None,
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        })
    
    # 페이지네이션 정보
    total_pages = math.ceil(total_count / limit)
    
    return {
        "success": True,
        "data": {
            "reviews": reviews_data,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_count,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }

@router.get("/teacher/{teacher_id}")
async def get_teacher_reviews(
    teacher_id: UUID,
    page: int = Query(1, ge=1, description="페이지 번호"),
    limit: int = Query(20, ge=1, le=100, description="페이지당 항목 수"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """특정 무당의 리뷰 목록 조회"""
    
    # 무당 존재 확인
    teacher = db.query(User).filter(
        User.id == teacher_id,
        User.user_type == "shaman"
    ).first()
    
    if not teacher:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="무당을 찾을 수 없습니다."
        )
    
    # 리뷰 조회
    query = db.query(Review).filter(Review.teacher_id == teacher_id)
    total_count = query.count()
    
    # 페이지네이션
    offset = (page - 1) * limit
    reviews = query.order_by(desc(Review.created_at)).offset(offset).limit(limit).all()
    
    # 응답 데이터 구성
    reviews_data = []
    for review in reviews:
        # 리뷰 작성자 정보 조회
        reviewer = db.query(User).filter(User.id == review.user_id).first()
        
        reviews_data.append({
            "id": review.id,
            "user_name": reviewer.name if reviewer else "익명",
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        })
    
    # 평점 통계 계산
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.teacher_id == teacher_id).scalar() or 0
    rating_counts = db.query(Review.rating, func.count(Review.id)).filter(
        Review.teacher_id == teacher_id
    ).group_by(Review.rating).all()
    
    rating_distribution = {str(i): 0 for i in range(1, 6)}
    for rating, count in rating_counts:
        rating_distribution[str(rating)] = count
    
    # 페이지네이션 정보
    total_pages = math.ceil(total_count / limit)
    
    return {
        "success": True,
        "data": {
            "teacher_id": teacher_id,
            "teacher_name": teacher.name,
            "avg_rating": round(avg_rating, 1),
            "total_reviews": total_count,
            "rating_distribution": rating_distribution,
            "reviews": reviews_data,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_count,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }

@router.put("/{review_id}")
async def update_review(
    review_id: UUID,
    rating: Optional[int] = None,
    comment: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """리뷰 수정 (작성자만 가능)"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 리뷰를 수정할 수 있습니다."
        )
    
    # 리뷰 조회
    review = db.query(Review).filter(Review.id == review_id).first()
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="리뷰를 찾을 수 없습니다."
        )
    
    # 권한 확인 (작성자만 수정 가능)
    if review.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인이 작성한 리뷰만 수정할 수 있습니다."
        )
    
    # 수정할 필드들 적용
    if rating is not None:
        if not (1 <= rating <= 5):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="평점은 1-5 사이의 값이어야 합니다."
            )
        review.rating = rating
    
    if comment is not None:
        review.comment = comment
    
    db.commit()
    db.refresh(review)
    
    # 무당의 평점 업데이트
    update_teacher_rating(db, review.teacher_id)
    
    return {
        "success": True,
        "message": "리뷰가 수정되었습니다.",
        "data": review
    }

@router.delete("/{review_id}")
async def delete_review(
    review_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """리뷰 삭제 (작성자만 가능)"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 리뷰를 삭제할 수 있습니다."
        )
    
    # 리뷰 조회
    review = db.query(Review).filter(Review.id == review_id).first()
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="리뷰를 찾을 수 없습니다."
        )
    
    # 권한 확인 (작성자만 삭제 가능)
    if review.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="본인이 작성한 리뷰만 삭제할 수 있습니다."
        )
    
    teacher_id = review.teacher_id
    
    # 리뷰 삭제
    db.delete(review)
    db.commit()
    
    # 무당의 평점 업데이트
    update_teacher_rating(db, teacher_id)
    
    return {
        "success": True,
        "message": "리뷰가 삭제되었습니다."
    }

@router.get("/stats/my")
async def get_my_review_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """내 리뷰 통계 조회"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 리뷰 통계를 조회할 수 있습니다."
        )
    
    # 총 리뷰 수
    total_reviews = db.query(Review).filter(Review.user_id == current_user.id).count()
    
    # 평균 평점
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.user_id == current_user.id).scalar() or 0
    
    # 평점별 분포
    rating_counts = db.query(Review.rating, func.count(Review.id)).filter(
        Review.user_id == current_user.id
    ).group_by(Review.rating).all()
    
    rating_distribution = {str(i): 0 for i in range(1, 6)}
    for rating, count in rating_counts:
        rating_distribution[str(rating)] = count
    
    return {
        "success": True,
        "data": {
            "total_reviews": total_reviews,
            "avg_rating": round(avg_rating, 1),
            "rating_distribution": rating_distribution
        }
    }

def update_teacher_rating(db: Session, teacher_id: UUID):
    """무당의 평점 업데이트 (내부 함수)"""
    from app.models import ShamanProfile
    
    # 해당 무당의 모든 리뷰 평점 계산
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.teacher_id == teacher_id).scalar() or 0
    review_count = db.query(Review).filter(Review.teacher_id == teacher_id).count()
    
    # 무당 프로필 업데이트
    shaman_profile = db.query(ShamanProfile).filter(ShamanProfile.user_id == teacher_id).first()
    if shaman_profile:
        shaman_profile.rating = round(avg_rating, 1)
        shaman_profile.review_count = review_count
        db.commit()
