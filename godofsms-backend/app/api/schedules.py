from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Schedule, TimeSlot, Booking, Consultation, Review
from app.schemas import (
    ScheduleCreate, ScheduleResponse, TimeSlotCreate, TimeSlotResponse,
    BookingCreate, BookingResponse, BookingStatusUpdate
)
from app.dependencies import get_current_shaman, get_current_customer, get_current_user
from datetime import date, time, datetime
from uuid import UUID

router = APIRouter(prefix="/schedules", tags=["스케줄 관리"])

@router.post("", response_model=ScheduleResponse)
async def create_schedule(
    schedule_data: ScheduleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_shaman)
):
    """무당 스케줄 등록"""
    # 같은 날짜에 이미 스케줄이 있는지 확인
    existing_schedule = db.query(Schedule).filter(
        Schedule.shaman_id == current_user.id,
        Schedule.date == schedule_data.date
    ).first()
    
    if existing_schedule:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="해당 날짜에 이미 스케줄이 등록되어 있습니다."
        )
    
    # 스케줄 생성
    schedule = Schedule(
        shaman_id=current_user.id,
        date=schedule_data.date
    )
    db.add(schedule)
    db.commit()
    db.refresh(schedule)
    
    # 시간 슬롯들 생성
    time_slots = []
    for slot_data in schedule_data.time_slots:
        time_slot = TimeSlot(
            schedule_id=schedule.id,
            start_time=slot_data.start_time,
            end_time=slot_data.end_time,
            is_available=slot_data.is_available,
            max_bookings=slot_data.max_bookings
        )
        db.add(time_slot)
        time_slots.append(time_slot)
    
    db.commit()
    
    # 응답 데이터 구성
    schedule_response = ScheduleResponse(
        id=schedule.id,
        shaman_id=schedule.shaman_id,
        date=schedule.date,
        time_slots=[
            TimeSlotResponse(
                id=slot.id,
                start_time=slot.start_time,
                end_time=slot.end_time,
                is_available=slot.is_available,
                max_bookings=slot.max_bookings,
                current_bookings=slot.current_bookings,
                created_at=slot.created_at
            ) for slot in time_slots
        ],
        created_at=schedule.created_at,
        updated_at=schedule.updated_at
    )
    
    return schedule_response

