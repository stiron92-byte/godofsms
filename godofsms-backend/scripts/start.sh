#!/bin/bash
set -e

echo "Waiting for database to be ready..."
# PostgreSQL이 준비될 때까지 대기 (psycopg2를 사용)
python << EOF
import time
import psycopg2
import sys

max_retries = 30
retry_count = 0

while retry_count < max_retries:
    try:
        conn = psycopg2.connect(
            host="db",
            port=5432,
            user="godofsms",
            password="password",
            database="godofsms",
            connect_timeout=5
        )
        conn.close()
        print("Database is ready!")
        sys.exit(0)
    except psycopg2.OperationalError:
        retry_count += 1
        print(f"Database is unavailable - sleeping (attempt {retry_count}/{max_retries})")
        time.sleep(1)

print("Failed to connect to database after maximum retries")
sys.exit(1)
EOF

# 마이그레이션 실행
echo "Running database migrations..."
alembic upgrade head

# 초기 데이터 로드 (init_data.sql이 있는 경우)
if [ -f "scripts/init_data.sql" ]; then
    echo "Loading initial data from dump..."
    # 데이터가 이미 있는지 확인
    python << EOF
import psycopg2
import sys

try:
    conn = psycopg2.connect(
        host="db",
        port=5432,
        user="godofsms",
        password="password",
        database="godofsms"
    )
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM users")
    user_count = cursor.fetchone()[0]
    cursor.close()
    conn.close()
    
    if user_count == 0:
        print("No users found, will load initial data")
        sys.exit(0)
    else:
        print(f"Found {user_count} users, skipping initial data load")
        sys.exit(1)
except Exception as e:
    print(f"Error checking data: {e}")
    sys.exit(0)  # 에러가 있어도 데이터 로드 시도
EOF
    
    if [ $? -eq 0 ]; then
        # init_data.sql 실행
        export PGPASSWORD=password
        psql -h db -p 5432 -U godofsms -d godofsms -f scripts/init_data.sql
        unset PGPASSWORD
        
        if [ $? -eq 0 ]; then
            echo "✅ Initial data loaded successfully"
        else
            echo "⚠️  Warning: Failed to load initial data, but continuing..."
        fi
    else
        echo "Skipping initial data load (data already exists)"
    fi
else
    echo "⚠️  init_data.sql not found, skipping initial data load"
    # init_data.sql이 없으면 seed_data.py 실행 (fallback)
    echo "Trying seed_data.py as fallback..."
    python scripts/seed_data.py 2>/dev/null || echo "Seed data also unavailable"
fi

echo "Starting application..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000

