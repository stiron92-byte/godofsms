# 백엔드 API 명세서 - 천신만신 (GodOfSMS)

## 📋 프로젝트 개요

**프로젝트명**: 천신만신 (GodOfSMS)  
**앱 타입**: React Native 모바일 애플리케이션  
**주요 기능**: 전통 점술/상담 서비스 플랫폼  
**개발 환경**: React Native CLI (Expo 아님)  
**백엔드 기술 스택**: Python FastAPI + PostgreSQL  
**Node.js 버전**: >= 20  
**Python 버전**: >= 3.9  

## 🎯 앱 기능 분석

### 주요 화면 구성
1. **스플래시 화면** - 앱 시작 화면
2. **로그인 화면** - 사용자 인증
3. **홈 화면** - 메인 대시보드
4. **상담내역** - 상담 기록 관리
5. **점사** - 점술/상담 서비스
6. **마이페이지** - 사용자 정보 관리

### 핵심 기능
- **사용자 역할 구분**: 무당(점술사) / 고객(일반사용자)
- 사용자 인증 및 프로필 관리 (역할별)
- 점술사/고객 매칭 시스템
- 실시간 채팅 및 전화상담
- 스케줄 관리 시스템 (예약, 시간 관리)
- 결제 및 정산 시스템
- 리뷰 및 평점 시스템
- 상품/서비스 관리

## 🔗 필요한 API 엔드포인트

### 1. 인증 관련 API

#### 1.1 고객 회원가입
```
POST /api/auth/register/customer
Content-Type: application/json

{
  "phoneNumber": "010-1234-5678",
  "password": "password123",
  "name": "홍길동",
  "birthDate": "1990-01-01",
  "gender": "M" | "F",
  "userType": "customer"
}

Response:
{
  "success": true,
  "data": {
    "userId": "user_123",
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "user_123",
      "name": "홍길동",
      "phoneNumber": "010-1234-5678",
      "userType": "customer",
      "profileImage": "https://...",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

#### 1.2 무당(점술사) 회원가입
```
POST /api/auth/register/shaman
Content-Type: application/json

{
  "phoneNumber": "010-9876-5432",
  "password": "password123",
  "name": "김무당",
  "birthDate": "1985-05-15",
  "gender": "F",
  "userType": "shaman",
  "specialties": ["타로", "사주", "궁합"],
  "experience": 10,
  "description": "20년 경력의 전문 점술사입니다.",
  "pricePerMinute": 1000,
  "certification": "https://certification-url.com"
}

