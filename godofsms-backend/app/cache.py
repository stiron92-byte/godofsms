from functools import wraps
from typing import Any, Callable, Optional
import redis
import json
import hashlib
import time
from app.config import settings

# Redis 클라이언트 설정
redis_client = redis.Redis(
    host=getattr(settings, 'REDIS_HOST', 'localhost'),
    port=getattr(settings, 'REDIS_PORT', 6379),
    db=getattr(settings, 'REDIS_DB', 0),
    decode_responses=True
)

class CacheManager:
    """캐시 관리자"""
    
    def __init__(self):
        self.redis_client = redis_client
        self.default_ttl = 300  # 5분 기본 TTL
    
    def generate_cache_key(self, prefix: str, *args, **kwargs) -> str:
        """캐시 키 생성"""
        key_data = {
            'args': args,
            'kwargs': kwargs
        }
        key_string = json.dumps(key_data, sort_keys=True)
        key_hash = hashlib.md5(key_string.encode()).hexdigest()
        return f"{prefix}:{key_hash}"
    
    def get(self, key: str) -> Optional[Any]:
        """캐시에서 데이터 조회"""
        try:
            cached_data = self.redis_client.get(key)
            if cached_data:
                return json.loads(cached_data)
            return None
        except Exception as e:
            print(f"Cache get error: {e}")
            return None
    
    def set(self, key: str, data: Any, ttl: int = None) -> bool:
        """캐시에 데이터 저장"""
        try:
            if ttl is None:
                ttl = self.default_ttl
            
            serialized_data = json.dumps(data, default=str)
            return self.redis_client.setex(key, ttl, serialized_data)
        except Exception as e:
            print(f"Cache set error: {e}")
            return False
    
    def delete(self, key: str) -> bool:
        """캐시에서 데이터 삭제"""
        try:
            return bool(self.redis_client.delete(key))
        except Exception as e:
            print(f"Cache delete error: {e}")
            return False
    
    def delete_pattern(self, pattern: str) -> int:
        """패턴에 맞는 캐시 삭제"""
        try:
            keys = self.redis_client.keys(pattern)
            if keys:
                return self.redis_client.delete(*keys)
            return 0
        except Exception as e:
            print(f"Cache delete pattern error: {e}")
            return 0
    
    def exists(self, key: str) -> bool:
        """캐시 키 존재 여부 확인"""
        try:
            return bool(self.redis_client.exists(key))
        except Exception as e:
            print(f"Cache exists error: {e}")
            return False

# 전역 캐시 매니저 인스턴스
cache_manager = CacheManager()

def cache_result(prefix: str, ttl: int = 300, key_func: Callable = None):
    """함수 결과 캐싱 데코레이터"""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def async_wrapper(*args, **kwargs):
            # 캐시 키 생성
            if key_func:
                cache_key = key_func(*args, **kwargs)
            else:
                cache_key = cache_manager.generate_cache_key(prefix, *args, **kwargs)
            
            # 캐시에서 조회
            cached_result = cache_manager.get(cache_key)
            if cached_result is not None:
                return cached_result
            
            # 함수 실행
            if asyncio.iscoroutinefunction(func):
                result = await func(*args, **kwargs)
            else:
                result = func(*args, **kwargs)
            
            # 결과 캐싱
            cache_manager.set(cache_key, result, ttl)
            
            return result
        
        @wraps(func)
        def sync_wrapper(*args, **kwargs):
            # 캐시 키 생성
            if key_func:
                cache_key = key_func(*args, **kwargs)
            else:
                cache_key = cache_manager.generate_cache_key(prefix, *args, **kwargs)
            
            # 캐시에서 조회
            cached_result = cache_manager.get(cache_key)
            if cached_result is not None:
                return cached_result
            
            # 함수 실행
            result = func(*args, **kwargs)
            
            # 결과 캐싱
            cache_manager.set(cache_key, result, ttl)
            
            return result
        
        return async_wrapper if asyncio.iscoroutinefunction(func) else sync_wrapper
    
    return decorator

