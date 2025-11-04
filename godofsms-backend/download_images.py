#!/usr/bin/env python3
"""
이미지 다운로드 스크립트
무당과 상품 이미지를 Unsplash에서 다운로드하여 로컬에 저장합니다.
"""

import requests
import os
from pathlib import Path

# 이미지 URL과 저장할 파일명 정의
SHAMAN_IMAGES = {
    "무당벌레": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face",
    "샤먼킹": "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face", 
    "천수보살": "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop&crop=face"
}

PRODUCT_IMAGES = {
    "행운의부적": "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=300&fit=crop",
    "금전운수정": "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=300&h=300&fit=crop",
    "사랑의팔찌": "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=300&h=300&fit=crop"
}

def download_image(url, filepath):
    """이미지를 다운로드하여 지정된 경로에 저장"""
    try:
        response = requests.get(url, timeout=30)
        response.raise_for_status()
        
        with open(filepath, 'wb') as f:
            f.write(response.content)
        
        print(f"✅ 다운로드 완료: {filepath}")
        return True
    except Exception as e:
        print(f"❌ 다운로드 실패: {filepath} - {str(e)}")
        return False

def main():
    """메인 함수"""
    # 디렉토리 생성
    shaman_dir = Path("static/images/shamans")
    product_dir = Path("static/images/products")
    
    shaman_dir.mkdir(parents=True, exist_ok=True)
    product_dir.mkdir(parents=True, exist_ok=True)
    
    print("🖼️  무당 이미지 다운로드 시작...")
    shaman_success = 0
    for name, url in SHAMAN_IMAGES.items():
        filename = f"{name}.jpg"
        filepath = shaman_dir / filename
        if download_image(url, filepath):
            shaman_success += 1
    
    print(f"\n🛍️  상품 이미지 다운로드 시작...")
    product_success = 0
    for name, url in PRODUCT_IMAGES.items():
        filename = f"{name}.jpg"
        filepath = product_dir / filename
        if download_image(url, filepath):
            product_success += 1
    
    print(f"\n📊 다운로드 결과:")
    print(f"   무당 이미지: {shaman_success}/{len(SHAMAN_IMAGES)} 성공")
    print(f"   상품 이미지: {product_success}/{len(PRODUCT_IMAGES)} 성공")
    
    if shaman_success == len(SHAMAN_IMAGES) and product_success == len(PRODUCT_IMAGES):
        print("🎉 모든 이미지 다운로드가 완료되었습니다!")
    else:
        print("⚠️  일부 이미지 다운로드에 실패했습니다.")

if __name__ == "__main__":
    main()
