#!/usr/bin/env python3
"""
API 테스트 스크립트
백엔드 API의 모든 엔드포인트를 테스트합니다.
"""

import requests
import json
import time
from datetime import datetime, timedelta
from typing import Dict, Any

# API 기본 설정
BASE_URL = "http://localhost:8000"
API_BASE = f"{BASE_URL}/api/v1"

class APITester:
    def __init__(self):
        self.session = requests.Session()
        self.access_token = None
        self.user_id = None
        self.teacher_id = None
        self.consultation_id = None
        
    def log(self, message: str):
        """로그 출력"""
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] {message}")
    
    def make_request(self, method: str, endpoint: str, data: Dict = None, headers: Dict = None) -> Dict:
        """API 요청 실행"""
        url = f"{API_BASE}{endpoint}"
        
        if headers is None:
            headers = {}
        
        if self.access_token:
            headers["Authorization"] = f"Bearer {self.access_token}"
        
        try:
            if method.upper() == "GET":
                response = self.session.get(url, headers=headers, params=data)
            elif method.upper() == "POST":
                response = self.session.post(url, headers=headers, json=data)
            elif method.upper() == "PUT":
                response = self.session.put(url, headers=headers, json=data)
            elif method.upper() == "DELETE":
                response = self.session.delete(url, headers=headers)
            else:
                raise ValueError(f"지원하지 않는 HTTP 메서드: {method}")
            
            response.raise_for_status()
            return response.json()
            
        except requests.exceptions.RequestException as e:
            self.log(f"❌ 요청 실패: {method} {endpoint} - {str(e)}")
            return {"error": str(e)}
    
    def test_health_check(self):
        """헬스 체크 테스트"""
        self.log("🔍 헬스 체크 테스트...")
        
        try:
            response = self.session.get(f"{BASE_URL}/health")
            if response.status_code == 200:
                self.log("✅ 헬스 체크 성공")
                return True
            else:
                self.log(f"❌ 헬스 체크 실패: {response.status_code}")
                return False
        except Exception as e:
            self.log(f"❌ 헬스 체크 실패: {str(e)}")
            return False
    
    def test_auth_apis(self):
        """인증 API 테스트"""
        self.log("🔐 인증 API 테스트...")
        
        # 회원가입 테스트
        register_data = {
            "email": f"test_{int(time.time())}@example.com",
            "password": "testpassword123",
            "name": "테스트 사용자",
            "user_type": "customer"
        }
        
        result = self.make_request("POST", "/auth/register", register_data)
        if "error" not in result:
            self.log("✅ 회원가입 성공")
        else:
            self.log("❌ 회원가입 실패")
            return False
        
        # 로그인 테스트
        login_data = {
            "email": register_data["email"],
            "password": register_data["password"]
        }
        
        result = self.make_request("POST", "/auth/login", login_data)
        if "error" not in result and "access_token" in result:
            self.access_token = result["access_token"]
            self.user_id = result.get("user_id")
            self.log("✅ 로그인 성공")
        else:
            self.log("❌ 로그인 실패")
            return False
        
        # 토큰 검증 테스트
        result = self.make_request("GET", "/auth/me")
        if "error" not in result:
            self.log("✅ 토큰 검증 성공")
        else:
            self.log("❌ 토큰 검증 실패")
            return False
        
        return True
    
    def test_user_apis(self):
        """사용자 API 테스트"""
        self.log("👤 사용자 API 테스트...")
        
        # 프로필 조회
        result = self.make_request("GET", "/users/profile")
        if "error" not in result:
            self.log("✅ 프로필 조회 성공")
        else:
            self.log("❌ 프로필 조회 실패")
        
        # 프로필 수정
        update_data = {
            "name": "수정된 사용자",
            "phone": "010-1234-5678"
        }
        
        result = self.make_request("PUT", "/users/profile", update_data)
        if "error" not in result:
            self.log("✅ 프로필 수정 성공")
        else:
            self.log("❌ 프로필 수정 실패")
        
        return True
    
    def test_teacher_apis(self):
        """점술사 API 테스트"""
        self.log("🔮 점술사 API 테스트...")
        
        # 점술사 목록 조회
        result = self.make_request("GET", "/teachers", {
            "page": 1,
            "limit": 10,
            "specialty": "타로"
        })
        if "error" not in result:
            self.log("✅ 점술사 목록 조회 성공")
            if result.get("data", {}).get("teachers"):
                self.teacher_id = result["data"]["teachers"][0]["id"]
        else:
            self.log("❌ 점술사 목록 조회 실패")
        
        # 점술사 상세 조회
        if self.teacher_id:
            result = self.make_request("GET", f"/teachers/{self.teacher_id}")
            if "error" not in result:
                self.log("✅ 점술사 상세 조회 성공")
            else:
                self.log("❌ 점술사 상세 조회 실패")
        
        return True
    
    def test_schedule_apis(self):
        """스케줄 API 테스트"""
        self.log("📅 스케줄 API 테스트...")
        
        if not self.teacher_id:
            self.log("⚠️ 점술사 ID가 없어 스케줄 테스트를 건너뜁니다.")
            return True
        
        # 스케줄 생성
        schedule_data = {
            "date": (datetime.now() + timedelta(days=1)).isoformat(),
            "duration_minutes": 60,
            "max_bookings": 5
        }
        
        result = self.make_request("POST", f"/schedules/teachers/{self.teacher_id}", schedule_data)
        if "error" not in result:
            self.log("✅ 스케줄 생성 성공")
        else:
            self.log("❌ 스케줄 생성 실패")
        
        # 스케줄 목록 조회
        result = self.make_request("GET", f"/schedules/teachers/{self.teacher_id}")
        if "error" not in result:
            self.log("✅ 스케줄 목록 조회 성공")
        else:
            self.log("❌ 스케줄 목록 조회 실패")
        
        return True
    
    def test_consultation_apis(self):
        """상담 API 테스트"""
        self.log("💬 상담 API 테스트...")
        
        # 상담 목록 조회
        result = self.make_request("GET", "/consultations")
        if "error" not in result:
            self.log("✅ 상담 목록 조회 성공")
            if result.get("data", {}).get("consultations"):
                self.consultation_id = result["data"]["consultations"][0]["id"]
        else:
            self.log("❌ 상담 목록 조회 실패")
        
        # 상담 상세 조회
        if self.consultation_id:
            result = self.make_request("GET", f"/consultations/{self.consultation_id}")
            if "error" not in result:
                self.log("✅ 상담 상세 조회 성공")
            else:
                self.log("❌ 상담 상세 조회 실패")
        
        return True
    
    def test_review_apis(self):
        """리뷰 API 테스트"""
        self.log("⭐ 리뷰 API 테스트...")
        
        if not self.teacher_id or not self.consultation_id:
            self.log("⚠️ 점술사 ID 또는 상담 ID가 없어 리뷰 테스트를 건너뜁니다.")
            return True
        
        # 리뷰 생성
        review_data = {
            "teacher_id": self.teacher_id,
            "consultation_id": self.consultation_id,
            "rating": 5,
            "content": "정말 좋은 상담이었습니다!"
        }
        
        result = self.make_request("POST", "/reviews", review_data)
        if "error" not in result:
            self.log("✅ 리뷰 생성 성공")
        else:
            self.log("❌ 리뷰 생성 실패")
        
        # 리뷰 목록 조회
        result = self.make_request("GET", "/reviews")
        if "error" not in result:
            self.log("✅ 리뷰 목록 조회 성공")
        else:
            self.log("❌ 리뷰 목록 조회 실패")
        
        return True
    
    def test_payment_apis(self):
        """결제 API 테스트"""
        self.log("💳 결제 API 테스트...")
        
        if not self.consultation_id:
            self.log("⚠️ 상담 ID가 없어 결제 테스트를 건너뜁니다.")
            return True
        
        # 결제 요청 생성
        payment_data = {
            "consultation_id": self.consultation_id,
            "amount": 50000,
            "payment_method": "card"
        }
        
        result = self.make_request("POST", "/payments", payment_data)
        if "error" not in result:
            self.log("✅ 결제 요청 생성 성공")
        else:
            self.log("❌ 결제 요청 생성 실패")
        
        # 결제 내역 조회
        result = self.make_request("GET", "/payments")
        if "error" not in result:
            self.log("✅ 결제 내역 조회 성공")
        else:
            self.log("❌ 결제 내역 조회 실패")
        
        return True
    
    def test_file_apis(self):
        """파일 업로드 API 테스트"""
        self.log("📁 파일 업로드 API 테스트...")
        
        # 프리사인드 URL 생성 테스트
        result = self.make_request("GET", "/files/presigned-url", {
            "file_type": "profile_images",
            "file_name": "test.jpg",
            "content_type": "image/jpeg"
        })
        if "error" not in result:
            self.log("✅ 프리사인드 URL 생성 성공")
        else:
            self.log("❌ 프리사인드 URL 생성 실패")
        
        # 파일 목록 조회
        result = self.make_request("GET", "/files/list")
        if "error" not in result:
            self.log("✅ 파일 목록 조회 성공")
        else:
            self.log("❌ 파일 목록 조회 실패")
        
        return True
    
    def test_notification_apis(self):
        """푸시 알림 API 테스트"""
        self.log("🔔 푸시 알림 API 테스트...")
        
        # FCM 토큰 등록
        token_data = {
            "fcm_token": "test_fcm_token_12345",
            "device_type": "android"
        }
        
        result = self.make_request("POST", "/notifications/register-token", token_data)
        if "error" not in result:
            self.log("✅ FCM 토큰 등록 성공")
        else:
            self.log("❌ FCM 토큰 등록 실패")
        
        # 알림 설정 조회
        result = self.make_request("GET", "/notifications/settings")
        if "error" not in result:
            self.log("✅ 알림 설정 조회 성공")
        else:
            self.log("❌ 알림 설정 조회 실패")
        
        return True
    
    def run_all_tests(self):
        """모든 테스트 실행"""
        self.log("🚀 API 테스트 시작...")
        
        tests = [
            ("헬스 체크", self.test_health_check),
            ("인증 API", self.test_auth_apis),
            ("사용자 API", self.test_user_apis),
            ("점술사 API", self.test_teacher_apis),
            ("스케줄 API", self.test_schedule_apis),
            ("상담 API", self.test_consultation_apis),
            ("리뷰 API", self.test_review_apis),
            ("결제 API", self.test_payment_apis),
            ("파일 API", self.test_file_apis),
            ("알림 API", self.test_notification_apis),
        ]
        
        passed = 0
        total = len(tests)
        
        for test_name, test_func in tests:
            self.log(f"\n{'='*50}")
            self.log(f"테스트: {test_name}")
            self.log(f"{'='*50}")
            
            try:
                if test_func():
                    passed += 1
                    self.log(f"✅ {test_name} 테스트 통과")
                else:
                    self.log(f"❌ {test_name} 테스트 실패")
            except Exception as e:
                self.log(f"❌ {test_name} 테스트 오류: {str(e)}")
            
            time.sleep(1)  # 테스트 간 간격
        
        self.log(f"\n{'='*50}")
        self.log(f"테스트 완료: {passed}/{total} 통과")
        self.log(f"{'='*50}")
        
        return passed == total

def main():
    """메인 함수"""
    print("🔧 천신만신 백엔드 API 테스트 도구")
    print("=" * 50)
    
    tester = APITester()
    
    # 서버가 실행 중인지 확인
    if not tester.test_health_check():
        print("❌ 서버가 실행되지 않았습니다. 서버를 먼저 시작해주세요.")
        print("   명령어: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000")
        return
    
    # 모든 테스트 실행
    success = tester.run_all_tests()
    
    if success:
        print("\n🎉 모든 테스트가 성공적으로 완료되었습니다!")
    else:
        print("\n⚠️ 일부 테스트가 실패했습니다. 로그를 확인해주세요.")

if __name__ == "__main__":
    main()