@router.get("", response_model=list[ScheduleResponse])
async def get_schedules(
    shaman_id: UUID = Query(None),
    target_date: date = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """스케줄 조회"""
    query = db.query(Schedule)
    
    # 무당이 자신의 스케줄을 조회하는 경우
    if current_user.user_type == "shaman":
        query = query.filter(Schedule.shaman_id == current_user.id)
    # 특정 무당의 스케줄을 조회하는 경우
    elif shaman_id:
        query = query.filter(Schedule.shaman_id == shaman_id)
    
    # 특정 날짜 필터링
    if target_date:
        query = query.filter(Schedule.date == target_date)
    
    schedules = query.all()
    
    result = []
    for schedule in schedules:
        time_slots = db.query(TimeSlot).filter(TimeSlot.schedule_id == schedule.id).all()
        
        schedule_response = ScheduleResponse(
            id=schedule.id,
            shaman_id=schedule.shaman_id,
            date=schedule.date,
            time_slots=[
                TimeSlotResponse(
                    id=slot.id,
                    start_time=slot.start_time,
                    end_time=slot.end_time,
                    is_available=slot.is_available,
                    max_bookings=slot.max_bookings,
                    current_bookings=slot.current_bookings,
                    created_at=slot.created_at
                ) for slot in time_slots
            ],
            created_at=schedule.created_at,
            updated_at=schedule.updated_at
        )
        result.append(schedule_response)
    
    return result

@router.get("/available")
async def get_available_slots(
    shaman_id: UUID = Query(...),
    target_date: date = Query(...),
    db: Session = Depends(get_db)
):
    """고객용 예약 가능 시간 조회"""
    # 해당 무당의 스케줄 찾기
    schedule = db.query(Schedule).filter(
        Schedule.shaman_id == shaman_id,
        Schedule.date == target_date
    ).first()
    
    # 이미 예약된 시간대 조회 (슬롯 기반, 슬롯없는 예약 모두 포함)
    existing_bookings = db.query(Booking).filter(
        Booking.shaman_id == shaman_id,
        Booking.date == target_date
    ).all()

    if not schedule:
        # 스케줄이 없더라도 해당 일자의 예약 차단 구간을 내려줘서 프런트가 필터링 가능하도록 함
        booked_intervals = [
            {"start_time": b.start_time, "end_time": b.end_time}
            for b in existing_bookings
        ]
        return {"available_slots": [], "booked_intervals": booked_intervals}
    
    # 예약 가능한 시간 슬롯들 조회 (기본 조건)
    available_slots = db.query(TimeSlot).filter(
        TimeSlot.schedule_id == schedule.id,
        TimeSlot.is_available == True,
        TimeSlot.current_bookings < TimeSlot.max_bookings
    ).all()

    # 현재 시간이 지난 슬롯 제거 (오늘 날짜에 한정)
    now = datetime.now()
    is_today = (target_date == now.date())

    def is_overlapped(slot_start: time, slot_end: time) -> bool:
        for b in existing_bookings:
            # 시간 겹침 여부: (slot_start < b.end) and (slot_end > b.start)
            if (slot_start < b.end_time) and (slot_end > b.start_time):
                return True
        return False

    filtered_slots = []
    for slot in available_slots:
        # 과거 시간 제거 (오늘이고, 슬롯 종료 시간이 현재 시간 이전/같음)
        if is_today and slot.end_time <= now.time():
            continue
        # 기존 예약과 겹치는 슬롯 제거
        if is_overlapped(slot.start_time, slot.end_time):
            continue
        filtered_slots.append(slot)
    
    # 무당의 가격 정보 가져오기
    shaman_profile = db.query(User).filter(User.id == shaman_id).first()
    price_per_minute = 1000  # 기본값
    if shaman_profile and shaman_profile.shaman_profile:
        price_per_minute = shaman_profile.shaman_profile.price_per_minute
    
    result = []
    for slot in filtered_slots:
        # 시간 차이 계산 (분 단위)
        start_minutes = slot.start_time.hour * 60 + slot.start_time.minute
        end_minutes = slot.end_time.hour * 60 + slot.end_time.minute
        duration_minutes = end_minutes - start_minutes
        
        result.append({
            "slot_id": slot.id,
            "start_time": slot.start_time,
            "end_time": slot.end_time,
            "price": price_per_minute * duration_minutes,
            "is_available": True
        })
    
    booked_intervals = [
        {"start_time": b.start_time, "end_time": b.end_time}
        for b in existing_bookings
    ]

    return {"available_slots": result, "booked_intervals": booked_intervals}

@router.post("/bookings", response_model=BookingResponse)
async def create_booking(
    booking_data: BookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """예약 생성
    - slot_id가 전달된 경우: 슬롯 기반 검증 및 카운트 증가
    - slot_id가 없는 경우: start_time/end_time 기준으로만 예약 생성
    """
    time_slot = None
    if booking_data.slot_id:
        time_slot = db.query(TimeSlot).filter(TimeSlot.id == booking_data.slot_id).first()
        if not time_slot:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="시간 슬롯을 찾을 수 없습니다."
            )
        # 예약 가능 여부 확인
        if not time_slot.is_available or time_slot.current_bookings >= time_slot.max_bookings:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="해당 시간은 예약이 불가능합니다."
            )
    
    # 무당 정보 확인
    shaman = db.query(User).filter(User.id == booking_data.shaman_id).first()
    if not shaman or shaman.user_type != "shaman":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="무당을 찾을 수 없습니다."
        )
    
    # 중복 예약 방지: 동일 무당/날짜에 시간 겹침이 있는지 확인 (슬롯 유무 무관)
    overlap_booking = db.query(Booking).filter(
        Booking.shaman_id == booking_data.shaman_id,
        Booking.date == booking_data.date,
        Booking.start_time < booking_data.end_time,
        Booking.end_time > booking_data.start_time
    ).first()
    if overlap_booking:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="해당 시간은 이미 예약되었습니다."
        )

    # 가격 계산 (안전한 기본값 및 음수 방지)
    start_minutes = booking_data.start_time.hour * 60 + booking_data.start_time.minute
    end_minutes = booking_data.end_time.hour * 60 + booking_data.end_time.minute
    duration_minutes = max(0, end_minutes - start_minutes)
    ppm = 1000
    if hasattr(shaman, "shaman_profile") and shaman.shaman_profile and getattr(shaman.shaman_profile, "price_per_minute", None):
        ppm = shaman.shaman_profile.price_per_minute
    computed_price = int(ppm * duration_minutes)
    # 프런트에서 안내된 금액이 전달되면 우선 사용
    total_price = int(booking_data.total_price) if getattr(booking_data, "total_price", None) else computed_price
    
    # 예약 생성
    booking = Booking(
        shaman_id=booking_data.shaman_id,
        customer_id=current_user.id,
        slot_id=booking_data.slot_id,
        date=booking_data.date,
        start_time=booking_data.start_time,
        end_time=booking_data.end_time,
        consultation_type=booking_data.consultation_type,
        question=booking_data.question,
        total_price=total_price
    )
    
    db.add(booking)
    
    # 시간 슬롯의 현재 예약 수 증가 (slot 기반 예약인 경우에만)
    if time_slot is not None:
        time_slot.current_bookings += 1
    
    db.commit()
    db.refresh(booking)

    # 예약에 대응하는 상담 레코드 생성 (리뷰 등 후속 기능을 위해 필요)
    try:
        scheduled_dt = datetime.combine(booking.date, booking.start_time)
        duration_minutes = ((booking.end_time.hour * 60 + booking.end_time.minute)
                            - (booking.start_time.hour * 60 + booking.start_time.minute))
        duration_minutes = max(0, duration_minutes)
        consultation = Consultation(
            booking_id=booking.id,
            user_id=current_user.id,
            teacher_id=booking.shaman_id,
            consultation_type=booking.consultation_type,
            scheduled_at=scheduled_dt,
            duration=duration_minutes,
            status="scheduled",
            total_price=total_price,
            question=booking.question
        )
        db.add(consultation)
        db.commit()
    except Exception:
        # 상담 생성 실패는 예약 자체를 실패시키지 않음
        db.rollback()

    return booking

