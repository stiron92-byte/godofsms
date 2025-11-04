from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Product
from typing import List

router = APIRouter(prefix="/products", tags=["상품 관리"])

@router.get("/public")
async def get_public_products(
    limit: int = Query(10, ge=1, le=50, description="조회할 상품 수"),
    db: Session = Depends(get_db)
):
    """공개 상품 목록 조회 (홈 화면용, 로그인 불필요)"""
    try:
        # 데이터베이스에서 상품 조회
        products = db.query(Product).filter(Product.is_available == True).limit(limit).all()
        
        products_data = []
        for product in products:
            products_data.append({
                "id": product.id,
                "name": product.name,
                "price": product.price,
                "description": product.description,
                "category": product.category,
                "image_url": product.image_url,
                "is_available": product.is_available
            })
        
        return {
            "success": True,
            "data": {
                "products": products_data
            }
        }
    except Exception as e:
        print(f"상품 조회 오류: {str(e)}")
        return {
            "success": False,
            "data": {
                "products": []
            }
        }