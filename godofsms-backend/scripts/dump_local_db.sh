#!/bin/bash
# 로컬 데이터베이스 덤프 생성 스크립트

# 환경 변수에서 DATABASE_URL 읽기 또는 기본값 사용
DATABASE_URL=${DATABASE_URL:-"postgresql://godofsms:password@localhost:5432/godofsms"}

# DATABASE_URL 파싱
# postgresql://user:pass@host:port/dbname 형식
if [[ $DATABASE_URL =~ postgresql://([^:]+):([^@]+)@([^:]+):([^/]+)/(.+) ]]; then
    DB_USER="${BASH_REMATCH[1]}"
    DB_PASS="${BASH_REMATCH[2]}"
    DB_HOST="${BASH_REMATCH[3]}"
    DB_PORT="${BASH_REMATCH[4]}"
    DB_NAME="${BASH_REMATCH[5]}"
else
    echo "DATABASE_URL 형식이 올바르지 않습니다: $DATABASE_URL"
    exit 1
fi

# 덤프 파일 경로
DUMP_FILE="$(dirname "$0")/init_data.sql"

echo "데이터베이스 덤프를 생성합니다..."
echo "연결 정보: $DB_HOST:$DB_PORT/$DB_NAME"
echo "출력 파일: $DUMP_FILE"

# PGPASSWORD 환경 변수 설정하여 비밀번호 입력 없이 덤프
export PGPASSWORD="$DB_PASS"

# 데이터만 덤프 (스키마 제외, --data-only)
# --inserts 옵션으로 INSERT 문 형태로 저장
# --column-inserts로 컬럼명 포함하여 안전하게 저장
# --clean과 --data-only는 함께 사용할 수 없으므로 제거
pg_dump -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
    --data-only \
    --inserts \
    --column-inserts \
    --no-owner \
    --no-privileges \
    -f "$DUMP_FILE"

if [ $? -eq 0 ]; then
    echo "✅ 덤프 생성 완료: $DUMP_FILE"
    echo "📊 파일 크기: $(du -h "$DUMP_FILE" | cut -f1)"
else
    echo "❌ 덤프 생성 실패"
    exit 1
fi

# PGPASSWORD 제거
unset PGPASSWORD