@router.get("/bookings")
async def list_my_bookings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer)
):
    """현재 로그인한 고객의 예약 목록 조회 (최신순)"""
    bookings = db.query(Booking).filter(
        Booking.customer_id == current_user.id
    ).order_by(Booking.date.desc(), Booking.start_time.desc()).all()
    # 각 예약에 대해 선생님 기본 정보 포함
    results = []
    for b in bookings:
        shaman = db.query(User).filter(User.id == b.shaman_id).first()
        # 연결된 상담 및 후기 조회
        consultation = db.query(Consultation).filter(Consultation.booking_id == b.id).first()
        if consultation is None:
            # 누락된 상담 레코드가 있으면 생성하여 일관성 보장
            try:
                scheduled_dt = datetime.combine(b.date, b.start_time)
                duration_minutes = ((b.end_time.hour * 60 + b.end_time.minute)
                                    - (b.start_time.hour * 60 + b.start_time.minute))
                duration_minutes = max(0, duration_minutes)
                consultation = Consultation(
                    booking_id=b.id,
                    user_id=b.customer_id,
                    teacher_id=b.shaman_id,
                    consultation_type=b.consultation_type,
                    scheduled_at=scheduled_dt,
                    duration=duration_minutes,
                    status="scheduled",
                    total_price=getattr(b, "total_price", 0),
                    question=b.question
                )
                db.add(consultation)
                db.commit()
                db.refresh(consultation)
            except Exception:
                db.rollback()
        review_data = None
        if consultation:
            review = db.query(Review).filter(Review.consultation_id == consultation.id).first()
            if review:
                review_data = {
                    "rating": review.rating,
                    "comment": review.comment,
                    "created_at": review.created_at
                }
        results.append({
            "id": b.id,
            "shaman_id": b.shaman_id,
            "date": b.date,
            "start_time": b.start_time,
            "end_time": b.end_time,
            "consultation_type": b.consultation_type,
            "status": b.status,
            "total_price": getattr(b, "total_price", None),
            "consultation_id": consultation.id if consultation else None,
            "has_review": review_data is not None,
            "review": review_data,
            "teacher": {
                "id": shaman.id if shaman else None,
                "name": shaman.name if shaman else None,
                "profile_image": getattr(shaman, "profile_image_url", None)
            }
        })
    return {"bookings": results}

@router.put("/bookings/{booking_id}/status", response_model=BookingResponse)
async def update_booking_status(
    booking_id: UUID,
    status_data: BookingStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_shaman)
):
    """예약 상태 변경 (무당용)"""
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="예약을 찾을 수 없습니다."
        )
    
    # 무당이 자신의 예약만 변경할 수 있음
    if booking.shaman_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    booking.status = status_data.status
    db.commit()
    db.refresh(booking)
    
    return booking