def invalidate_cache(pattern: str):
    """캐시 무효화 데코레이터"""
    def decorator(func: Callable) -> Callable:
        @wraps(func)
        async def async_wrapper(*args, **kwargs):
            result = await func(*args, **kwargs)
            cache_manager.delete_pattern(pattern)
            return result
        
        @wraps(func)
        def sync_wrapper(*args, **kwargs):
            result = func(*args, **kwargs)
            cache_manager.delete_pattern(pattern)
            return result
        
        return async_wrapper if asyncio.iscoroutinefunction(func) else sync_wrapper
    
    return decorator

# 특정 캐시 패턴들
class CachePatterns:
    USER_PROFILE = "user:profile:*"
    TEACHER_LIST = "teacher:list:*"
    TEACHER_DETAIL = "teacher:detail:*"
    SCHEDULE_LIST = "schedule:list:*"
    CONSULTATION_LIST = "consultation:list:*"
    REVIEW_LIST = "review:list:*"
    PAYMENT_LIST = "payment:list:*"
    SETTLEMENT_LIST = "settlement:list:*"

# 캐시 유틸리티 함수들
def cache_user_profile(user_id: str):
    """사용자 프로필 캐시"""
    return f"user:profile:{user_id}"

def cache_teacher_list(filters: dict):
    """점술사 목록 캐시"""
    filter_str = json.dumps(filters, sort_keys=True)
    filter_hash = hashlib.md5(filter_str.encode()).hexdigest()
    return f"teacher:list:{filter_hash}"

def cache_teacher_detail(teacher_id: str):
    """점술사 상세 정보 캐시"""
    return f"teacher:detail:{teacher_id}"

def cache_schedule_list(teacher_id: str, date_range: str):
    """스케줄 목록 캐시"""
    return f"schedule:list:{teacher_id}:{date_range}"

def cache_consultation_list(user_id: str, filters: dict):
    """상담 목록 캐시"""
    filter_str = json.dumps(filters, sort_keys=True)
    filter_hash = hashlib.md5(filter_str.encode()).hexdigest()
    return f"consultation:list:{user_id}:{filter_hash}"

def cache_review_list(teacher_id: str, filters: dict):
    """리뷰 목록 캐시"""
    filter_str = json.dumps(filters, sort_keys=True)
    filter_hash = hashlib.md5(filter_str.encode()).hexdigest()
    return f"review:list:{teacher_id}:{filter_hash}"

def cache_payment_list(user_id: str, filters: dict):
    """결제 목록 캐시"""
    filter_str = json.dumps(filters, sort_keys=True)
    filter_hash = hashlib.md5(filter_str.encode()).hexdigest()
    return f"payment:list:{user_id}:{filter_hash}"

def cache_settlement_list(teacher_id: str, filters: dict):
    """정산 목록 캐시"""
    filter_str = json.dumps(filters, sort_keys=True)
    filter_hash = hashlib.md5(filter_str.encode()).hexdigest()
    return f"settlement:list:{teacher_id}:{filter_hash}"

# 캐시 통계
def get_cache_stats() -> dict:
    """캐시 통계 조회"""
    try:
        info = redis_client.info()
        return {
            "used_memory": info.get("used_memory_human"),
            "connected_clients": info.get("connected_clients"),
            "total_commands_processed": info.get("total_commands_processed"),
            "keyspace_hits": info.get("keyspace_hits"),
            "keyspace_misses": info.get("keyspace_misses"),
            "hit_rate": info.get("keyspace_hits", 0) / max(info.get("keyspace_hits", 0) + info.get("keyspace_misses", 0), 1)
        }
    except Exception as e:
        return {"error": str(e)}

# 캐시 초기화
def clear_all_cache():
    """모든 캐시 삭제"""
    try:
        redis_client.flushdb()
        return True
    except Exception as e:
        print(f"Clear cache error: {e}")
        return False

# 캐시 워밍업
async def warm_up_cache():
    """캐시 워밍업"""
    try:
        # 자주 사용되는 데이터들을 미리 캐싱
        from app.api.teachers import get_teachers
        from app.api.schedules import get_teacher_schedules
        
        # 인기 점술사 목록 캐싱
        await get_teachers(page=1, limit=10)
        
        # 오늘의 스케줄 캐싱
        today = datetime.now().strftime("%Y-%m-%d")
        await get_teacher_schedules(teacher_id="popular", date=today)
        
        print("Cache warm-up completed")
    except Exception as e:
        print(f"Cache warm-up error: {e}")

# 필요한 import 추가
import asyncio
from datetime import datetime
