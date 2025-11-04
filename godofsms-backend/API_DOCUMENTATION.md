# 천신만신 백엔드 API 문서

## 📋 개요

천신만신 백엔드는 FastAPI를 기반으로 구축된 RESTful API 서버입니다. 점술 상담 플랫폼의 모든 기능을 지원합니다.

## 🚀 시작하기

### 1. 환경 설정

```bash
# 가상환경 생성 및 활성화
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 의존성 설치
pip install -r requirements.txt
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 다음 변수들을 설정하세요:

```env
# 데이터베이스
DATABASE_URL=postgresql://username:password@localhost:5432/godofsms

# JWT 설정
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# AWS S3 설정
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
S3_BUCKET_NAME=godofsms-uploads
S3_REGION=ap-northeast-2

# Firebase FCM 설정
FCM_SERVER_KEY=your-fcm-server-key

# CORS 설정
BACKEND_CORS_ORIGINS=["http://localhost:3000", "http://localhost:8081"]
```

### 3. 데이터베이스 설정

```bash
# 데이터베이스 마이그레이션
alembic upgrade head
```

### 4. 서버 실행

```bash
# 개발 서버 실행
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

## 📚 API 문서

### Swagger UI
- **URL**: http://localhost:8000/docs
- **설명**: 인터랙티브 API 문서 및 테스트 도구

### ReDoc
- **URL**: http://localhost:8000/redoc
- **설명**: 상세한 API 문서

## 🔧 API 엔드포인트

### 인증 (`/api/v1/auth`)
- `POST /register` - 회원가입
- `POST /login` - 로그인
- `GET /me` - 현재 사용자 정보
- `POST /refresh` - 토큰 갱신
- `POST /logout` - 로그아웃

### 사용자 관리 (`/api/v1/users`)
- `GET /profile` - 프로필 조회
- `PUT /profile` - 프로필 수정
- `POST /profile/image` - 프로필 이미지 업로드
- `PUT /profile/shaman` - 무당 프로필 수정
- `POST /profile/certification` - 인증서 업로드
- `PUT /password` - 비밀번호 변경
- `DELETE /account` - 계정 삭제

### 점술사 관리 (`/api/v1/teachers`)
- `GET /` - 점술사 목록 조회
- `GET /{teacher_id}` - 점술사 상세 조회
- `GET /{teacher_id}/reviews` - 점술사 리뷰 조회
- `GET /specialties` - 전문 분야 목록
- `POST /{teacher_id}/favorite` - 즐겨찾기 추가
- `DELETE /{teacher_id}/favorite` - 즐겨찾기 제거

### 스케줄 관리 (`/api/v1/schedules`)
- `GET /teachers/{teacher_id}` - 점술사 스케줄 조회
- `POST /teachers/{teacher_id}` - 스케줄 생성
- `PUT /{schedule_id}` - 스케줄 수정
- `DELETE /{schedule_id}` - 스케줄 삭제
- `POST /{schedule_id}/book` - 예약 생성

### 상담 관리 (`/api/v1/consultations`)
- `GET /` - 상담 목록 조회
- `GET /{consultation_id}` - 상담 상세 조회
- `POST /{consultation_id}/start` - 상담 시작
- `POST /{consultation_id}/complete` - 상담 완료
- `POST /{consultation_id}/cancel` - 상담 취소

### 리뷰 관리 (`/api/v1/reviews`)
- `POST /` - 리뷰 작성
- `GET /` - 내 리뷰 목록
- `GET /teachers/{teacher_id}` - 점술사 리뷰 목록
- `PUT /{review_id}` - 리뷰 수정
- `DELETE /{review_id}` - 리뷰 삭제

### 결제 관리 (`/api/v1/payments`)
- `POST /` - 결제 요청 생성
- `GET /` - 결제 내역 조회
- `GET /{payment_id}` - 결제 상세 조회
- `POST /{payment_id}/complete` - 결제 완료
- `POST /{payment_id}/cancel` - 결제 취소

