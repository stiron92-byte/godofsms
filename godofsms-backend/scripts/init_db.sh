#!/bin/bash
set -e

echo "Waiting for database to be ready..."
# PostgreSQL이 준비될 때까지 대기
until pg_isready -h db -p 5432 -U godofsms; do
  echo "Database is unavailable - sleeping"
  sleep 1
done

echo "Database is ready!"

# 마이그레이션 실행
echo "Running database migrations..."
alembic upgrade head

echo "Database initialization complete!"

