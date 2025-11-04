from fastapi import FastAPI, Request, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import time
import logging
from typing import Dict, Any, Optional
import os
import jwt
from passlib.context import CryptContext
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User

# Rate Limiter 설정
limiter = Limiter(key_func=get_remote_address)

# JWT 설정
SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key-here")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30
REFRESH_TOKEN_EXPIRE_DAYS = 7

# 비밀번호 해싱
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# JWT 토큰 생성
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def create_refresh_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

# 비밀번호 해싱
def get_password_hash(password: str):
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str):
    return pwd_context.verify(plain_password, hashed_password)

# JWT 토큰 검증
def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None

# 현재 사용자 가져오기
def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(HTTPBearer()), db: Session = Depends(get_db)):
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user

# 로깅 설정
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

# 보안 설정
class SecurityConfig:
    # Rate Limiting 설정
    RATE_LIMIT_PER_MINUTE = 60
    RATE_LIMIT_PER_HOUR = 1000
    
    # CORS 설정
    ALLOWED_ORIGINS = [
        "http://localhost:3000",
        "http://localhost:8081",
        "https://yourdomain.com"
    ]
    
    # Trusted Hosts 설정
    TRUSTED_HOSTS = [
        "localhost",
        "127.0.0.1",
        "yourdomain.com"
    ]
    
    # 보안 헤더 설정
    SECURITY_HEADERS = {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-XSS-Protection": "1; mode=block",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
        "Referrer-Policy": "strict-origin-when-cross-origin"
    }

def create_app() -> FastAPI:
    """FastAPI 앱 생성 및 미들웨어 설정"""
    
    app = FastAPI(
        title="천신만신 백엔드 API",
        description="점술 상담 플랫폼 백엔드 API",
        version="1.0.0",
        docs_url="/docs",
        redoc_url="/redoc",
        openapi_url="/openapi.json"
    )
    
    # Rate Limiter 설정
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
    
    # 보안 미들웨어 추가
    setup_security_middleware(app)
    
    # 성능 미들웨어 추가
    setup_performance_middleware(app)
    
    # 로깅 미들웨어 추가
    setup_logging_middleware(app)
    
    return app

def setup_security_middleware(app: FastAPI):
    """보안 미들웨어 설정"""
    
    # CORS 미들웨어
    app.add_middleware(
        CORSMiddleware,
        allow_origins=SecurityConfig.ALLOWED_ORIGINS,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allow_headers=["*"],
    )
    
    # Trusted Host 미들웨어
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=SecurityConfig.TRUSTED_HOSTS
    )
    
    # 보안 헤더 미들웨어
    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        
        for header, value in SecurityConfig.SECURITY_HEADERS.items():
            response.headers[header] = value
        
        return response

