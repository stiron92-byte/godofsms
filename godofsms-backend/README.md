# 천신만신 (GodOfSMS) 백엔드

Python FastAPI 기반의 천신만신 백엔드 서버입니다.

## 🚀 빠른 시작

### 개발 환경 실행

```bash
# 1. 프로젝트 클론 및 이동
git clone <repository-url>
cd godofsms-backend

# 2. 환경 변수 설정
cp env.example .env
# .env 파일을 편집하여 필요한 설정값 입력

# 3. 개발 환경 실행
docker-compose -f docker-compose.dev.yml up --build

# 4. 데이터베이스 마이그레이션 실행
docker-compose -f docker-compose.dev.yml exec api alembic upgrade head
```

### 프로덕션 환경 실행

```bash
# 1. 환경 변수 설정 (선택사항)
cp env.example .env
# 필요시 .env 파일 편집

# 2. 프로덕션 환경 실행
docker-compose up --build -d

# 마이그레이션은 자동으로 실행됩니다
# 수동 실행이 필요한 경우:
# docker-compose exec api alembic upgrade head
```

## 📱 접속 URL

- **API 서버**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **pgAdmin**: http://localhost:5050 (개발용)
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 🔧 주요 기능

### 인증 시스템
- 고객/무당 구분 회원가입
- JWT 기반 인증
- 토큰 갱신 기능

### 스케줄 관리
- 무당 스케줄 등록
- 시간 슬롯 관리
- 예약 시스템

### 사용자 관리
- 역할 기반 접근 제어
- 프로필 관리
- 인증 상태 관리

## 📁 프로젝트 구조

```
godofsms-backend/
├── app/
│   ├── api/              # API 라우터
│   ├── models/           # SQLAlchemy 모델
│   ├── schemas/          # Pydantic 스키마
│   ├── services/         # 비즈니스 로직
│   ├── utils/            # 유틸리티
│   ├── config.py         # 설정
│   ├── database.py       # 데이터베이스 연결
│   ├── dependencies.py   # 의존성 주입
│   └── main.py          # FastAPI 앱
├── alembic/             # 데이터베이스 마이그레이션
├── docker/              # Docker 파일
├── tests/               # 테스트 코드
└── requirements.txt     # 의존성
```

## 🛠️ 개발 도구

### 코드 포맷팅
```bash
# Black으로 코드 포맷팅
docker-compose -f docker-compose.dev.yml exec api black app/

# isort로 import 정렬
docker-compose -f docker-compose.dev.yml exec api isort app/
```

### 테스트 실행
```bash
# 테스트 실행
docker-compose -f docker-compose.dev.yml exec api pytest

# 커버리지 포함 테스트
docker-compose -f docker-compose.dev.yml exec api pytest --cov=app
```

### 데이터베이스 마이그레이션
```bash
# 새 마이그레이션 생성
docker-compose -f docker-compose.dev.yml exec api alembic revision --autogenerate -m "설명"

# 마이그레이션 적용
docker-compose -f docker-compose.dev.yml exec api alembic upgrade head

# 마이그레이션 되돌리기
docker-compose -f docker-compose.dev.yml exec api alembic downgrade -1
```

## 📚 API 문서

자세한 API 문서는 다음 URL에서 확인할 수 있습니다:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔐 환경 변수

주요 환경 변수들:

```env
# 데이터베이스
DATABASE_URL=postgresql://godofsms:password@localhost:5432/godofsms

# JWT
SECRET_KEY=your-secret-key-here
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Redis
REDIS_URL=redis://localhost:6379

# API
API_V1_STR=/api
PROJECT_NAME=천신만신 (GodOfSMS)
```

## 🐳 Docker 서비스

- **api**: FastAPI 애플리케이션
- **db**: PostgreSQL 데이터베이스
- **redis**: Redis 캐시
- **pgadmin**: 데이터베이스 관리 (개발용)

## 📝 라이센스

이 프로젝트는 개인 프로젝트입니다.
