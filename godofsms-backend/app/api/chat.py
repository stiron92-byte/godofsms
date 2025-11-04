from fastapi import APIRouter, Depends, HTTPException, status, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Message, Consultation
from app.schemas import MessageCreate, MessageResponse
from app.dependencies import get_current_user
from typing import Dict, List
from uuid import UUID
from datetime import datetime
import json
import asyncio

router = APIRouter(prefix="/chat", tags=["실시간 채팅"])

# WebSocket 연결 관리
class ConnectionManager:
    def __init__(self):
        # 활성 연결: {room_id: {user_id: websocket}}
        self.active_connections: Dict[str, Dict[str, WebSocket]] = {}
        # 사용자별 연결: {user_id: websocket}
        self.user_connections: Dict[str, WebSocket] = {}

    async def connect(self, websocket: WebSocket, room_id: str, user_id: str):
        """WebSocket 연결"""
        await websocket.accept()
        
        # 방별 연결 관리
        if room_id not in self.active_connections:
            self.active_connections[room_id] = {}
        self.active_connections[room_id][user_id] = websocket
        
        # 사용자별 연결 관리
        self.user_connections[user_id] = websocket
        
        # 다른 사용자들에게 입장 알림
        await self.broadcast_to_room(room_id, {
            "type": "user_joined",
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        }, exclude_user=user_id)

    def disconnect(self, room_id: str, user_id: str):
        """WebSocket 연결 해제"""
        if room_id in self.active_connections and user_id in self.active_connections[room_id]:
            del self.active_connections[room_id][user_id]
            
        if user_id in self.user_connections:
            del self.user_connections[user_id]

    async def send_personal_message(self, message: dict, user_id: str):
        """특정 사용자에게 메시지 전송"""
        if user_id in self.user_connections:
            websocket = self.user_connections[user_id]
            try:
                await websocket.send_text(json.dumps(message))
            except:
                # 연결이 끊어진 경우 정리
                self.disconnect_by_user_id(user_id)

    async def broadcast_to_room(self, room_id: str, message: dict, exclude_user: str = None):
        """방 내 모든 사용자에게 메시지 브로드캐스트"""
        if room_id in self.active_connections:
            for user_id, websocket in self.active_connections[room_id].items():
                if exclude_user and user_id == exclude_user:
                    continue
                try:
                    await websocket.send_text(json.dumps(message))
                except:
                    # 연결이 끊어진 경우 정리
                    self.disconnect(room_id, user_id)

    def disconnect_by_user_id(self, user_id: str):
        """사용자 ID로 연결 해제"""
        # 모든 방에서 해당 사용자 제거
        for room_id in list(self.active_connections.keys()):
            if user_id in self.active_connections[room_id]:
                del self.active_connections[room_id][user_id]
                # 방이 비어있으면 제거
                if not self.active_connections[room_id]:
                    del self.active_connections[room_id]
        
        # 사용자 연결 제거
        if user_id in self.user_connections:
            del self.user_connections[user_id]

manager = ConnectionManager()

@router.websocket("/rooms/{consultation_id}/ws")
async def websocket_endpoint(
    websocket: WebSocket,
    consultation_id: str,
    token: str = None
):
    """WebSocket 채팅방 연결"""
    
    # 토큰 검증 (실제로는 JWT 검증 로직 필요)
    if not token:
        await websocket.close(code=1008, reason="토큰이 필요합니다")
        return
    
    # 사용자 인증 (간단한 예시)
    # 실제로는 JWT 토큰을 검증하여 사용자 정보를 가져와야 함
    user_id = "user_123"  # 임시 사용자 ID
    
    try:
        await manager.connect(websocket, consultation_id, user_id)
        
        # 메시지 수신 대기
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # 메시지 처리
            await handle_message(consultation_id, user_id, message_data)
            
    except WebSocketDisconnect:
        manager.disconnect(consultation_id, user_id)
        # 다른 사용자들에게 퇴장 알림
        await manager.broadcast_to_room(consultation_id, {
            "type": "user_left",
            "user_id": user_id,
            "timestamp": datetime.utcnow().isoformat()
        })

