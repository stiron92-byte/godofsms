# 데이터베이스 초기 데이터 설정 가이드

## 📋 개요

로컬 데이터베이스의 데이터를 덤프하여 팀원들이 동일한 초기 데이터를 사용할 수 있도록 설정합니다.

## 🚀 로컬 DB 덤프 생성 방법

### 1. 로컬 데이터베이스 확인

로컬에 PostgreSQL이 실행 중이고 데이터가 있는지 확인합니다.

```bash
# 로컬 DB 연결 정보 확인
# .env 파일 또는 환경 변수에서 DATABASE_URL 확인
```

### 2. 덤프 스크립트 실행

```bash
cd godofsms-backend

# 환경 변수 설정 (선택사항)
export DATABASE_URL="postgresql://user:password@localhost:5432/godofsms"

# 또는 .env 파일에서 자동으로 읽어옵니다
./scripts/dump_local_db.sh
```

### 3. 덤프 파일 확인

`scripts/init_data.sql` 파일이 생성되었는지 확인합니다.

```bash
ls -lh scripts/init_data.sql
```

## 📦 Docker Compose에서 자동 로드

`scripts/init_data.sql` 파일이 있으면 `docker compose up` 실행 시 자동으로:

1. 데이터베이스 마이그레이션 실행
2. 데이터가 없으면 `init_data.sql` 로드
3. 데이터가 이미 있으면 스킵

## ⚠️ 주의사항

1. **민감한 정보 제거**: 덤프 파일에 실제 사용자 비밀번호나 개인정보가 포함될 수 있습니다. 필요시 덤프 전에 테스트 데이터만 남기거나 민감 정보를 제거하세요.

2. **파일 크기**: 덤프 파일이 크면 Git에 포함하기 어려울 수 있습니다. 큰 파일인 경우 `.gitignore`에 추가하거나 Git LFS를 사용하세요.

3. **덤프 파일 업데이트**: 로컬 데이터가 변경되면 다시 덤프를 생성하여 `init_data.sql`을 업데이트하세요.

## 🔄 덤프 파일 업데이트

로컬 데이터가 변경된 경우:

```bash
# 1. 새로운 덤프 생성
./scripts/dump_local_db.sh

# 2. Git에 커밋
git add scripts/init_data.sql
git commit -m "Update initial database dump"
git push
```

## 📝 덤프 파일 형식

- **데이터만 포함**: 스키마는 마이그레이션으로 관리되므로 데이터만 덤프합니다
- **INSERT 문 형식**: `--inserts --column-inserts` 옵션으로 안전하게 저장
- **자동 실행**: Docker Compose 실행 시 자동으로 로드됩니다

