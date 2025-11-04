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

echo "Starting application..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000