async def handle_message(consultation_id: str, user_id: str, message_data: dict):
    """메시지 처리"""
    message_type = message_data.get("type", "message")
    
    if message_type == "message":
        # 텍스트 메시지 처리
        content = message_data.get("content", "")
        message_type_enum = message_data.get("message_type", "text")
        
        # 데이터베이스에 메시지 저장
        # 실제로는 데이터베이스 세션을 사용해야 함
        message = {
            "id": str(UUID()),
            "consultation_id": consultation_id,
            "sender_id": user_id,
            "sender_type": "user",  # 실제로는 사용자 타입 확인 필요
            "content": content,
            "message_type": message_type_enum,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # 방 내 모든 사용자에게 메시지 브로드캐스트
        await manager.broadcast_to_room(consultation_id, {
            "type": "message",
            "data": message
        })
        
    elif message_type == "typing":
        # 타이핑 상태 전송
        await manager.broadcast_to_room(consultation_id, {
            "type": "typing",
            "user_id": user_id,
            "is_typing": message_data.get("is_typing", False)
        }, exclude_user=user_id)

@router.post("/rooms/{consultation_id}/join")
async def join_chat_room(
    consultation_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """채팅방 입장"""
    
    # 상담 조회 및 권한 확인
    consultation = db.query(Consultation).filter(Consultation.id == consultation_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인 (상담 참여자만 입장 가능)
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 참여자 정보 조회
    participants = []
    for user_id in [consultation.user_id, consultation.teacher_id]:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            participants.append({
                "id": str(user.id),
                "name": user.name,
                "type": "customer" if user.user_type == "customer" else "teacher"
            })
    
    return {
        "success": True,
        "data": {
            "room_id": str(consultation_id),
            "consultation_id": str(consultation_id),
            "participants": participants
        }
    }

@router.post("/rooms/{room_id}/messages")
async def send_message(
    room_id: UUID,
    message_data: MessageCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """메시지 전송"""
    
    # 상담 조회 및 권한 확인
    consultation = db.query(Consultation).filter(Consultation.id == room_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 메시지 생성
    message = Message(
        consultation_id=room_id,
        sender_id=current_user.id,
        sender_type="user" if current_user.user_type == "customer" else "teacher",
        content=message_data.content,
        message_type=message_data.message_type
    )
    
    db.add(message)
    db.commit()
    db.refresh(message)
    
    # WebSocket으로 실시간 전송
    await manager.broadcast_to_room(str(room_id), {
        "type": "message",
        "data": {
            "id": str(message.id),
            "consultation_id": str(message.consultation_id),
            "sender_id": str(message.sender_id),
            "sender_type": message.sender_type,
            "content": message.content,
            "message_type": message.message_type,
            "is_read": message.is_read,
            "timestamp": message.created_at.isoformat()
        }
    })
    
    return {
        "success": True,
        "data": {
            "message_id": str(message.id),
            "room_id": str(room_id),
            "sender_id": str(current_user.id),
            "content": message.content,
            "message_type": message.message_type,
            "timestamp": message.created_at.isoformat()
        }
    }

@router.get("/rooms/{room_id}/messages")
async def get_messages(
    room_id: UUID,
    page: int = 1,
    limit: int = 50,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """메시지 조회"""
    
    # 상담 조회 및 권한 확인
    consultation = db.query(Consultation).filter(Consultation.id == room_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 메시지 조회
    offset = (page - 1) * limit
    messages = db.query(Message).filter(
        Message.consultation_id == room_id
    ).order_by(Message.created_at.desc()).offset(offset).limit(limit).all()
    
    # 응답 데이터 구성
    messages_data = []
    for message in messages:
        sender = db.query(User).filter(User.id == message.sender_id).first()
        messages_data.append({
            "id": str(message.id),
            "sender_id": str(message.sender_id),
            "sender_name": sender.name if sender else "알 수 없음",
            "sender_type": message.sender_type,
            "content": message.content,
            "message_type": message.message_type,
            "is_read": message.is_read,
            "timestamp": message.created_at.isoformat()
        })
    
    return {
        "success": True,
        "data": {
            "messages": list(reversed(messages_data)),  # 시간순으로 정렬
            "pagination": {
                "current_page": page,
                "limit": limit,
                "has_more": len(messages) == limit
            }
        }
    }

@router.put("/messages/{message_id}/read")
async def mark_message_as_read(
    message_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """메시지 읽음 처리"""
    
    # 메시지 조회
    message = db.query(Message).filter(Message.id == message_id).first()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="메시지를 찾을 수 없습니다."
        )
    
    # 권한 확인 (본인이 받은 메시지만 읽음 처리 가능)
    if message.sender_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="본인이 보낸 메시지는 읽음 처리할 수 없습니다."
        )
    
    # 상담 참여자 확인
    consultation = db.query(Consultation).filter(Consultation.id == message.consultation_id).first()
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 읽음 처리
    message.is_read = True
    db.commit()
    
    return {
        "success": True,
        "message": "메시지가 읽음 처리되었습니다."
    }

@router.get("/rooms/{room_id}/participants")
async def get_room_participants(
    room_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """채팅방 참여자 조회"""
    
    # 상담 조회 및 권한 확인
    consultation = db.query(Consultation).filter(Consultation.id == room_id).first()
    
    if not consultation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="상담을 찾을 수 없습니다."
        )
    
    # 권한 확인
    if current_user.id not in [consultation.user_id, consultation.teacher_id]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="권한이 없습니다."
        )
    
    # 참여자 정보 조회
    participants = []
    for user_id in [consultation.user_id, consultation.teacher_id]:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            # 온라인 상태 확인 (WebSocket 연결 여부)
            is_online = str(user_id) in manager.user_connections
            
            participants.append({
                "id": str(user.id),
                "name": user.name,
                "type": "customer" if user.user_type == "customer" else "teacher",
                "profile_image": user.profile_image_url,
                "is_online": is_online
            })
    
    return {
        "success": True,
        "data": {
            "participants": participants
        }
    }
