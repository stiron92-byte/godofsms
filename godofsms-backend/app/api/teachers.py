from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from app.database import get_db
from app.models import User, ShamanProfile, Review, Consultation, FavoriteTeacher
from app.schemas import UserResponse, ShamanProfileResponse
from app.dependencies import get_current_user
from typing import Optional, List
from uuid import UUID
import math

router = APIRouter(prefix="/teachers", tags=["점술사 관리"])

@router.get("/public")
async def get_public_teachers(
    limit: int = Query(10, ge=1, le=50, description="조회할 점술사 수"),
    sort: str = Query("rating", description="정렬 기준 (rating, review_count, created_at)"),
    db: Session = Depends(get_db)
):
    """공개 점술사 목록 조회 (홈 화면용)"""
    
    # 기본 쿼리: 무당만 조회하고 인증된 사용자만
    query = db.query(User).join(ShamanProfile).filter(
        User.user_type == "shaman",
        User.is_verified == True,
        User.verification_status == "approved"
    )
    
    # 정렬
    if sort == "rating":
        query = query.order_by(ShamanProfile.rating.desc(), ShamanProfile.review_count.desc())
    elif sort == "review_count":
        query = query.order_by(ShamanProfile.review_count.desc(), ShamanProfile.rating.desc())
    elif sort == "created_at":
        query = query.order_by(User.created_at.desc())
    else:
        query = query.order_by(ShamanProfile.rating.desc(), ShamanProfile.review_count.desc())
    
    # 제한된 수만 조회
    teachers = query.limit(limit).all()
    
    # 응답 데이터 구성
    teachers_data = []
    for teacher in teachers:
        shaman_profile = teacher.shaman_profile
        
        # 평점 계산 (실제 리뷰 기반)
        avg_rating_query = db.query(func.avg(Review.rating)).filter(
            Review.teacher_id == teacher.id
        ).scalar()
        avg_rating = float(avg_rating_query) if avg_rating_query else 0.0
        
        # 리뷰 개수
        review_count = db.query(Review).filter(Review.teacher_id == teacher.id).count()
        
        teachers_data.append({
            "id": teacher.id,
            "name": teacher.name,
            "profile_image": teacher.profile_image_url,
            "specialties": shaman_profile.specialties,
            "rating": round(avg_rating, 1),
            "review_count": review_count,
            "price_per_minute": shaman_profile.price_per_minute,
            "is_online": shaman_profile.is_online,
            "description": shaman_profile.description,
            "experience": shaman_profile.experience
        })
    
    return {
        "success": True,
        "data": {
            "teachers": teachers_data
        }
    }