### 정산 관리 (`/api/v1/settlements`)
- `GET /` - 정산 내역 조회
- `GET /summary` - 정산 요약
- `GET /monthly` - 월별 정산
- `GET /recent` - 최근 정산
- `GET /commission-rate` - 수수료율 조회

### 실시간 채팅 (`/api/v1/chat`)
- `WS /rooms/{consultation_id}/ws` - WebSocket 연결
- `POST /rooms/{consultation_id}/join` - 채팅방 입장
- `POST /rooms/{room_id}/messages` - 메시지 전송
- `GET /rooms/{room_id}/messages` - 메시지 조회
- `PUT /messages/{message_id}/read` - 메시지 읽음 처리
- `GET /rooms/{room_id}/participants` - 참여자 조회

### 파일 관리 (`/api/v1/files`)
- `POST /upload/profile-image` - 프로필 이미지 업로드
- `POST /upload/certification` - 인증서 업로드
- `POST /upload/chat-image` - 채팅 이미지 업로드
- `POST /upload/chat-audio` - 채팅 음성 업로드
- `DELETE /delete/{file_type}` - 파일 삭제
- `GET /presigned-url` - 프리사인드 URL 생성
- `GET /list` - 파일 목록 조회

### 푸시 알림 (`/api/v1/notifications`)
- `POST /register-token` - FCM 토큰 등록
- `POST /send-test` - 테스트 알림 전송
- `POST /consultation-started` - 상담 시작 알림
- `POST /consultation-completed` - 상담 완료 알림
- `POST /new-message` - 새 메시지 알림
- `POST /booking-confirmed` - 예약 확인 알림
- `POST /payment-completed` - 결제 완료 알림
- `POST /review-received` - 리뷰 수신 알림
- `GET /settings` - 알림 설정 조회
- `PUT /settings` - 알림 설정 업데이트

## 🧪 테스트

### API 테스트 실행

```bash
# 전체 API 테스트
python test_api.py
```

### 개별 테스트

```bash
# 특정 API 테스트
python -c "
from test_api import APITester
tester = APITester()
tester.test_auth_apis()
"
```

## 📊 응답 형식

### 성공 응답
```json
{
  "success": true,
  "message": "요청이 성공적으로 처리되었습니다.",
  "data": {
    // 응답 데이터
  }
}
```

### 에러 응답
```json
{
  "success": false,
  "message": "오류 메시지",
  "error_code": "ERROR_CODE",
  "details": {
    // 추가 오류 정보
  }
}
```

## 🔐 인증

API는 JWT(JSON Web Token) 기반 인증을 사용합니다.

### 토큰 사용법
```bash
# 헤더에 토큰 포함
Authorization: Bearer <access_token>
```

### 토큰 갱신
```bash
# 리프레시 토큰으로 새 액세스 토큰 발급
POST /api/v1/auth/refresh
{
  "refresh_token": "<refresh_token>"
}
```

## 📝 로깅

### 로그 레벨
- `INFO`: 일반적인 정보
- `WARNING`: 경고 메시지
- `ERROR`: 오류 메시지
- `DEBUG`: 디버그 정보

### 로그 파일
- `logs/app.log`: 애플리케이션 로그
- `logs/error.log`: 오류 로그

## 🚀 배포

### Docker를 사용한 배포

```bash
# Docker 이미지 빌드
docker build -t godofsms-backend .

# 컨테이너 실행
docker run -p 8000:8000 godofsms-backend
```

### Docker Compose를 사용한 배포

```bash
# 전체 스택 실행
docker-compose up -d
```

## 🔧 개발 도구

### 코드 포맷팅
```bash
# Black으로 코드 포맷팅
black app/

# isort로 import 정렬
isort app/
```

### 린팅
```bash
# flake8로 코드 검사
flake8 app/
```

### 타입 체킹
```bash
# mypy로 타입 체킹
mypy app/
```

## 📞 지원

문제가 발생하거나 질문이 있으시면 다음을 확인해주세요:

1. **API 문서**: http://localhost:8000/docs
2. **로그 파일**: `logs/` 디렉토리
3. **테스트 실행**: `python test_api.py`

## 📄 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다.