Response:
{
  "success": true,
  "data": {
    "userId": "shaman_123",
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "shaman_123",
      "name": "김무당",
      "phoneNumber": "010-9876-5432",
      "userType": "shaman",
      "specialties": ["타로", "사주", "궁합"],
      "experience": 10,
      "description": "20년 경력의 전문 점술사입니다.",
      "pricePerMinute": 1000,
      "isVerified": false,
      "verificationStatus": "pending",
      "profileImage": "https://...",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

#### 1.3 사용자 로그인 (역할 구분)
```
POST /api/auth/login
Content-Type: application/json

{
  "phoneNumber": "010-1234-5678",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "userId": "user_123",
    "accessToken": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": "user_123",
      "name": "홍길동",
      "phoneNumber": "010-1234-5678",
      "userType": "customer" | "shaman",
      "profileImage": "https://...",
      "isVerified": true,
      "verificationStatus": "approved" | "pending" | "rejected"
    }
  }
}
```

#### 1.3 토큰 갱신
```
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token_here"
}

Response:
{
  "success": true,
  "data": {
    "accessToken": "new_jwt_token_here",
    "refreshToken": "new_refresh_token_here"
  }
}
```

#### 1.4 로그아웃
```
POST /api/auth/logout
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "message": "로그아웃되었습니다."
}
```

### 2. 사용자 프로필 관리 API

#### 2.1 프로필 조회
```
GET /api/users/profile
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "홍길동",
    "phoneNumber": "010-1234-5678",
    "profileImage": "https://...",
    "birthDate": "1990-01-01",
    "gender": "M",
    "isVerified": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 2.2 프로필 수정
```
PUT /api/users/profile
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "name": "홍길동",
  "profileImage": "base64_image_data",
  "birthDate": "1990-01-01"
}

Response:
{
  "success": true,
  "data": {
    "id": "user_123",
    "name": "홍길동",
    "profileImage": "https://...",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 3. 점술사/상담사 관리 API

#### 3.1 점술사 목록 조회
```
GET /api/teachers?page=1&limit=20&category=tarot&sort=rating
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "teachers": [
      {
        "id": "teacher_123",
        "name": "김점술",
        "profileImage": "https://...",
        "specialties": ["타로", "사주"],
        "rating": 4.8,
        "reviewCount": 150,
        "pricePerMinute": 1000,
        "isOnline": true,
        "description": "20년 경력의 전문 점술사입니다."
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "totalItems": 200,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

#### 3.2 점술사 상세 정보
```
GET /api/teachers/{teacherId}
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "id": "teacher_123",
    "name": "김점술",
    "profileImage": "https://...",
    "specialties": ["타로", "사주", "궁합"],
    "rating": 4.8,
    "reviewCount": 150,
    "pricePerMinute": 1000,
    "isOnline": true,
    "description": "20년 경력의 전문 점술사입니다.",
    "availableTimes": [
      {
        "date": "2024-01-15",
        "timeSlots": ["09:00", "10:00", "11:00"]
      }
    ],
    "reviews": [
      {
        "id": "review_123",
        "userName": "홍길동",
        "rating": 5,
        "comment": "정말 정확했습니다!",
        "createdAt": "2024-01-10T00:00:00Z"
      }
    ]
  }
}
```

### 4. 스케줄 관리 API

#### 4.1 무당 스케줄 등록
```
POST /api/schedules
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "date": "2024-01-15",
  "timeSlots": [
    {
      "startTime": "09:00",
      "endTime": "10:00",
      "isAvailable": true,
      "maxBookings": 1
    },
    {
      "startTime": "10:00", 
      "endTime": "11:00",
      "isAvailable": true,
      "maxBookings": 1
    }
  ]
}

