FROM python:3.11-slim

# 작업 디렉토리 설정
WORKDIR /app

# 시스템 패키지 업데이트 및 필요한 패키지 설치
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Python 의존성 설치
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 애플리케이션 코드 복사
COPY app/ ./app/
COPY alembic/ ./alembic/
COPY alembic.ini .
COPY download_images.py .
COPY static/ ./static/
COPY scripts/ ./scripts/

# 스크립트 실행 권한 부여
RUN chmod +x ./scripts/*.sh ./scripts/*.py

# 비루트 사용자 생성
RUN useradd --create-home --shell /bin/bash app \
    && chown -R app:app /app
USER app

# 포트 노출
EXPOSE 8000

# 애플리케이션 실행 (마이그레이션 포함)
CMD ["./scripts/start.sh"]
