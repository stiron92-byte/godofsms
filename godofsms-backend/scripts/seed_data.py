#!/usr/bin/env python3
"""
데이터베이스 초기 데이터 삽입 스크립트
"""
import sys
import os
from pathlib import Path

# 프로젝트 루트를 Python 경로에 추가
project_root = Path(__file__).parent.parent
sys.path.insert(0, str(project_root))

from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import User, UserType, Gender, ShamanProfile, Product, VerificationStatus
from app.security import get_password_hash
import uuid
from datetime import date, time

def seed_data():
    """초기 데이터 삽입"""
    db: Session = SessionLocal()
    
    try:
        # 이미 데이터가 있는지 확인
        existing_users = db.query(User).count()
        if existing_users > 0:
            print("데이터가 이미 존재합니다. 초기 데이터 삽입을 건너뜁니다.")
            return
        
        print("초기 데이터 삽입을 시작합니다...")
        
        # 1. 테스트 관리자 계정 생성
        admin_user = User(
            id=uuid.uuid4(),
            phone_number="01000000000",
            password_hash=get_password_hash("admin123"),
            name="관리자",
            email="admin@godofsms.com",
            user_type=UserType.CUSTOMER,
            gender=Gender.MALE,
            is_verified=True,
            verification_status=VerificationStatus.APPROVED
        )
        db.add(admin_user)
        db.flush()
        
        # 2. 테스트 고객 계정 생성
        customer_user = User(
            id=uuid.uuid4(),
            phone_number="01011111111",
            password_hash=get_password_hash("customer123"),
            name="테스트고객",
            email="customer@godofsms.com",
            user_type=UserType.CUSTOMER,
            gender=Gender.FEMALE,
            birth_date=date(1990, 1, 1),
            birth_time=time(9, 30),
            is_verified=True,
            verification_status=VerificationStatus.APPROVED
        )
        db.add(customer_user)
        db.flush()
        
        # 3. 테스트 무당 계정 생성
        shaman_user = User(
            id=uuid.uuid4(),
            phone_number="01022222222",
            password_hash=get_password_hash("shaman123"),
            name="테스트무당",
            email="shaman@godofsms.com",
            user_type=UserType.SHAMAN,
            gender=Gender.FEMALE,
            birth_date=date(1985, 5, 15),
            birth_time=time(11, 0),
            is_verified=True,
            verification_status=VerificationStatus.APPROVED
        )
        db.add(shaman_user)
        db.flush()
        
        # 4. 무당 프로필 생성
        shaman_profile = ShamanProfile(
            id=uuid.uuid4(),
            user_id=shaman_user.id,
            specialties=["타로", "사주", "궁합"],
            experience=10,
            description="10년 경력의 전문 무당입니다. 정확한 상담을 제공합니다.",
            price_per_minute=5000,
            rating=5,
            review_count=0,
            is_online=False
        )
        db.add(shaman_profile)
        
        # 5. 상품 데이터 생성
        products_data = [
            {
                "name": "타로 상담",
                "description": "정확한 타로 카드로 운세를 봐드립니다.",
                "price": 30000,
                "category": "타로",
                "image_url": "/static/images/products/taro.jpg"
            },
            {
                "name": "사주명리",
                "description": "생년월일시를 바탕으로 한 정확한 사주 분석입니다.",
                "price": 50000,
                "category": "사주",
                "image_url": "/static/images/products/saju.jpg"
            },
            {
                "name": "궁합 분석",
                "description": "두 사람의 궁합을 정확히 분석해드립니다.",
                "price": 40000,
                "category": "궁합",
                "image_url": "/static/images/products/gunghap.jpg"
            },
            {
                "name": "택일 서비스",
                "description": "중요한 날짜를 정하는 택일 서비스입니다.",
                "price": 60000,
                "category": "택일",
                "image_url": "/static/images/products/taekil.jpg"
            },
            {
                "name": "이름 개명",
                "description": "운세에 맞는 좋은 이름을 지어드립니다.",
                "price": 80000,
                "category": "개명",
                "image_url": "/static/images/products/name.jpg"
            }
        ]
        
        for product_data in products_data:
            product = Product(
                id=uuid.uuid4(),
                name=product_data["name"],
                description=product_data["description"],
                price=product_data["price"],
                category=product_data["category"],
                image_url=product_data["image_url"],
                is_available=True
            )
            db.add(product)
        
        db.commit()
        print("초기 데이터 삽입이 완료되었습니다!")
        print("\n생성된 테스트 계정:")
        print("  관리자: 01000000000 / admin123")
        print("  고객: 01011111111 / customer123")
        print("  무당: 01022222222 / shaman123")
        print("\n생성된 상품: 5개")
        
    except Exception as e:
        db.rollback()
        print(f"오류 발생: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()

