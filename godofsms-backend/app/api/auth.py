from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User
from app.schemas import CustomerCreate, LoginRequest, TokenResponse, RefreshTokenRequest
from app.security import verify_password, create_access_token, create_refresh_token, get_password_hash, get_current_user
from app.utils.security import verify_token as utils_verify_token
from datetime import datetime, timedelta

router = APIRouter(prefix="/auth", tags=["인증"])

@router.post("/register/customer", response_model=TokenResponse)
async def register_customer(
    user_data: CustomerCreate,
    db: Session = Depends(get_db)
):
    """고객 회원가입"""
    print("=== 회원가입 함수 시작 ===")
    print(f"1. 함수 진입 성공 - user_data 타입: {type(user_data)}")
    print(f"2. 회원가입 요청 데이터: name='{user_data.name}' password='{user_data.password}' email='{user_data.email}' phone_number='{user_data.phone_number}' birth_date={user_data.birth_date} gender={user_data.gender} user_type={user_data.user_type}")
    print(f"3. phone_number 타입: {type(user_data.phone_number)}, 값: {user_data.phone_number}")
    print(f"4. birth_date 타입: {type(user_data.birth_date)}, 값: {user_data.birth_date}")
    print(f"5. gender 타입: {type(user_data.gender)}, 값: {user_data.gender}")
    print(f"6. email 타입: {type(user_data.email)}, 값: {user_data.email}")
    print(f"7. name 타입: {type(user_data.name)}, 값: {user_data.name}")
    print(f"8. password 타입: {type(user_data.password)}, 값: {user_data.password}")
    print(f"9. user_type 타입: {type(user_data.user_type)}, 값: {user_data.user_type}")
    
    try:
        # 이메일 중복 확인 (이메일이 있는 경우)
        print("10. 이메일 중복 확인 시작")
        if user_data.email and user_data.email.strip():
            print(f"11. 이메일 중복 확인 - email: {user_data.email}")
            existing_user = db.query(User).filter(User.email == user_data.email).first()
            if existing_user:
                print(f"12. 이메일 중복 발견 - existing_user: {existing_user}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="이미 등록된 이메일입니다."
                )
            print("13. 이메일 중복 없음")
        
        # 전화번호 중복 확인 (전화번호가 있는 경우)
        print("15. 전화번호 중복 확인 시작")
        if user_data.phone_number and user_data.phone_number.strip():
            print(f"16. 전화번호 중복 확인 - phone_number: {user_data.phone_number}")
            existing_user = db.query(User).filter(User.phone_number == user_data.phone_number).first()
            if existing_user:
                print(f"17. 전화번호 중복 발견 - existing_user: {existing_user}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="이미 등록된 전화번호입니다. 다른 전화번호를 사용해주세요."
                )
            print("18. 전화번호 중복 없음")
        
        # 사용자 생성
        print("20. 사용자 생성 시작")
        hashed_password = get_password_hash(user_data.password)
        print(f"21. 비밀번호 해시 완료 - hashed_password 길이: {len(hashed_password)}")
        
        db_user = User(
            name=user_data.name,
            email=user_data.email,
            phone_number=user_data.phone_number,
            password_hash=hashed_password,
            birth_date=user_data.birth_date,
            birth_time=user_data.birth_time,
            gender=user_data.gender,
            user_type=user_data.user_type,
            # 신규 가입자는 기본 False, 검증 완료 후 True로 전환
            is_verified=False
        )
        print(f"22. User 객체 생성 완료 - db_user: {db_user}")
        
        # 데이터베이스에 저장
        print("23. 데이터베이스 저장 시작")
        db.add(db_user)
        print("24. db.add() 완료")
        db.commit()
        print("25. db.commit() 완료")
        db.refresh(db_user)
        print(f"26. db.refresh() 완료 - db_user.id: {db_user.id}")
        
        # 토큰 생성
        print("27. 토큰 생성 시작")
        access_token = create_access_token(data={"sub": str(db_user.id)})
        print(f"28. access_token 생성 완료 - 길이: {len(access_token)}")
        refresh_token = create_refresh_token(data={"sub": str(db_user.id)})
        print(f"29. refresh_token 생성 완료 - 길이: {len(refresh_token)}")
        
        print("30. 회원가입 성공 - 토큰 반환")
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token
        )
        
    except HTTPException as e:
        print(f"34. HTTPException 발생: {e.status_code} - {e.detail}")
        raise e
    except Exception as e:
        print(f"35. 예상치 못한 오류 발생: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="회원가입 중 오류가 발생했습니다."
        )

@router.post("/login")
async def login(
    login_data: LoginRequest,
    db: Session = Depends(get_db)
):
    """로그인"""
    # 사용자 찾기 (이메일 또는 전화번호로)
    user = None
    if login_data.email:
        user = db.query(User).filter(User.email == login_data.email).first()
    elif login_data.phone_number:
        user = db.query(User).filter(User.phone_number == login_data.phone_number).first()
    
    if not user or not verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="이메일/전화번호 또는 비밀번호가 올바르지 않습니다."
        )
    
    # 토큰 생성
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return {
        "success": True,
        "access_token": access_token,
        "refresh_token": refresh_token,
        "user": {
            "id": str(user.id),
            "name": user.name,
            "email": user.email,
            "phone_number": user.phone_number,
            "user_type": user.user_type
        }
    }

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token_endpoint(
    body: RefreshTokenRequest,
    db: Session = Depends(get_db)
):
    """리프레시 토큰으로 새로운 액세스 토큰 발급"""
    # 리프레시 토큰 검증
    payload = utils_verify_token(body.refresh_token, token_type="refresh")
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    # 새 액세스/리프레시 토큰 발급 (리프레시도 재발급)
    new_access = create_access_token(data={"sub": str(user.id)})
    new_refresh = create_refresh_token(data={"sub": str(user.id)})

    return TokenResponse(access_token=new_access, refresh_token=new_refresh)

@router.get("/me")
async def get_current_user(
    current_user: User = Depends(get_current_user)
):
    """현재 사용자 정보 조회"""
    return {
        "id": str(current_user.id),
        "name": current_user.name,
        "email": current_user.email,
        "phone_number": current_user.phone_number,
        "user_type": current_user.user_type
    }