def setup_performance_middleware(app: FastAPI):
    """성능 최적화 미들웨어 설정"""
    
    # GZip 압축 미들웨어
    app.add_middleware(GZipMiddleware, minimum_size=1000)
    
    # 응답 시간 측정 미들웨어
    @app.middleware("http")
    async def add_process_time_header(request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        
        response.headers["X-Process-Time"] = str(process_time)
        
        # 느린 요청 로깅
        if process_time > 1.0:  # 1초 이상
            logger.warning(f"Slow request: {request.method} {request.url} took {process_time:.2f}s")
        
        return response

def setup_logging_middleware(app: FastAPI):
    """로깅 미들웨어 설정"""
    
    @app.middleware("http")
    async def log_requests(request: Request, call_next):
        # 요청 시작 로깅
        start_time = time.time()
        
        logger.info(f"Request started: {request.method} {request.url}")
        
        # 요청 처리
        response = await call_next(request)
        
        # 요청 완료 로깅
        process_time = time.time() - start_time
        
        logger.info(
            f"Request completed: {request.method} {request.url} "
            f"Status: {response.status_code} Time: {process_time:.2f}s"
        )
        
        return response

# Rate Limiting 데코레이터
def rate_limit(requests_per_minute: int = 60):
    """Rate Limiting 데코레이터"""
    return limiter.limit(f"{requests_per_minute}/minute")

def rate_limit_hourly(requests_per_hour: int = 1000):
    """시간당 Rate Limiting 데코레이터"""
    return limiter.limit(f"{requests_per_hour}/hour")

# 보안 유틸리티 함수
class SecurityUtils:
    @staticmethod
    def validate_input(data: Dict[str, Any]) -> bool:
        """입력 데이터 검증"""
        # SQL Injection 방지
        dangerous_patterns = [
            "'; DROP TABLE",
            "UNION SELECT",
            "INSERT INTO",
            "DELETE FROM",
            "UPDATE SET",
            "<script>",
            "javascript:",
            "onload=",
            "onerror="
        ]
        
        for key, value in data.items():
            if isinstance(value, str):
                for pattern in dangerous_patterns:
                    if pattern.lower() in value.lower():
                        return False
        
        return True
    
    @staticmethod
    def sanitize_input(data: Dict[str, Any]) -> Dict[str, Any]:
        """입력 데이터 정화"""
        sanitized = {}
        
        for key, value in data.items():
            if isinstance(value, str):
                # HTML 태그 제거
                import re
                sanitized[key] = re.sub(r'<[^>]+>', '', value)
                # 특수 문자 이스케이프
                sanitized[key] = sanitized[key].replace("'", "''")
            else:
                sanitized[key] = value
        
        return sanitized
    
    @staticmethod
    def check_file_upload_security(file_content: bytes, file_name: str) -> bool:
        """파일 업로드 보안 검사"""
        # 파일 크기 제한 (10MB)
        if len(file_content) > 10 * 1024 * 1024:
            return False
        
        # 파일 확장자 검사
        allowed_extensions = ['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.mp3', '.wav']
        file_ext = os.path.splitext(file_name)[1].lower()
        
        if file_ext not in allowed_extensions:
            return False
        
        # 파일 시그니처 검사
        file_signatures = {
            b'\xFF\xD8\xFF': '.jpg',
            b'\x89PNG\r\n\x1a\n': '.png',
            b'GIF87a': '.gif',
            b'GIF89a': '.gif',
            b'%PDF': '.pdf'
        }
        
        for signature, ext in file_signatures.items():
            if file_content.startswith(signature):
                return file_ext == ext
        
        return True

# 에러 핸들러 함수들 (main.py에서 등록할 때 사용)
def get_http_exception_handler():
    """HTTP 예외 핸들러 함수 반환"""
    async def http_exception_handler(request: Request, exc: HTTPException):
        """HTTP 예외 핸들러"""
        logger.error(f"HTTP Exception: {exc.status_code} - {exc.detail}")
        
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "message": exc.detail,
                "error_code": f"HTTP_{exc.status_code}"
            }
        )
    return http_exception_handler

def get_general_exception_handler():
    """일반 예외 핸들러 함수 반환"""
    async def general_exception_handler(request: Request, exc: Exception):
        """일반 예외 핸들러"""
        logger.error(f"Unhandled Exception: {str(exc)}", exc_info=True)
        
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "message": "내부 서버 오류가 발생했습니다.",
                "error_code": "INTERNAL_ERROR"
            }
        )
    return general_exception_handler

# 헬스 체크 엔드포인트 함수
async def health_check():
    """헬스 체크"""
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "version": "1.0.0"
    }

# 시스템 정보 엔드포인트 함수
async def system_info():
    """시스템 정보"""
    import psutil
    
    return {
        "cpu_percent": psutil.cpu_percent(),
        "memory_percent": psutil.virtual_memory().percent,
        "disk_percent": psutil.disk_usage('/').percent,
        "uptime": time.time() - psutil.boot_time()
    }

# 보안 설정 함수 (main.py에서 등록할 때 사용)
def get_security_config():
    """보안 설정 정보 반환"""
    return {
        "rate_limit_per_minute": SecurityConfig.RATE_LIMIT_PER_MINUTE,
        "rate_limit_per_hour": SecurityConfig.RATE_LIMIT_PER_HOUR,
        "allowed_origins": SecurityConfig.ALLOWED_ORIGINS,
        "trusted_hosts": SecurityConfig.TRUSTED_HOSTS
    }