Response:
{
  "success": true,
  "data": {
    "scheduleId": "schedule_123",
    "shamanId": "shaman_123",
    "date": "2024-01-15",
    "timeSlots": [
      {
        "slotId": "slot_123",
        "startTime": "09:00",
        "endTime": "10:00",
        "isAvailable": true,
        "maxBookings": 1,
        "currentBookings": 0
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 4.2 무당 스케줄 조회
```
GET /api/schedules?shamanId=shaman_123&date=2024-01-15
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "schedules": [
      {
        "scheduleId": "schedule_123",
        "shamanId": "shaman_123",
        "date": "2024-01-15",
        "timeSlots": [
          {
            "slotId": "slot_123",
            "startTime": "09:00",
            "endTime": "10:00",
            "isAvailable": true,
            "maxBookings": 1,
            "currentBookings": 0,
            "bookings": [
              {
                "bookingId": "booking_123",
                "customerId": "customer_123",
                "customerName": "홍길동",
                "status": "confirmed"
              }
            ]
          }
        ]
      }
    ]
  }
}
```

#### 4.3 고객 예약 가능 시간 조회
```
GET /api/schedules/available?shamanId=shaman_123&date=2024-01-15
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "availableSlots": [
      {
        "slotId": "slot_123",
        "startTime": "09:00",
        "endTime": "10:00",
        "price": 30000,
        "isAvailable": true
      },
      {
        "slotId": "slot_124",
        "startTime": "11:00",
        "endTime": "12:00", 
        "price": 30000,
        "isAvailable": true
      }
    ]
  }
}
```

#### 4.4 예약 생성
```
POST /api/bookings
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "shamanId": "shaman_123",
  "slotId": "slot_123",
  "date": "2024-01-15",
  "startTime": "09:00",
  "endTime": "10:00",
  "consultationType": "chat" | "call",
  "question": "연애운이 궁금합니다."
}

Response:
{
  "success": true,
  "data": {
    "bookingId": "booking_123",
    "shamanId": "shaman_123",
    "customerId": "customer_123",
    "slotId": "slot_123",
    "date": "2024-01-15",
    "startTime": "09:00",
    "endTime": "10:00",
    "consultationType": "chat",
    "status": "pending",
    "totalPrice": 30000,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 4.5 예약 상태 변경 (무당용)
```
PUT /api/bookings/{bookingId}/status
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "status": "confirmed" | "cancelled" | "completed"
}

Response:
{
  "success": true,
  "data": {
    "bookingId": "booking_123",
    "status": "confirmed",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

### 5. 상담/예약 관리 API

#### 4.1 상담 예약 생성
```
POST /api/consultations/reserve
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "teacherId": "teacher_123",
  "consultationType": "chat" | "call",
  "scheduledAt": "2024-01-15T10:00:00Z",
  "duration": 30,
  "question": "연애운이 궁금합니다."
}

Response:
{
  "success": true,
  "data": {
    "consultationId": "consultation_123",
    "teacherId": "teacher_123",
    "userId": "user_123",
    "consultationType": "chat",
    "scheduledAt": "2024-01-15T10:00:00Z",
    "duration": 30,
    "status": "scheduled",
    "totalPrice": 30000,
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 4.2 상담 내역 조회
```
GET /api/consultations?page=1&limit=20&status=completed
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "consultations": [
      {
        "id": "consultation_123",
        "teacherId": "teacher_123",
        "teacherName": "김점술",
        "teacherImage": "https://...",
        "consultationType": "chat",
        "scheduledAt": "2024-01-15T10:00:00Z",
        "completedAt": "2024-01-15T10:30:00Z",
        "duration": 30,
        "status": "completed",
        "totalPrice": 30000,
        "rating": 5,
        "review": "정말 정확했습니다!"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 100,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

#### 4.3 상담 상세 정보
```
GET /api/consultations/{consultationId}
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "id": "consultation_123",
    "teacherId": "teacher_123",
    "teacherName": "김점술",
    "teacherImage": "https://...",
    "consultationType": "chat",
    "scheduledAt": "2024-01-15T10:00:00Z",
    "completedAt": "2024-01-15T10:30:00Z",
    "duration": 30,
    "status": "completed",
    "totalPrice": 30000,
    "messages": [
      {
        "id": "message_123",
        "senderId": "user_123",
        "senderType": "user",
        "content": "연애운이 궁금합니다.",
        "timestamp": "2024-01-15T10:00:00Z"
      },
      {
        "id": "message_124",
        "senderId": "teacher_123",
        "senderType": "teacher",
        "content": "타로카드를 뽑아보겠습니다...",
        "timestamp": "2024-01-15T10:01:00Z"
      }
    ],
    "rating": 5,
    "review": "정말 정확했습니다!"
  }
}
```

### 5. 실시간 채팅 API

#### 5.1 채팅방 입장
```
POST /api/chat/rooms/{consultationId}/join
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "roomId": "room_123",
    "consultationId": "consultation_123",
    "participants": [
      {
        "id": "user_123",
        "name": "홍길동",
        "type": "user"
      },
      {
        "id": "teacher_123",
        "name": "김점술",
        "type": "teacher"
      }
    ]
  }
}
```

#### 5.2 메시지 전송
```
POST /api/chat/rooms/{roomId}/messages
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "content": "안녕하세요!",
  "messageType": "text" | "image" | "voice"
}

Response:
{
  "success": true,
  "data": {
    "messageId": "message_123",
    "roomId": "room_123",
    "senderId": "user_123",
    "content": "안녕하세요!",
    "messageType": "text",
    "timestamp": "2024-01-15T10:00:00Z"
  }
}
```

#### 5.3 메시지 조회
```
GET /api/chat/rooms/{roomId}/messages?page=1&limit=50
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "message_123",
        "senderId": "user_123",
        "senderName": "홍길동",
        "content": "안녕하세요!",
        "messageType": "text",
        "timestamp": "2024-01-15T10:00:00Z",
        "isRead": true
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalItems": 100,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### 6. 결제 관리 API

#### 6.1 결제 요청
```
POST /api/payments/create
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "consultationId": "consultation_123",
  "amount": 30000,
  "paymentMethod": "card" | "bank_transfer" | "kakao_pay"
}

Response:
{
  "success": true,
  "data": {
    "paymentId": "payment_123",
    "consultationId": "consultation_123",
    "amount": 30000,
    "paymentMethod": "card",
    "status": "pending",
    "paymentUrl": "https://payment.gateway.com/pay/123",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 6.2 결제 내역 조회
```
GET /api/payments?page=1&limit=20&status=completed
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "payments": [
      {
        "id": "payment_123",
        "consultationId": "consultation_123",
        "teacherName": "김점술",
        "amount": 30000,
        "paymentMethod": "card",
        "status": "completed",
        "paidAt": "2024-01-15T10:00:00Z",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 100,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### 7. 리뷰 관리 API

#### 7.1 리뷰 작성
```
POST /api/reviews
Authorization: Bearer {accessToken}
Content-Type: application/json

{
  "consultationId": "consultation_123",
  "teacherId": "teacher_123",
  "rating": 5,
  "comment": "정말 정확했습니다!"
}

Response:
{
  "success": true,
  "data": {
    "reviewId": "review_123",
    "consultationId": "consultation_123",
    "teacherId": "teacher_123",
    "userId": "user_123",
    "rating": 5,
    "comment": "정말 정확했습니다!",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### 7.2 내 리뷰 조회
```
GET /api/reviews/my?page=1&limit=20
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "review_123",
        "teacherId": "teacher_123",
        "teacherName": "김점술",
        "teacherImage": "https://...",
        "rating": 5,
        "comment": "정말 정확했습니다!",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalItems": 50,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### 8. 정산 관리 API (점술사용)

#### 8.1 정산 내역 조회
```
GET /api/settlements?page=1&limit=20&status=completed
Authorization: Bearer {accessToken}

Response:
{
  "success": true,
  "data": {
    "settlements": [
      {
        "id": "settlement_123",
        "period": "2024-01",
        "totalEarnings": 500000,
        "commission": 50000,
        "netAmount": 450000,
        "status": "completed",
        "settledAt": "2024-02-01T00:00:00Z",
        "consultations": [
          {
            "consultationId": "consultation_123",
            "amount": 30000,
            "commission": 3000,
            "netAmount": 27000
          }
        ]
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 2,
      "totalItems": 24,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

## 🔧 기술적 요구사항

### 백엔드 기술 스택
- **Python FastAPI**: 고성능 웹 프레임워크
- **PostgreSQL**: 관계형 데이터베이스
- **Redis**: 캐싱 및 세션 관리
- **SQLAlchemy**: ORM (Object-Relational Mapping)
- **Alembic**: 데이터베이스 마이그레이션
- **Pydantic**: 데이터 검증 및 직렬화
- **JWT**: 인증 토큰 관리
- **WebSocket**: 실시간 통신
- **Celery**: 비동기 작업 처리
- **Docker & Docker Compose**: 컨테이너화 및 오케스트레이션

### API 문서화
- **Swagger UI**: 자동 생성된 API 문서
- **ReDoc**: 대안적 API 문서 뷰
- **OpenAPI 3.0**: API 명세 표준
- **API 문서 URL**: `http://localhost:8000/docs` (Swagger UI)
- **API 문서 URL**: `http://localhost:8000/redoc` (ReDoc)

### Docker 구성
- **Multi-container**: FastAPI, PostgreSQL, Redis, Celery 분리
- **Docker Compose**: 개발 환경 자동 구성
- **Volume 마운트**: 코드 변경 시 실시간 반영
- **환경 변수**: `.env` 파일로 설정 관리
- **네트워크**: 컨테이너 간 통신 설정

### 인증 및 보안
- **JWT 토큰 기반 인증**
- **Refresh Token 구현**
- **API Rate Limiting**
- **HTTPS 필수**
- **입력 데이터 검증 및 Sanitization**
- **CORS 설정**
- **역할 기반 접근 제어 (RBAC)**

### 데이터베이스 설계 권장사항
```sql
-- 사용자 테이블 (고객/무당 통합)
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  phone_number VARCHAR(20) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(50) NOT NULL,
  birth_date DATE,
  gender ENUM('M', 'F'),
  user_type ENUM('customer', 'shaman') NOT NULL,
  profile_image_url VARCHAR(500),
  is_verified BOOLEAN DEFAULT FALSE,
  verification_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 무당(점술사) 추가 정보 테이블
CREATE TABLE shaman_profiles (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  specialties JSON, -- ["타로", "사주", "궁합"]
  experience INT DEFAULT 0, -- 경력 년수
  description TEXT,
  price_per_minute INT NOT NULL,
  certification_url VARCHAR(500),
  rating DECIMAL(3,2) DEFAULT 0.00,
  review_count INT DEFAULT 0,
  is_online BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 스케줄 테이블
CREATE TABLE schedules (
  id VARCHAR(36) PRIMARY KEY,
  shaman_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (shaman_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_shaman_date (shaman_id, date)
);

-- 시간 슬롯 테이블
CREATE TABLE time_slots (
  id VARCHAR(36) PRIMARY KEY,
  schedule_id VARCHAR(36) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  max_bookings INT DEFAULT 1,
  current_bookings INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schedule_id) REFERENCES schedules(id) ON DELETE CASCADE
);

-- 예약 테이블
CREATE TABLE bookings (
  id VARCHAR(36) PRIMARY KEY,
  shaman_id VARCHAR(36) NOT NULL,
  customer_id VARCHAR(36) NOT NULL,
  slot_id VARCHAR(36) NOT NULL,
  date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  consultation_type ENUM('chat', 'call') NOT NULL,
  status ENUM('pending', 'confirmed', 'cancelled', 'completed') DEFAULT 'pending',
  question TEXT,
  total_price INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (shaman_id) REFERENCES users(id),
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (slot_id) REFERENCES time_slots(id)
);

-- 상담 테이블 (예약과 연결)
CREATE TABLE consultations (
  id VARCHAR(36) PRIMARY KEY,
  booking_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  teacher_id VARCHAR(36) NOT NULL,
  consultation_type ENUM('chat', 'call') NOT NULL,
  scheduled_at TIMESTAMP,
  completed_at TIMESTAMP,
  duration INT,
  status ENUM('scheduled', 'in_progress', 'completed', 'cancelled') DEFAULT 'scheduled',
  total_price INT NOT NULL,
  question TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (booking_id) REFERENCES bookings(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (teacher_id) REFERENCES users(id)
);

-- 메시지 테이블
CREATE TABLE messages (
  id VARCHAR(36) PRIMARY KEY,
  consultation_id VARCHAR(36) NOT NULL,
  sender_id VARCHAR(36) NOT NULL,
  sender_type ENUM('user', 'teacher') NOT NULL,
  content TEXT NOT NULL,
  message_type ENUM('text', 'image', 'voice') DEFAULT 'text',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (consultation_id) REFERENCES consultations(id)
);

-- 결제 테이블
CREATE TABLE payments (
  id VARCHAR(36) PRIMARY KEY,
  consultation_id VARCHAR(36) NOT NULL,
  amount INT NOT NULL,
  payment_method ENUM('card', 'bank_transfer', 'kakao_pay') NOT NULL,
  status ENUM('pending', 'completed', 'failed', 'cancelled') DEFAULT 'pending',
  payment_url VARCHAR(500),
  paid_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (consultation_id) REFERENCES consultations(id)
);

-- 리뷰 테이블
CREATE TABLE reviews (
  id VARCHAR(36) PRIMARY KEY,
  consultation_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  teacher_id VARCHAR(36) NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (consultation_id) REFERENCES consultations(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (teacher_id) REFERENCES users(id)
);
```

### 실시간 통신
- **WebSocket 또는 Socket.IO 구현**
- **채팅 메시지 실시간 전송**
- **점술사 온라인 상태 관리**
- **푸시 알림 연동**

### 파일 업로드
- **이미지 업로드 (프로필, 채팅 이미지)**
- **음성 메시지 업로드**
- **AWS S3 또는 클라우드 스토리지 연동**

### 푸시 알림
- **Firebase Cloud Messaging (FCM)**
- **상담 시작/종료 알림**
- **메시지 수신 알림**
- **예약 확인 알림**

## 📱 프론트엔드 연동 정보

### API 클라이언트 설정
```javascript
// src/services/api.js
const API_BASE_URL = 'https://api.godofsms.com';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// JWT 토큰 자동 추가
apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### 환경 변수 설정
```javascript
// src/config/app.config.js
export const API_CONFIG = {
  baseURL: process.env.API_BASE_URL || 'https://api.godofsms.com',
  timeout: 10000,
  retryAttempts: 3,
};
```

### 에러 처리
```javascript
// 표준 에러 응답 형식
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "입력 데이터가 올바르지 않습니다.",
    "details": {
      "phoneNumber": "올바른 전화번호 형식이 아닙니다."
    }
  }
}
```

## 🚀 개발 우선순위

### Phase 1 (MVP) - 핵심 기능
1. **사용자 인증 시스템** (고객/무당 구분)
   - 고객 회원가입 (`/api/auth/register/customer`)
   - 무당 회원가입 (`/api/auth/register/shaman`)
   - 로그인 및 JWT 토큰 관리
   - 역할 기반 접근 제어

2. **무당 프로필 관리**
   - 무당 추가 정보 등록
   - 전문 분야 및 경력 관리
   - 가격 설정 및 인증 상태 관리

3. **스케줄 관리 시스템**
   - 무당 스케줄 등록 및 관리
   - 시간 슬롯 생성 및 관리
   - 예약 가능 시간 조회

4. **예약 시스템**
   - 고객 예약 생성
   - 예약 상태 관리 (pending → confirmed → completed)
   - 예약 내역 조회

### Phase 2 - 확장 기능
1. **실시간 채팅 시스템**
   - WebSocket 기반 채팅
   - 메시지 전송 및 수신
   - 채팅방 관리

2. **결제 시스템 연동**
   - 카드/계좌이체/카카오페이 연동
   - 결제 내역 관리
   - 정산 시스템

3. **리뷰 및 평점 시스템**
   - 상담 후 리뷰 작성
   - 평점 계산 및 표시
   - 리뷰 관리

4. **푸시 알림**
   - 예약 확인 알림
   - 메시지 수신 알림
   - 상담 시작/종료 알림

### Phase 3 - 고급 기능
1. **전화상담 시스템**
   - VoIP 통화 기능
   - 통화 녹음 및 저장
   - 통화 품질 관리

2. **정산 시스템**
   - 무당 수익 정산
   - 수수료 계산
   - 정산 내역 관리

3. **관리자 대시보드**
   - 사용자 관리
   - 무당 인증 관리
   - 통계 및 분석

## 📁 FastAPI 프로젝트 구조 (Docker 기반)

```
godofsms-backend/
├── app/
│   ├── __init__.py
│   ├── main.py                 # FastAPI 앱 진입점
│   ├── config.py              # 설정 관리
│   ├── database.py            # 데이터베이스 연결
│   ├── dependencies.py        # 의존성 주입
│   │
│   ├── api/                   # API 라우터
│   │   ├── __init__.py
│   │   ├── auth.py            # 인증 관련 API
│   │   ├── users.py           # 사용자 관리 API
│   │   ├── schedules.py       # 스케줄 관리 API
│   │   ├── bookings.py        # 예약 관리 API
│   │   ├── consultations.py  # 상담 관리 API
│   │   ├── chat.py           # 채팅 API
│   │   ├── payments.py       # 결제 API
│   │   └── reviews.py        # 리뷰 API
│   │
│   ├── models/               # SQLAlchemy 모델
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── shaman.py
│   │   ├── schedule.py
│   │   ├── booking.py
│   │   ├── consultation.py
│   │   ├── message.py
│   │   ├── payment.py
│   │   └── review.py
│   │
│   ├── schemas/              # Pydantic 스키마
│   │   ├── __init__.py
│   │   ├── user.py
│   │   ├── auth.py
│   │   ├── schedule.py
│   │   ├── booking.py
│   │   └── consultation.py
│   │
│   ├── services/             # 비즈니스 로직
│   │   ├── __init__.py
│   │   ├── auth_service.py
│   │   ├── user_service.py
│   │   ├── schedule_service.py
│   │   ├── booking_service.py
│   │   └── chat_service.py
│   │
│   ├── utils/               # 유틸리티
│   │   ├── __init__.py
│   │   ├── security.py      # JWT, 비밀번호 해싱
│   │   ├── validators.py   # 데이터 검증
│   │   └── helpers.py      # 헬퍼 함수
│   │
│   └── websocket/           # WebSocket 처리
│       ├── __init__.py
│       └── chat.py
│
├── alembic/                 # 데이터베이스 마이그레이션
│   ├── versions/
│   └── env.py
│
├── tests/                   # 테스트 코드
│   ├── __init__.py
│   ├── test_auth.py
│   ├── test_users.py
│   └── test_schedules.py
│
├── docker/                  # Docker 관련 파일
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   └── nginx.conf
│
├── requirements.txt         # Python 의존성
├── requirements-dev.txt     # 개발용 의존성
├── docker-compose.yml      # Docker Compose 설정
├── docker-compose.dev.yml  # 개발용 Docker Compose
├── .env.example            # 환경 변수 예시
├── .env                    # 환경 변수 (로컬)
├── alembic.ini            # Alembic 설정
└── README.md              # 프로젝트 문서
```

### 주요 의존성 패키지
```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
sqlalchemy==2.0.23
alembic==1.12.1
psycopg2-binary==2.9.9
pydantic==2.5.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
python-multipart==0.0.6
redis==5.0.1
celery==5.3.4
websockets==12.0
pytest==7.4.3
pytest-asyncio==0.21.1
python-dotenv==1.0.0
```

## 🐳 Docker 구성 파일

### 1. docker-compose.yml (프로덕션용)
```yaml
version: '3.8'

services:
  # FastAPI 애플리케이션
  api:
    build:
      context: .
      dockerfile: docker/Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://godofsms:password@db:5432/godofsms
      - REDIS_URL=redis://redis:6379
      - SECRET_KEY=your-secret-key-here
    depends_on:
      - db
      - redis
    volumes:
      - ./app:/app/app
    networks:
      - godofsms-network

  # PostgreSQL 데이터베이스
  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=godofsms
      - POSTGRES_USER=godofsms
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    networks:
      - godofsms-network

  # Redis 캐시
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - godofsms-network

  # Celery 워커
  celery:
    build:
      context: .
      dockerfile: docker/Dockerfile
    command: celery -A app.celery worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://godofsms:password@db:5432/godofsms
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    volumes:
      - ./app:/app/app
    networks:
      - godofsms-network

  # Celery Beat (스케줄러)
  celery-beat:
    build:
      context: .
      dockerfile: docker/Dockerfile
    command: celery -A app.celery beat --loglevel=info
    environment:
      - DATABASE_URL=postgresql://godofsms:password@db:5432/godofsms
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis
    volumes:
      - ./app:/app/app
    networks:
      - godofsms-network

volumes:
  postgres_data:
  redis_data:

networks:
  godofsms-network:
    driver: bridge
```

### 2. docker-compose.dev.yml (개발용)
```yaml
version: '3.8'

services:
  # FastAPI 애플리케이션 (개발용)
  api:
    build:
      context: .
      dockerfile: docker/Dockerfile.dev
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://godofsms:password@db:5432/godofsms
      - REDIS_URL=redis://redis:6379
      - SECRET_KEY=dev-secret-key
      - DEBUG=true
    depends_on:
      - db
      - redis
    volumes:
      - ./app:/app/app
      - ./alembic:/app/alembic
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    networks:
      - godofsms-dev-network

  # PostgreSQL 데이터베이스 (개발용)
  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=godofsms
      - POSTGRES_USER=godofsms
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_dev_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    networks:
      - godofsms-dev-network

  # Redis 캐시 (개발용)
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_dev_data:/data
    networks:
      - godofsms-dev-network

  # pgAdmin (데이터베이스 관리)
  pgadmin:
    image: dpage/pgadmin4:latest
    environment:
      - PGADMIN_DEFAULT_EMAIL=admin@godofsms.com
      - PGADMIN_DEFAULT_PASSWORD=admin
    ports:
      - "5050:80"
    depends_on:
      - db
    networks:
      - godofsms-dev-network

volumes:
  postgres_dev_data:
  redis_dev_data:

networks:
  godofsms-dev-network:
    driver: bridge
```

### 3. Dockerfile (프로덕션용)
```dockerfile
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

# 비루트 사용자 생성
RUN useradd --create-home --shell /bin/bash app \
    && chown -R app:app /app
USER app

# 포트 노출
EXPOSE 8000

# 애플리케이션 실행
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 4. Dockerfile.dev (개발용)
```dockerfile
FROM python:3.11-slim

# 작업 디렉토리 설정
WORKDIR /app

# 시스템 패키지 업데이트 및 필요한 패키지 설치
RUN apt-get update && apt-get install -y \
    gcc \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Python 의존성 설치 (개발용 포함)
COPY requirements.txt requirements-dev.txt ./
RUN pip install --no-cache-dir -r requirements.txt \
    && pip install --no-cache-dir -r requirements-dev.txt

# 애플리케이션 코드 복사
COPY app/ ./app/
COPY alembic/ ./alembic/
COPY alembic.ini .

# 비루트 사용자 생성
RUN useradd --create-home --shell /bin/bash app \
    && chown -R app:app /app
USER app

# 포트 노출
EXPOSE 8000

# 개발 서버 실행 (자동 리로드)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

### 5. .env.example
```env
# 데이터베이스 설정
DATABASE_URL=postgresql://godofsms:password@localhost:5432/godofsms

# JWT 설정
SECRET_KEY=your-super-secret-key-here-change-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# Redis 설정
REDIS_URL=redis://localhost:6379

# API 설정
API_V1_STR=/api
PROJECT_NAME=천신만신 (GodOfSMS)

# CORS 설정
BACKEND_CORS_ORIGINS=["http://localhost:3000","http://localhost:8081"]

# 파일 업로드 설정
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=["image/jpeg","image/png","image/gif"]

# 개발 설정
DEBUG=true
ENVIRONMENT=development
```

### 6. requirements-dev.txt (개발용 의존성)
```txt
# 개발용 추가 패키지
pytest==7.4.3
pytest-asyncio==0.21.1
pytest-cov==4.1.0
black==23.11.0
isort==5.12.0
flake8==6.1.0
mypy==1.7.1
httpx==0.25.2
factory-boy==3.3.0
```

## 🚀 Docker 실행 가이드

### 개발 환경 실행
```bash
# 1. 프로젝트 클론 및 이동
git clone <repository-url>
cd godofsms-backend

# 2. 환경 변수 설정
cp .env.example .env
# .env 파일을 편집하여 필요한 설정값 입력

# 3. 개발 환경 실행
docker-compose -f docker-compose.dev.yml up --build

# 4. 데이터베이스 마이그레이션 실행
docker-compose -f docker-compose.dev.yml exec api alembic upgrade head
```

### 프로덕션 환경 실행
```bash
# 1. 프로덕션 환경 실행
docker-compose up --build -d

# 2. 데이터베이스 마이그레이션 실행
docker-compose exec api alembic upgrade head
```

### 접속 URL
- **API 서버**: http://localhost:8000
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **pgAdmin**: http://localhost:5050 (개발용)
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 📞 연락처 및 지원

**프로젝트 담당자**: 개발팀  
**문서 작성일**: 2024년 1월  
**최종 수정일**: 2024년 1월  

---

이 문서는 천신만신 앱의 백엔드 API 개발을 위한 상세 명세서입니다.  
**주요 특징**:
- ✅ **회원등급 구분**: 무당(점술사) / 고객(일반사용자)
- ✅ **Python FastAPI**: 고성능 웹 프레임워크
- ✅ **Swagger 문서화**: 자동 생성된 API 문서
- ✅ **스케줄 관리**: 예약 및 시간 관리 시스템
- ✅ **역할별 회원가입**: 고객/무당 구분된 가입 프로세스
- ✅ **Docker 컨테이너화**: 완전한 컨테이너 기반 개발 환경
- ✅ **Multi-container**: FastAPI, PostgreSQL, Redis, Celery 분리 구성
- ✅ **개발/프로덕션 환경**: 별도 Docker Compose 설정

**빠른 시작**:
```bash
# 개발 환경 실행
docker-compose -f docker-compose.dev.yml up --build

# API 문서 확인
# http://localhost:8000/docs (Swagger UI)
# http://localhost:8000/redoc (ReDoc)
```

추가 질문이나 수정사항이 있으시면 언제든지 연락주세요.
