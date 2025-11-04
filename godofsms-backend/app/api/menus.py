from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from typing import List, Dict, Any

router = APIRouter(prefix="/menus", tags=["메뉴 관리"])

@router.get("/public")
async def get_public_menus(db: Session = Depends(get_db)):
    """공개 메뉴 목록 조회 (홈 화면용, 로그인 불필요)"""
    try:
        # 하드코딩된 메뉴 목록 (나중에 데이터베이스로 관리 가능)
        menus = [
            {
                "id": "fortune_telling",
                "name": "점사보기",
                "description": "전문 점술사와 상담하기",
                "icon": "🔮",
                "route": "FortuneScreen",
                "is_available": True,
                "order": 1
            },
            {
                "id": "consultation_history",
                "name": "상담내역",
                "description": "나의 상담 기록 보기",
                "icon": "📋",
                "route": "ConsultationScreen",
                "is_available": True,
                "order": 2
            },
            {
                "id": "today_teachers",
                "name": "오늘의 선생님",
                "description": "인기 점술사 목록",
                "icon": "👨‍🏫",
                "route": "TeacherScreen",
                "is_available": True,
                "order": 3
            },
            {
                "id": "fortune_goods",
                "name": "길몰",
                "description": "행운의 상품 구매",
                "icon": "🛍️",
                "route": "FortuneGoodsScreen",
                "is_available": True,
                "order": 4
            },
            {
                "id": "my_page",
                "name": "마이페이지",
                "description": "내 정보 관리",
                "icon": "👤",
                "route": "MyPageScreen",
                "is_available": True,
                "order": 5
            }
        ]
        
        return {
            "success": True,
            "data": {
                "menus": menus
            }
        }
    except Exception as e:
        return {
            "success": False,
            "data": {
                "menus": []
            }
        }
