# Docker Compose 설정 가이드

이 문서는 Docker Compose를 사용하여 백엔드와 프론트엔드를 실행하는 방법을 설명합니다.

## 🚀 빠른 시작

### 1. 환경 변수 설정 (선택사항)

백엔드 디렉토리에서 `.env` 파일을 생성하거나 `env.example`을 복사합니다:

```bash
cd godofsms-backend
cp env.example .env
# 필요시 .env 파일 편집
```

`.env` 파일이 없어도 기본값으로 동작합니다.

### 2. Docker Compose로 전체 스택 실행

프로젝트 루트에서:

```bash
cd godofsms-backend
docker-compose up --build
```

또는 백그라운드로 실행:

```bash
docker-compose up --build -d
```

### 3. 서비스 확인

실행 후 다음 URL에서 접근할 수 있습니다:

- **API 서버**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 📋 포함된 서비스

### api
- FastAPI 백엔드 애플리케이션
- 자동으로 데이터베이스 마이그레이션 실행
- 포트: 8000

### db
- PostgreSQL 15 데이터베이스
- 포트: 5432
- 자동 초기화 스크립트 실행

### redis
- Redis 7 캐시 서버
- 포트: 6379

### celery (선택사항)
- Celery 워커 (비동기 작업 처리)
- Celery가 설정되지 않은 경우 실행되지 않을 수 있습니다

### celery-beat (선택사항)
- Celery Beat 스케줄러
- Celery가 설정되지 않은 경우 실행되지 않을 수 있습니다

## 🔧 주요 기능

### 자동 마이그레이션
- API 서비스가 시작될 때 자동으로 Alembic 마이그레이션이 실행됩니다
- 데이터베이스가 준비될 때까지 대기한 후 마이그레이션을 실행합니다

### Health Checks
- 데이터베이스와 Redis는 health check를 통해 준비 상태를 확인합니다
- API 서비스는 데이터베이스와 Redis가 준비된 후에만 시작됩니다

### 볼륨 마운트
- `./app` 디렉토리가 컨테이너 내부에 마운트되어 코드 변경이 즉시 반영됩니다
- `./static` 디렉토리도 마운트되어 정적 파일에 접근할 수 있습니다

## 🛠️ 유용한 명령어

### 서비스 로그 확인
```bash
docker-compose logs -f api
docker-compose logs -f db
```

### 특정 서비스만 실행
```bash
docker-compose up db redis api
```

### 서비스 중지
```bash
docker-compose down
```

### 데이터베이스 볼륨까지 삭제 (주의!)
```bash
docker-compose down -v
```

### 데이터베이스 마이그레이션 수동 실행
```bash
docker-compose exec api alembic upgrade head
```

### 데이터베이스 접속
```bash
docker-compose exec db psql -U godofsms -d godofsms
```

## 📝 주의사항

1. **초기 데이터**: 
   - `scripts/init_data.sql` 파일이 있으면 자동으로 로드됩니다 (우선순위 높음)
   - `init_data.sql`이 없으면 `scripts/seed_data.py`가 실행됩니다 (fallback)
   - 이미 데이터가 있는 경우 초기 데이터 로드는 스킵됩니다
   
   **로컬 DB 덤프 생성 방법:**
   ```bash
   cd godofsms-backend
   export DATABASE_URL="postgresql://user:password@localhost:5432/godofsms"
   ./scripts/dump_local_db.sh
   ```
   
   자세한 내용은 `README_DB_DUMP.md`를 참고하세요.

2. **환경 변수**: `.env` 파일을 사용하여 환경 변수를 설정할 수 있습니다. 기본값은 `env.example`을 참고하세요.

3. **포트 충돌**: 로컬에서 이미 PostgreSQL이나 Redis가 실행 중인 경우 포트 충돌이 발생할 수 있습니다. `docker-compose.yml`에서 포트를 변경하거나 로컬 서비스를 중지하세요.

4. **Celery**: Celery가 설정되지 않은 경우 `celery`와 `celery-beat` 서비스는 오류가 발생할 수 있습니다. 필요하지 않다면 `docker-compose.yml`에서 해당 서비스를 주석 처리하세요.

## 🐛 문제 해결

### 데이터베이스 연결 실패
- 데이터베이스가 완전히 준비될 때까지 기다려주세요 (약 10-30초)
- `docker-compose logs db`로 데이터베이스 로그를 확인하세요

### 마이그레이션 실패
- `docker-compose exec api alembic current`로 현재 마이그레이션 상태 확인
- `docker-compose exec api alembic history`로 마이그레이션 히스토리 확인

### 포트 충돌
- `docker-compose.yml`에서 포트 매핑을 변경하거나
- 로컬에서 실행 중인 서비스를 중지하세요