@router.get("")
async def get_teachers(
    page: int = Query(1, ge=1, description="페이지 번호"),
    limit: int = Query(20, ge=1, le=100, description="페이지당 항목 수"),
    category: Optional[str] = Query(None, description="전문 분야 필터 (타로, 사주, 궁합 등)"),
    sort: str = Query("rating", description="정렬 기준 (rating, review_count, price, created_at)"),
    search: Optional[str] = Query(None, description="검색어 (이름, 설명)"),
    min_rating: Optional[float] = Query(None, ge=0, le=5, description="최소 평점"),
    max_price: Optional[int] = Query(None, ge=0, description="최대 분당 가격"),
    is_online: Optional[bool] = Query(None, description="온라인 상태 필터"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """점술사 목록 조회 (필터링, 정렬, 검색 지원)"""
    
    # 기본 쿼리: 무당만 조회하고 인증된 사용자만
    query = db.query(User).join(ShamanProfile).filter(
        User.user_type == "shaman",
        User.is_verified == True,
        User.verification_status == "approved"
    )
    
    # 전문 분야 필터
    if category:
        query = query.filter(ShamanProfile.specialties.contains([category]))
    
    # 검색어 필터 (이름, 설명에서 검색)
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                User.name.ilike(search_term),
                ShamanProfile.description.ilike(search_term)
            )
        )
    
    # 최소 평점 필터
    if min_rating is not None:
        query = query.filter(ShamanProfile.rating >= min_rating)
    
    # 최대 가격 필터
    if max_price is not None:
        query = query.filter(ShamanProfile.price_per_minute <= max_price)
    
    # 온라인 상태 필터
    if is_online is not None:
        query = query.filter(ShamanProfile.is_online == is_online)
    
    # 정렬
    if sort == "rating":
        query = query.order_by(ShamanProfile.rating.desc(), ShamanProfile.review_count.desc())
    elif sort == "review_count":
        query = query.order_by(ShamanProfile.review_count.desc(), ShamanProfile.rating.desc())
    elif sort == "price":
        query = query.order_by(ShamanProfile.price_per_minute.asc())
    elif sort == "created_at":
        query = query.order_by(User.created_at.desc())
    else:
        query = query.order_by(ShamanProfile.rating.desc(), ShamanProfile.review_count.desc())
    
    # 전체 개수 조회
    total_count = query.count()
    
    # 페이지네이션
    offset = (page - 1) * limit
    teachers = query.offset(offset).limit(limit).all()
    
    # 응답 데이터 구성
    teachers_data = []
    for teacher in teachers:
        shaman_profile = teacher.shaman_profile
        
        # 평점 계산 (실제 리뷰 기반)
        avg_rating_query = db.query(func.avg(Review.rating)).filter(
            Review.teacher_id == teacher.id
        ).scalar()
        avg_rating = float(avg_rating_query) if avg_rating_query else 0.0
        
        # 리뷰 개수
        review_count = db.query(Review).filter(Review.teacher_id == teacher.id).count()
        
        teachers_data.append({
            "id": teacher.id,
            "name": teacher.name,
            "profile_image": teacher.profile_image_url,
            "specialties": shaman_profile.specialties,
            "rating": round(avg_rating, 1),
            "review_count": review_count,
            "price_per_minute": shaman_profile.price_per_minute,
            "is_online": shaman_profile.is_online,
            "description": shaman_profile.description,
            "experience": shaman_profile.experience
        })
    
    # 페이지네이션 정보
    total_pages = math.ceil(total_count / limit)
    
    return {
        "success": True,
        "data": {
            "teachers": teachers_data,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total_count,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }

@router.get("/{teacher_id}")
async def get_teacher_detail(
    teacher_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """점술사 상세 정보 조회"""
    
    # 점술사 조회
    teacher = db.query(User).join(ShamanProfile).filter(
        User.id == teacher_id,
        User.user_type == "shaman",
        User.is_verified == True
    ).first()
    
    if not teacher:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="점술사를 찾을 수 없습니다."
        )
    
    shaman_profile = teacher.shaman_profile
    
    # 평점 및 리뷰 통계 계산
    reviews_query = db.query(Review).filter(Review.teacher_id == teacher_id)
    reviews = reviews_query.all()
    
    avg_rating = 0.0
    review_count = len(reviews)
    if review_count > 0:
        avg_rating = sum(review.rating for review in reviews) / review_count
    
    # 최근 리뷰 5개
    recent_reviews = reviews_query.order_by(Review.created_at.desc()).limit(5).all()
    
    # 예약 가능한 시간 조회 (오늘부터 7일간)
    from datetime import date, timedelta
    from app.models import Schedule, TimeSlot
    
    available_times = []
    for i in range(7):
        target_date = date.today() + timedelta(days=i)
        
        schedule = db.query(Schedule).filter(
            Schedule.shaman_id == teacher_id,
            Schedule.date == target_date
        ).first()
        
        if schedule:
            time_slots = db.query(TimeSlot).filter(
                TimeSlot.schedule_id == schedule.id,
                TimeSlot.is_available == True,
                TimeSlot.current_bookings < TimeSlot.max_bookings
            ).all()
            
            if time_slots:
                available_times.append({
                    "date": target_date,
                    "time_slots": [
                        {
                            "start_time": slot.start_time,
                            "end_time": slot.end_time
                        } for slot in time_slots
                    ]
                })
    
    # 리뷰 데이터 구성
    reviews_data = []
    for review in recent_reviews:
        reviewer = db.query(User).filter(User.id == review.user_id).first()
        reviews_data.append({
            "id": review.id,
            "user_name": reviewer.name if reviewer else "익명",
            "rating": review.rating,
            "comment": review.comment,
            "created_at": review.created_at
        })
    
    return {
        "success": True,
        "data": {
            "id": teacher.id,
            "name": teacher.name,
            "profile_image": teacher.profile_image_url,
            "specialties": shaman_profile.specialties,
            "rating": round(avg_rating, 1),
            "review_count": review_count,
            "price_per_minute": shaman_profile.price_per_minute,
            "is_online": shaman_profile.is_online,
            "description": shaman_profile.description,
            "experience": shaman_profile.experience,
            "certification_url": shaman_profile.certification_url,
            "available_times": available_times,
            "reviews": reviews_data
        }
    }

@router.get("/{teacher_id}/reviews")
async def get_teacher_reviews(
    teacher_id: UUID,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """점술사 리뷰 목록 조회"""
    
    # 점술사 존재 확인
    teacher = db.query(User).filter(
        User.id == teacher_id,
        User.user_type == "shaman"
    ).first()
    
    if not teacher:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="점술사를 찾을 수 없습니다."
        )
    
    # 리뷰 조회
    query = db.query(Review).filter(Review.teacher_id == teacher_id)
    total_count = query.count()
    
    # 페이지네이션
    offset = (page - 1) * limit
    reviews = query.order_by(Review.created_at.desc()).offset(offset).limit(limit).all()
    
    # 리뷰 데이터 구성
    reviews_data = []
    for review in reviews:
        reviewer = db.query(User).filter(User.id == review.user_id).first()
        reviews_data.append({
            "id": review.id,
            "user_name": reviewer.name if reviewer else "익명",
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

@router.get("/categories/specialties")
async def get_specialty_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """사용 가능한 전문 분야 목록 조회"""
    
    # 모든 무당의 전문 분야를 조회하여 중복 제거
    specialties_query = db.query(ShamanProfile.specialties).filter(
        ShamanProfile.specialties.isnot(None)
    ).all()
    
    # 중복 제거된 전문 분야 목록 생성
    all_specialties = set()
    for specialties in specialties_query:
        if specialties[0]:  # specialties는 JSON 배열
            all_specialties.update(specialties[0])
    
    # 기본 전문 분야 목록 (실제 데이터가 없을 경우)
    default_specialties = [
        "타로", "사주", "궁합", "이름풀이", "꿈해몽", 
        "손금", "관상", "풍수", "택일", "부적"
    ]
    
    # 실제 데이터가 있으면 그것을 사용, 없으면 기본값 사용
    specialties_list = list(all_specialties) if all_specialties else default_specialties
    
    return {
        "success": True,
        "data": {
            "specialties": sorted(specialties_list)
        }
    }

@router.post("/{teacher_id}/favorite")
async def toggle_favorite_teacher(
    teacher_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """점술사 즐겨찾기 토글 (고객만 가능)"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 즐겨찾기 기능을 사용할 수 있습니다."
        )
    
    # 점술사 존재 확인
    teacher = db.query(User).filter(
        User.id == teacher_id,
        User.user_type == "shaman"
    ).first()
    
    if not teacher:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="점술사를 찾을 수 없습니다."
        )
    
    # 즐겨찾기 토글
    existing = db.query(FavoriteTeacher).filter(
        FavoriteTeacher.user_id == current_user.id,
        FavoriteTeacher.teacher_id == teacher_id
    ).first()

    if existing:
        db.delete(existing)
        db.commit()
        return {
            "success": True,
            "message": "즐겨찾기가 해제되었습니다.",
            "data": {"teacher_id": teacher_id}
        }

    fav = FavoriteTeacher(user_id=current_user.id, teacher_id=teacher_id)
    db.add(fav)
    db.commit()
    return {
        "success": True,
        "message": "즐겨찾기가 추가되었습니다.",
        "data": {"teacher_id": teacher_id}
    }

@router.get("/favorites/my")
async def get_my_favorite_teachers(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """내 즐겨찾기 점술사 목록 조회 (고객만 가능)"""
    
    if current_user.user_type != "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="고객만 즐겨찾기 기능을 사용할 수 있습니다."
        )
    
    q = db.query(FavoriteTeacher, User, ShamanProfile).join(
        User, FavoriteTeacher.teacher_id == User.id
    ).outerjoin(
        ShamanProfile, ShamanProfile.user_id == User.id
    ).filter(
        FavoriteTeacher.user_id == current_user.id
    )

    total = q.count()
    offset = (page - 1) * limit
    rows = q.offset(offset).limit(limit).all()

    teachers = []
    for fav, teacher, shaman_profile in rows:
        # 평점 및 리뷰 수 계산
        avg_rating_query = db.query(func.avg(Review.rating)).filter(Review.teacher_id == teacher.id).scalar()
        avg_rating = float(avg_rating_query) if avg_rating_query else 0.0
        review_count = db.query(Review).filter(Review.teacher_id == teacher.id).count()

        teachers.append({
            "id": teacher.id,
            "name": teacher.name,
            "profile_image": teacher.profile_image_url,
            "specialties": shaman_profile.specialties if shaman_profile else [],
            "price_per_minute": shaman_profile.price_per_minute if shaman_profile else None,
            "rating": round(avg_rating, 1),
            "review_count": review_count,
        })

    total_pages = (total + limit - 1) // limit

    return {
        "success": True,
        "data": {
            "teachers": teachers,
            "pagination": {
                "current_page": page,
                "total_pages": total_pages,
                "total_items": total,
                "has_next": page < total_pages,
                "has_prev": page > 1
            }
        }
    }
