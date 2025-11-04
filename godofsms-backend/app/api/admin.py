from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.dependencies import get_current_user
from app.models import User
from app.cache import get_cache_stats, clear_all_cache, warm_up_cache
from app.security import SecurityConfig
from typing import Dict, Any
import psutil
import time
from datetime import datetime, timedelta
import logging

router = APIRouter(prefix="/admin", tags=["관리자"])

logger = logging.getLogger(__name__)

@router.get("/health")
async def admin_health_check():
    """관리자용 헬스 체크"""
    try:
        # 시스템 리소스 상태 확인
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # 데이터베이스 연결 상태 확인
        db_status = "healthy"
        try:
            # 간단한 DB 쿼리로 연결 상태 확인
            from app.database import SessionLocal
            db = SessionLocal()
            db.execute("SELECT 1")
            db.close()
        except Exception as e:
            db_status = f"error: {str(e)}"
        
        # Redis 연결 상태 확인
        redis_status = "healthy"
        try:
            from app.cache import redis_client
            redis_client.ping()
        except Exception as e:
            redis_status = f"error: {str(e)}"
        
        return {
            "status": "healthy",
            "timestamp": datetime.utcnow().isoformat(),
            "system": {
                "cpu_percent": cpu_percent,
                "memory_percent": memory.percent,
                "disk_percent": disk.percent,
                "uptime": time.time() - psutil.boot_time()
            },
            "services": {
                "database": db_status,
                "redis": redis_status
            }
        }
    except Exception as e:
        logger.error(f"Health check failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Health check failed: {str(e)}"
        )

@router.get("/stats")
async def get_system_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """시스템 통계 조회 (관리자만)"""
    
    # 관리자 권한 확인
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자만 접근할 수 있습니다."
        )
    
    try:
        # 시스템 리소스 통계
        system_stats = {
            "cpu": {
                "percent": psutil.cpu_percent(interval=1),
                "count": psutil.cpu_count(),
                "freq": psutil.cpu_freq()._asdict() if psutil.cpu_freq() else None
            },
            "memory": {
                "total": psutil.virtual_memory().total,
                "available": psutil.virtual_memory().available,
                "percent": psutil.virtual_memory().percent,
                "used": psutil.virtual_memory().used
            },
            "disk": {
                "total": psutil.disk_usage('/').total,
                "used": psutil.disk_usage('/').used,
                "free": psutil.disk_usage('/').free,
                "percent": psutil.disk_usage('/').percent
            },
            "network": {
                "bytes_sent": psutil.net_io_counters().bytes_sent,
                "bytes_recv": psutil.net_io_counters().bytes_recv,
                "packets_sent": psutil.net_io_counters().packets_sent,
                "packets_recv": psutil.net_io_counters().packets_recv
            }
        }
        
        # 캐시 통계
        cache_stats = get_cache_stats()
        
        # 데이터베이스 통계
        db_stats = {
            "total_users": db.query(User).count(),
            "active_users": db.query(User).filter(User.is_active == True).count(),
            "customers": db.query(User).filter(User.user_type == "customer").count(),
            "shamans": db.query(User).filter(User.user_type == "shaman").count()
        }
        
        return {
            "success": True,
            "data": {
                "system": system_stats,
                "cache": cache_stats,
                "database": db_stats,
                "timestamp": datetime.utcnow().isoformat()
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get system stats: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get system stats: {str(e)}"
        )

@router.post("/cache/clear")
async def clear_cache(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """캐시 초기화 (관리자만)"""
    
    # 관리자 권한 확인
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자만 접근할 수 있습니다."
        )
    
    try:
        success = clear_all_cache()
        
        if success:
            logger.info(f"Cache cleared by admin: {current_user.id}")
            return {
                "success": True,
                "message": "캐시가 성공적으로 초기화되었습니다."
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="캐시 초기화에 실패했습니다."
            )
            
    except Exception as e:
        logger.error(f"Failed to clear cache: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"캐시 초기화 실패: {str(e)}"
        )

@router.post("/cache/warmup")
async def warmup_cache(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """캐시 워밍업 (관리자만)"""
    
    # 관리자 권한 확인
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자만 접근할 수 있습니다."
        )
    
    try:
        await warm_up_cache()
        
        logger.info(f"Cache warm-up completed by admin: {current_user.id}")
        return {
            "success": True,
            "message": "캐시 워밍업이 완료되었습니다."
        }
        
    except Exception as e:
        logger.error(f"Failed to warm up cache: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"캐시 워밍업 실패: {str(e)}"
        )

@router.get("/logs")
async def get_logs(
    lines: int = 100,
    level: str = "INFO",
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """로그 조회 (관리자만)"""
    
    # 관리자 권한 확인
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자만 접근할 수 있습니다."
        )
    
    try:
        import os
        
        log_file = "logs/app.log"
        if not os.path.exists(log_file):
            return {
                "success": True,
                "data": {
                    "logs": [],
                    "message": "로그 파일이 존재하지 않습니다."
                }
            }
        
        # 로그 파일에서 마지막 N줄 읽기
        with open(log_file, 'r', encoding='utf-8') as f:
            all_lines = f.readlines()
            recent_lines = all_lines[-lines:] if len(all_lines) > lines else all_lines
        
        # 레벨 필터링
        filtered_lines = []
        for line in recent_lines:
            if level.upper() in line.upper():
                filtered_lines.append(line.strip())
        
        return {
            "success": True,
            "data": {
                "logs": filtered_lines,
                "total_lines": len(filtered_lines),
                "level": level
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get logs: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"로그 조회 실패: {str(e)}"
        )

@router.get("/security/config")
async def get_security_config(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """보안 설정 조회 (관리자만)"""
    
    # 관리자 권한 확인
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자만 접근할 수 있습니다."
        )
    
    return {
        "success": True,
        "data": {
            "rate_limit_per_minute": SecurityConfig.RATE_LIMIT_PER_MINUTE,
            "rate_limit_per_hour": SecurityConfig.RATE_LIMIT_PER_HOUR,
            "allowed_origins": SecurityConfig.ALLOWED_ORIGINS,
            "trusted_hosts": SecurityConfig.TRUSTED_HOSTS,
            "security_headers": SecurityConfig.SECURITY_HEADERS
        }
    }

@router.get("/performance")
async def get_performance_metrics(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """성능 메트릭 조회 (관리자만)"""
    
    # 관리자 권한 확인
    if current_user.user_type != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="관리자만 접근할 수 있습니다."
        )
    
    try:
        # 시스템 성능 메트릭
        cpu_percent = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # 네트워크 통계
        net_io = psutil.net_io_counters()
        
        # 프로세스 정보
        process = psutil.Process()
        process_info = {
            "pid": process.pid,
            "memory_percent": process.memory_percent(),
            "cpu_percent": process.cpu_percent(),
            "num_threads": process.num_threads(),
            "create_time": process.create_time()
        }
        
        return {
            "success": True,
            "data": {
                "system": {
                    "cpu_percent": cpu_percent,
                    "memory_percent": memory.percent,
                    "disk_percent": disk.percent,
                    "uptime": time.time() - psutil.boot_time()
                },
                "network": {
                    "bytes_sent": net_io.bytes_sent,
                    "bytes_recv": net_io.bytes_recv,
                    "packets_sent": net_io.packets_sent,
                    "packets_recv": net_io.packets_recv
                },
                "process": process_info,
                "timestamp": datetime.utcnow().isoformat()
            }
        }
        
    except Exception as e:
        logger.error(f"Failed to get performance metrics: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"성능 메트릭 조회 실패: {str(e)}"
        )
