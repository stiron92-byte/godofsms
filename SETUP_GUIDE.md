# 천신만신 (GodOfSMS) 프로젝트 설정 가이드

## 📋 프로젝트 구조

```
godofsms/
├── godofsms/              # React Native 프론트엔드
│   ├── src/
│   ├── android/
│   ├── ios/
│   └── package.json
└── godofsms-backend/      # FastAPI 백엔드
    ├── app/
    ├── alembic/
    ├── docker/
    └── requirements.txt
```

## 🚀 다른 PC에서 프로젝트 받아서 설정하기

### 1. 프로젝트 클론
```bash
git clone <repository-url> godofsms
cd godofsms
```

### 2. 프론트엔드 설정
```bash
cd godofsms

# 의존성 설치
npm install

# iOS 의존성 설치 (Mac만)
cd ios && pod install && cd ..

# Android 빌드를 위한 추가 설정은 필요 없음 (이미 포함됨)
```

### 3. 백엔드 설정

```bash
cd ../godofsms-backend

# 환경 변수 파일 생성
cp env.example .env

# .env 파일 편집 (필요시)
# DATABASE_URL, SECRET_KEY 등 설정
```

### 4. Docker로 백엔드 실행

```bash
# 개발 환경 실행
docker-compose -f docker-compose.dev.yml up --build

# 또는 백그라운드 실행
docker-compose -f docker-compose.dev.yml up --build -d
```

### 5. 데이터베이스 마이그레이션

```bash
# 백엔드가 실행 중이어야 함
docker-compose -f docker-compose.dev.yml exec api alembic upgrade head
```

### 6. 프론트엔드 실행

새 터미널에서:
```bash
cd godofsms/godofsms

# React Native Metro 서버 시작
npm start

# iOS 실행 (Mac만)
npm run ios

# Android 실행
npm run android
```

## 🔧 환경 변수 설정

### 백엔드 (.env 파일)

`godofsms-backend/.env` 파일에 다음 설정이 필요합니다:

```env
# 데이터베이스 설정
DATABASE_URL=postgresql://godofsms:password@localhost:5432/godofsms

# JWT 설정
SECRET_KEY=your-super-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Redis 설정
REDIS_URL=redis://localhost:6379

# API 설정
API_V1_STR=/api
PROJECT_NAME=천신만신 (GodOfSMS)

# CORS 설정
BACKEND_CORS_ORIGINS=["http://localhost:3000","http://localhost:8081"]

# 파일 업로드 설정
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=["image/jpeg","image/png","image/gif"]

# 개발 설정
DEBUG=true
ENVIRONMENT=development
```

## 🐳 Docker 서비스

백엔드 실행 시 다음 서비스들이 시작됩니다:

- **api**: FastAPI 애플리케이션 (포트 8000)
- **db**: PostgreSQL 데이터베이스 (포트 5432)
- **redis**: Redis 캐시 (포트 6379)
- **pgadmin**: 데이터베이스 관리 도구 (포트 5050, 개발용만)

## 📱 접속 URL

- **백엔드 API**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **pgAdmin**: http://localhost:5050 (개발용)
  - Email: admin@godofsms.com
  - Password: admin

## 🔍 문제 해결

### 백엔드가 시작되지 않을 때
```bash
# Docker 로그 확인
docker-compose -f docker-compose.dev.yml logs api

# 컨테이너 재시작
docker-compose -f docker-compose.dev.yml restart api
```

### 데이터베이스 마이그레이션 실패 시
```bash
# 마이그레이션 상태 확인
docker-compose -f docker-compose.dev.yml exec api alembic current

# 마이그레이션 히스토리 확인
docker-compose -f docker-compose.dev.yml exec api alembic history
```

### 프론트엔드가 백엔드에 연결되지 않을 때
- `godofsms/src/services/api.js`에서 API 베이스 URL 확인
- 백엔드가 실행 중인지 확인
- CORS 설정 확인 (백엔드 `env.example` 참고)

## 📝 중요 참고사항

1. **.env 파일은 Git에 포함되지 않습니다**
   - 각 환경에서 `env.example`을 복사하여 `.env` 파일 생성 필요

2. **Docker 볼륨 데이터는 Git에 포함되지 않습니다**
   - 데이터베이스 데이터는 각 환경에서 새로 생성됨

3. **마이그레이션 파일은 Git에 포함됩니다**
   - `alembic/versions/*.py` 파일들은 모두 버전 관리됨

4. **정적 파일 (이미지) 구조는 유지됩니다**
   - `static/images/` 디렉토리 구조는 포함되지만, 실제 업로드된 이미지는 제외됨
