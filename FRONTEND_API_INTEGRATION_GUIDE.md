# 프론트엔드 화면별 API 연동 가이드

## 📱 화면별 API 매핑 문서

### 🎯 목적
- 각 프론트엔드 화면에서 사용할 API 엔드포인트 명시
- API 호출 방법 및 파라미터 가이드
- 응답 데이터 구조 설명
- 구현 우선순위 및 진행 상황 추적

---

## 📋 화면별 API 연동 현황

### ✅ 완료된 API
- [x] 인증 시스템 (`/api/auth/*`)
- [x] 사용자 프로필 관리 (`/api/users/*`)
- [x] 점술사 관리 (`/api/teachers/*`)
- [x] 스케줄 관리 (`/api/schedules/*`)
- [x] 상담 관리 (`/api/consultations/*`)
- [x] 리뷰 관리 (`/api/reviews/*`)
- [x] 결제 관리 (`/api/payments/*`)
- [x] 정산 관리 (`/api/settlements/*`)
- [x] 실시간 채팅 (`/api/chat/*`) - **NEW!**
- [x] 파일 업로드 (`/api/files/*`) - **NEW!**
- [x] 푸시 알림 (`/api/notifications/*`) - **NEW!**
- [x] API 테스트 및 문서화 - **NEW!**
- [x] 성능 최적화 및 보안 강화 - **NEW!**

---

## 🖥️ 화면별 상세 API 연동 가이드

### 1. 스플래시 화면 (SplashScreen)
**파일**: `src/features/splash/screens/SplashScreen.js`

#### API 연동
- **인증 상태 확인**: `GET /api/auth/me`
- **자동 로그인 처리**: 토큰 유효성 검증

#### 구현 예시
```javascript
// 스플래시에서 토큰 확인 후 자동 로그인
const checkAuthStatus = async () => {
  try {
    const token = await getStoredToken();
    if (token) {
      const response = await apiClient.get('/api/auth/me');
      // 로그인 성공 시 메인 화면으로 이동
      navigation.navigate('Main');
    } else {
      // 로그인 화면으로 이동
      navigation.navigate('Login');
    }
  } catch (error) {
    // 토큰 만료 시 로그인 화면으로 이동
    navigation.navigate('Login');
  }
};
```

---

### 2. 로그인 화면 (LoginScreen)
**파일**: `src/features/auth/screens/LoginScreen.js`

#### API 연동
- **로그인**: `POST /api/auth/login`
- **고객 회원가입**: `POST /api/auth/register/customer`
- **무당 회원가입**: `POST /api/auth/register/shaman`

#### 구현 예시
```javascript
// 로그인 API 호출
const handleLogin = async (phoneNumber, password) => {
  try {
    const response = await apiClient.post('/api/auth/login', {
      phone_number: phoneNumber,
      password: password
    });
    
    // 토큰 저장
    await storeTokens(response.data.access_token, response.data.refresh_token);
    
    // 사용자 정보 저장
    await storeUserInfo(response.data.user);
    
    // 메인 화면으로 이동
    navigation.navigate('Main');
  } catch (error) {
    // 에러 처리
    showError(error.response.data.detail);
  }
};

// 고객 회원가입
const handleCustomerRegister = async (userData) => {
  const response = await apiClient.post('/api/auth/register/customer', {
    phone_number: userData.phoneNumber,
    password: userData.password,
    name: userData.name,
    birth_date: userData.birthDate,
    gender: userData.gender
  });
};

// 무당 회원가입
const handleShamanRegister = async (userData) => {
  const response = await apiClient.post('/api/auth/register/shaman', {
    phone_number: userData.phoneNumber,
    password: userData.password,
    name: userData.name,
    birth_date: userData.birthDate,
    gender: userData.gender,
    specialties: userData.specialties,
    experience: userData.experience,
    description: userData.description,
    price_per_minute: userData.pricePerMinute,
    certification_url: userData.certificationUrl
  });
};
```

---

### 3. 홈 화면 (HomeScreen)
**파일**: `src/features/home/screens/HomeScreen.js`

#### API 연동
- **인기 점술사 목록**: `GET /api/teachers?sort=rating&limit=10`
- **최근 상담 내역**: `GET /api/consultations?limit=5`
- **사용자 프로필**: `GET /api/users/profile`

#### 구현 예시
```javascript
// 홈 화면 데이터 로드
const loadHomeData = async () => {
  try {
    // 인기 점술사 목록
    const teachersResponse = await apiClient.get('/api/teachers', {
      params: {
        sort: 'rating',
        limit: 10
      }
    });
    
    // 최근 상담 내역
    const consultationsResponse = await apiClient.get('/api/consultations', {
      params: {
        limit: 5
      }
    });
    
    // 사용자 프로필
    const profileResponse = await apiClient.get('/api/users/profile');
    
    setHomeData({
      popularTeachers: teachersResponse.data.data.teachers,
      recentConsultations: consultationsResponse.data.data.consultations,
      userProfile: profileResponse.data
    });
  } catch (error) {
    console.error('홈 데이터 로드 실패:', error);
  }
};
```

---

### 4. 상담내역 화면 (ConsultationScreen)
**파일**: `src/features/consultation/screens/ConsultationScreen.js`

#### API 연동
- **상담 내역 조회**: `GET /api/consultations`
- **상담 상세 정보**: `GET /api/consultations/{consultation_id}`
- **상담 상태 변경**: `PUT /api/consultations/{consultation_id}/status`
- **상담 시작**: `POST /api/consultations/{consultation_id}/start`
- **상담 완료**: `POST /api/consultations/{consultation_id}/complete`
- **상담 취소**: `POST /api/consultations/{consultation_id}/cancel`

#### 구현 예시
```javascript
// 상담 내역 조회
const loadConsultations = async (filters = {}) => {
  try {
    const response = await apiClient.get('/api/consultations', {
      params: {
        page: filters.page || 1,
        limit: filters.limit || 20,
        status_filter: filters.status,
        consultation_type: filters.type,
        teacher_id: filters.teacherId
      }
    });
    
    setConsultations(response.data.data.consultations);
    setPagination(response.data.data.pagination);
  } catch (error) {
    console.error('상담 내역 조회 실패:', error);
  }
};

// 상담 상세 정보 조회
const loadConsultationDetail = async (consultationId) => {
  try {
    const response = await apiClient.get(`/api/consultations/${consultationId}`);
    setConsultationDetail(response.data.data);
  } catch (error) {
    console.error('상담 상세 정보 조회 실패:', error);
  }
};

// 상담 시작 (무당용)
const startConsultation = async (consultationId) => {
  try {
    const response = await apiClient.post(`/api/consultations/${consultationId}/start`);
    // 상담 시작 성공 처리
    showSuccess('상담이 시작되었습니다.');
  } catch (error) {
    showError('상담 시작에 실패했습니다.');
  }
};
```

---

### 5. 점사 화면 (FortuneScreen)
**파일**: `src/features/fortune/screens/FortuneScreen.js`

#### API 연동
- **점술사 목록 조회**: `GET /api/teachers`
- **점술사 상세 정보**: `GET /api/teachers/{teacher_id}`
- **점술사 리뷰 목록**: `GET /api/teachers/{teacher_id}/reviews`
- **전문 분야 목록**: `GET /api/teachers/categories/specialties`
- **예약 가능 시간 조회**: `GET /api/schedules/available`
- **예약 생성**: `POST /api/schedules/bookings`
- **즐겨찾기 토글**: `POST /api/teachers/{teacher_id}/favorite`

#### 구현 예시
```javascript
// 점술사 목록 조회 (필터링 포함)
const loadTeachers = async (filters = {}) => {
  try {
    const response = await apiClient.get('/api/teachers', {
      params: {
        page: filters.page || 1,
        limit: filters.limit || 20,
        category: filters.category,
        sort: filters.sort || 'rating',
        search: filters.search,
        min_rating: filters.minRating,
        max_price: filters.maxPrice,
        is_online: filters.isOnline
      }
    });
    
    setTeachers(response.data.data.teachers);
    setPagination(response.data.data.pagination);
  } catch (error) {
    console.error('점술사 목록 조회 실패:', error);
  }
};

// 점술사 상세 정보 조회
const loadTeacherDetail = async (teacherId) => {
  try {
    const response = await apiClient.get(`/api/teachers/${teacherId}`);
    setTeacherDetail(response.data.data);
  } catch (error) {
    console.error('점술사 상세 정보 조회 실패:', error);
  }
};

// 예약 가능 시간 조회
const loadAvailableSlots = async (teacherId, date) => {
  try {
    const response = await apiClient.get('/api/schedules/available', {
      params: {
        shaman_id: teacherId,
        target_date: date
      }
    });
    
    setAvailableSlots(response.data.data.available_slots);
  } catch (error) {
    console.error('예약 가능 시간 조회 실패:', error);
  }
};

// 예약 생성
const createBooking = async (bookingData) => {
  try {
    const response = await apiClient.post('/api/schedules/bookings', {
      shaman_id: bookingData.teacherId,
      slot_id: bookingData.slotId,
      date: bookingData.date,
      start_time: bookingData.startTime,
      end_time: bookingData.endTime,
      consultation_type: bookingData.consultationType,
      question: bookingData.question
    });
    
    showSuccess('예약이 생성되었습니다.');
    return response.data;
  } catch (error) {
    showError('예약 생성에 실패했습니다.');
    throw error;
  }
};
```

---

### 6. 마이페이지 화면 (MyPageScreen)
**파일**: `src/features/mypage/screens/MyPageScreen.js`

#### API 연동
- **사용자 프로필 조회**: `GET /api/users/profile`
- **무당 프로필 조회**: `GET /api/users/profile/shaman` (무당용)
- **상담 통계**: `GET /api/consultations/stats/summary`
- **결제 통계**: `GET /api/payments/stats/summary`
- **정산 통계**: `GET /api/settlements/summary` (무당용)

#### 구현 예시
```javascript
// 마이페이지 데이터 로드
const loadMyPageData = async () => {
  try {
    // 사용자 프로필
    const profileResponse = await apiClient.get('/api/users/profile');
    setUserProfile(profileResponse.data);
    
    // 상담 통계
    const consultationStatsResponse = await apiClient.get('/api/consultations/stats/summary');
    setConsultationStats(consultationStatsResponse.data.data);
    
    // 결제 통계
    const paymentStatsResponse = await apiClient.get('/api/payments/stats/summary');
    setPaymentStats(paymentStatsResponse.data.data);
    
    // 무당인 경우 정산 통계도 조회
    if (profileResponse.data.user_type === 'shaman') {
      const settlementStatsResponse = await apiClient.get('/api/settlements/summary');
      setSettlementStats(settlementStatsResponse.data.data);
    }
  } catch (error) {
    console.error('마이페이지 데이터 로드 실패:', error);
  }
};
```

---

### 7. 프로필 수정 화면 (ProfileEditScreen)
**파일**: `src/features/mypage/screens/ProfileEditScreen.js`

#### API 연동
- **프로필 수정**: `PUT /api/users/profile`
- **프로필 이미지 업로드**: `POST /api/users/profile/image`
- **무당 프로필 수정**: `PUT /api/users/profile/shaman` (무당용)
- **인증서 업로드**: `POST /api/users/profile/shaman/certification` (무당용)
- **비밀번호 변경**: `PUT /api/users/password`

#### 구현 예시
```javascript
// 프로필 수정
const updateProfile = async (profileData) => {
  try {
    const response = await apiClient.put('/api/users/profile', {
      name: profileData.name,
      birth_date: profileData.birthDate,
      profile_image_url: profileData.profileImageUrl
    });
    
    showSuccess('프로필이 수정되었습니다.');
    return response.data;
  } catch (error) {
    showError('프로필 수정에 실패했습니다.');
    throw error;
  }
};

// 프로필 이미지 업로드 (S3 연동)
const uploadProfileImage = async (imageFile) => {
  try {
    const formData = new FormData();
    formData.append('file', imageFile);
    
    const response = await apiClient.post('/api/files/upload/profile-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data.data.image_url;
  } catch (error) {
    showError('이미지 업로드에 실패했습니다.');
    throw error;
  }
};

// 인증서 업로드 (S3 연동)
const uploadCertification = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await apiClient.post('/api/files/upload/certification', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data.data.certification_url;
  } catch (error) {
    showError('인증서 업로드에 실패했습니다.');
    throw error;
  }
};

// 무당 프로필 수정
const updateShamanProfile = async (shamanData) => {
  try {
    const response = await apiClient.put('/api/users/profile/shaman', {
      specialties: shamanData.specialties,
      experience: shamanData.experience,
      description: shamanData.description,
      price_per_minute: shamanData.pricePerMinute,
      certification_url: shamanData.certificationUrl,
      is_online: shamanData.isOnline
    });
    
    showSuccess('무당 프로필이 수정되었습니다.');
    return response.data;
  } catch (error) {
    showError('무당 프로필 수정에 실패했습니다.');
    throw error;
  }
};
```

---

### 8. 결제내역 화면 (PaymentHistoryScreen)
**파일**: `src/features/mypage/screens/PaymentHistoryScreen.js`

#### API 연동
- **결제 내역 조회**: `GET /api/payments`
- **결제 상세 정보**: `GET /api/payments/{payment_id}`
- **결제 취소**: `POST /api/payments/{payment_id}/cancel`

#### 구현 예시
```javascript
// 결제 내역 조회
const loadPaymentHistory = async (filters = {}) => {
  try {
    const response = await apiClient.get('/api/payments', {
      params: {
        page: filters.page || 1,
        limit: filters.limit || 20,
        status_filter: filters.status,
        payment_method: filters.paymentMethod
      }
    });
    
    setPayments(response.data.data.payments);
    setPagination(response.data.data.pagination);
  } catch (error) {
    console.error('결제 내역 조회 실패:', error);
  }
};

// 결제 취소
const cancelPayment = async (paymentId, reason) => {
  try {
    const response = await apiClient.post(`/api/payments/${paymentId}/cancel`, {
      reason: reason
    });
    
    showSuccess('결제가 취소되었습니다.');
    // 목록 새로고침
    loadPaymentHistory();
  } catch (error) {
    showError('결제 취소에 실패했습니다.');
  }
};
```

---

### 9. 정산내역 화면 (SettlementHistoryScreen)
**파일**: `src/features/mypage/screens/SettlementHistoryScreen.js`

#### API 연동
- **정산 내역 조회**: `GET /api/settlements`
- **정산 요약 정보**: `GET /api/settlements/summary`
- **월별 정산 내역**: `GET /api/settlements/monthly`
- **최근 정산 내역**: `GET /api/settlements/recent`
- **수수료율 정보**: `GET /api/settlements/commission-rates`

#### 구현 예시
```javascript
// 정산 내역 조회
const loadSettlements = async (filters = {}) => {
  try {
    const response = await apiClient.get('/api/settlements', {
      params: {
        page: filters.page || 1,
        limit: filters.limit || 20,
        status_filter: filters.status,
        period: filters.period
      }
    });
    
    setSettlements(response.data.data.settlements);
    setPagination(response.data.data.pagination);
  } catch (error) {
    console.error('정산 내역 조회 실패:', error);
  }
};

// 월별 정산 내역 조회
const loadMonthlySettlements = async (year) => {
  try {
    const response = await apiClient.get('/api/settlements/monthly', {
      params: {
        year: year
      }
    });
    
    setMonthlySettlements(response.data.data.monthly_settlements);
  } catch (error) {
    console.error('월별 정산 내역 조회 실패:', error);
  }
};
```

---

### 10. 나의 리뷰 화면 (MyReviewsScreen)
**파일**: `src/features/mypage/screens/MyReviewsScreen.js`

#### API 연동
- **내 리뷰 목록**: `GET /api/reviews/my`
- **리뷰 수정**: `PUT /api/reviews/{review_id}`
- **리뷰 삭제**: `DELETE /api/reviews/{review_id}`
- **리뷰 통계**: `GET /api/reviews/stats/my`

#### 구현 예시
```javascript
// 내 리뷰 목록 조회
const loadMyReviews = async (filters = {}) => {
  try {
    const response = await apiClient.get('/api/reviews/my', {
      params: {
        page: filters.page || 1,
        limit: filters.limit || 20
      }
    });
    
    setReviews(response.data.data.reviews);
    setPagination(response.data.data.pagination);
  } catch (error) {
    console.error('내 리뷰 목록 조회 실패:', error);
  }
};

// 리뷰 수정
const updateReview = async (reviewId, rating, comment) => {
  try {
    const response = await apiClient.put(`/api/reviews/${reviewId}`, {
      rating: rating,
      comment: comment
    });
    
    showSuccess('리뷰가 수정되었습니다.');
    loadMyReviews(); // 목록 새로고침
  } catch (error) {
    showError('리뷰 수정에 실패했습니다.');
  }
};
```

---

### 11. 채팅방 화면 (ChatRoom)
**파일**: `src/features/consultation/components/ChatRoom.js`

#### API 연동
- **채팅방 입장**: `POST /api/chat/rooms/{consultation_id}/join`
- **WebSocket 연결**: `WS /api/chat/rooms/{consultation_id}/ws`
- **메시지 전송**: `POST /api/chat/rooms/{room_id}/messages`
- **메시지 조회**: `GET /api/chat/rooms/{room_id}/messages`
- **메시지 읽음 처리**: `PUT /api/chat/messages/{message_id}/read`
- **참여자 조회**: `GET /api/chat/rooms/{room_id}/participants`

#### 구현 예시
```javascript
import { io } from 'socket.io-client';

// WebSocket 연결 관리
let socket = null;

// 채팅방 입장
const joinChatRoom = async (consultationId) => {
  try {
    const response = await apiClient.post(`/api/chat/rooms/${consultationId}/join`);
    setRoomId(response.data.data.room_id);
    
    // WebSocket 연결
    socket = io(`${API_BASE_URL}/api/chat/rooms/${consultationId}/ws`, {
      auth: {
        token: await getAccessToken()
      }
    });
    
    // 이벤트 리스너 등록
    socket.on('connect', () => {
      console.log('채팅방에 연결되었습니다.');
    });
    
    socket.on('message', (data) => {
      // 새 메시지 수신
      addMessage(data.data);
    });
    
    socket.on('typing', (data) => {
      // 타이핑 상태 업데이트
      updateTypingStatus(data.user_id, data.is_typing);
    });
    
    socket.on('user_joined', (data) => {
      // 사용자 입장 알림
      showNotification(`${data.user_id}님이 입장했습니다.`);
    });
    
    socket.on('user_left', (data) => {
      // 사용자 퇴장 알림
      showNotification(`${data.user_id}님이 퇴장했습니다.`);
    });
    
    return response.data.data;
  } catch (error) {
    console.error('채팅방 입장 실패:', error);
  }
};

// 메시지 전송
const sendMessage = async (roomId, content, messageType = 'text') => {
  try {
    // WebSocket으로 실시간 전송
    socket.emit('message', {
      type: 'message',
      content: content,
      message_type: messageType
    });
    
    // 서버에도 저장을 위해 API 호출
    const response = await apiClient.post(`/api/chat/rooms/${roomId}/messages`, {
      content: content,
      message_type: messageType
    });
    
    return response.data.data;
  } catch (error) {
    console.error('메시지 전송 실패:', error);
  }
};

// 타이핑 상태 전송
const sendTypingStatus = (isTyping) => {
  if (socket) {
    socket.emit('typing', {
      type: 'typing',
      is_typing: isTyping
    });
  }
};

// 메시지 조회
const loadMessages = async (roomId, page = 1) => {
  try {
    const response = await apiClient.get(`/api/chat/rooms/${roomId}/messages`, {
      params: {
        page: page,
        limit: 50
      }
    });
    
    return response.data.data.messages;
  } catch (error) {
    console.error('메시지 조회 실패:', error);
  }
};

// 메시지 읽음 처리
const markMessageAsRead = async (messageId) => {
  try {
    await apiClient.put(`/api/chat/messages/${messageId}/read`);
  } catch (error) {
    console.error('메시지 읽음 처리 실패:', error);
  }
};

// 참여자 조회
const loadParticipants = async (roomId) => {
  try {
    const response = await apiClient.get(`/api/chat/rooms/${roomId}/participants`);
    return response.data.data.participants;
  } catch (error) {
    console.error('참여자 조회 실패:', error);
  }
};

// 채팅 이미지 업로드
const uploadChatImage = async (imageFile, consultationId) => {
  try {
    const formData = new FormData();
    formData.append('file', imageFile);
    formData.append('consultation_id', consultationId);
    
    const response = await apiClient.post('/api/files/upload/chat-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data.data.image_url;
  } catch (error) {
    showError('이미지 업로드에 실패했습니다.');
    throw error;
  }
};

// 채팅 음성 메시지 업로드
const uploadChatAudio = async (audioFile, consultationId) => {
  try {
    const formData = new FormData();
    formData.append('file', audioFile);
    formData.append('consultation_id', consultationId);
    
    const response = await apiClient.post('/api/files/upload/chat-audio', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    
    return response.data.data.audio_url;
  } catch (error) {
    showError('음성 메시지 업로드에 실패했습니다.');
    throw error;
  }
};
```

---

### 12. 전화상담 화면 (PhoneCall, ShamanPhoneCall)
**파일**: `src/features/consultation/components/PhoneCall.js`, `ShamanPhoneCall.js`

#### API 연동
- **상담 시작**: `POST /api/consultations/{consultation_id}/start`
- **상담 완료**: `POST /api/consultations/{consultation_id}/complete`
- **상담 취소**: `POST /api/consultations/{consultation_id}/cancel`

#### 구현 예시
```javascript
// 전화상담 시작
const startPhoneCall = async (consultationId) => {
  try {
    const response = await apiClient.post(`/api/consultations/${consultationId}/start`);
    // 전화 연결 로직
    initiatePhoneCall();
    return response.data;
  } catch (error) {
    console.error('전화상담 시작 실패:', error);
  }
};

// 전화상담 완료
const completePhoneCall = async (consultationId) => {
  try {
    const response = await apiClient.post(`/api/consultations/${consultationId}/complete`);
    // 전화 종료 로직
    endPhoneCall();
    return response.data;
  } catch (error) {
    console.error('전화상담 완료 실패:', error);
  }
};
```

---

### 13. 푸시 알림 시스템
**파일**: `src/services/notificationService.js`

#### API 연동
- **FCM 토큰 등록**: `POST /api/notifications/register-token`
- **테스트 알림 전송**: `POST /api/notifications/send-test`
- **상담 시작 알림**: `POST /api/notifications/consultation-started`
- **상담 완료 알림**: `POST /api/notifications/consultation-completed`
- **새 메시지 알림**: `POST /api/notifications/new-message`
- **예약 확인 알림**: `POST /api/notifications/booking-confirmed`
- **결제 완료 알림**: `POST /api/notifications/payment-completed`
- **리뷰 수신 알림**: `POST /api/notifications/review-received`
- **알림 설정 조회**: `GET /api/notifications/settings`
- **알림 설정 업데이트**: `PUT /api/notifications/settings`

#### 구현 예시
```javascript
import messaging from '@react-native-firebase/messaging';

// FCM 토큰 등록
const registerFCMToken = async () => {
  try {
    // Firebase에서 FCM 토큰 가져오기
    const fcmToken = await messaging().getToken();
    
    // 서버에 토큰 등록
    const response = await apiClient.post('/api/notifications/register-token', {
      fcm_token: fcmToken,
      device_type: Platform.OS
    });
    
    console.log('FCM 토큰 등록 완료:', fcmToken);
    return fcmToken;
  } catch (error) {
    console.error('FCM 토큰 등록 실패:', error);
  }
};

// 백그라운드 메시지 리스너 설정
const setupBackgroundMessageHandler = () => {
  messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('백그라운드 메시지 수신:', remoteMessage);
    
    // 알림 타입별 처리
    switch (remoteMessage.data?.type) {
      case 'consultation_started':
        showNotification('상담 시작', remoteMessage.notification.body);
        break;
      case 'new_message':
        showNotification('새 메시지', remoteMessage.notification.body);
        break;
      case 'booking_confirmed':
        showNotification('예약 확인', remoteMessage.notification.body);
        break;
      default:
        showNotification(remoteMessage.notification.title, remoteMessage.notification.body);
    }
  });
};

// 포그라운드 메시지 리스너 설정
const setupForegroundMessageHandler = () => {
  const unsubscribe = messaging().onMessage(async remoteMessage => {
    console.log('포그라운드 메시지 수신:', remoteMessage);
    
    // 포그라운드에서도 알림 표시
    showNotification(remoteMessage.notification.title, remoteMessage.notification.body);
  });
  
  return unsubscribe;
};

// 알림 권한 요청
const requestNotificationPermission = async () => {
  try {
    const authStatus = await messaging().requestPermission();
    const enabled = authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
                   authStatus === messaging.AuthorizationStatus.PROVISIONAL;
    
    if (enabled) {
      console.log('알림 권한 허용됨');
      return true;
    } else {
      console.log('알림 권한 거부됨');
      return false;
    }
  } catch (error) {
    console.error('알림 권한 요청 실패:', error);
    return false;
  }
};

// 테스트 알림 전송
const sendTestNotification = async (title, body) => {
  try {
    const response = await apiClient.post('/api/notifications/send-test', {
      title: title,
      body: body
    });
    
    return response.data.success;
  } catch (error) {
    console.error('테스트 알림 전송 실패:', error);
    return false;
  }
};

// 알림 설정 조회
const getNotificationSettings = async () => {
  try {
    const response = await apiClient.get('/api/notifications/settings');
    return response.data.data;
  } catch (error) {
    console.error('알림 설정 조회 실패:', error);
  }
};

// 알림 설정 업데이트
const updateNotificationSettings = async (settings) => {
  try {
    const response = await apiClient.put('/api/notifications/settings', settings);
    return response.data.success;
  } catch (error) {
    console.error('알림 설정 업데이트 실패:', error);
    return false;
  }
};

// 앱 초기화 시 알림 설정
const initializeNotifications = async () => {
  try {
    // 알림 권한 요청
    const hasPermission = await requestNotificationPermission();
    
    if (hasPermission) {
      // FCM 토큰 등록
      await registerFCMToken();
      
      // 백그라운드 메시지 핸들러 설정
      setupBackgroundMessageHandler();
      
      // 포그라운드 메시지 핸들러 설정
      const unsubscribe = setupForegroundMessageHandler();
      
      return unsubscribe;
    }
  } catch (error) {
    console.error('알림 초기화 실패:', error);
  }
};

export {
  registerFCMToken,
  setupBackgroundMessageHandler,
  setupForegroundMessageHandler,
  requestNotificationPermission,
  sendTestNotification,
  getNotificationSettings,
  updateNotificationSettings,
  initializeNotifications
};
```

---

## 🧪 API 테스트 및 문서화

### Swagger UI 테스트
백엔드 서버가 실행 중일 때 다음 URL에서 API를 테스트할 수 있습니다:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

### API 테스트 스크립트
백엔드 디렉토리에서 다음 명령어로 전체 API를 테스트할 수 있습니다:

```bash
# 백엔드 디렉토리로 이동
cd godofsms-backend

# API 테스트 실행
python test_api.py
```

### 테스트 결과 예시
```
🔧 천신만신 백엔드 API 테스트 도구
==================================================
[2024-01-15 10:30:00] 🔍 헬스 체크 테스트...
[2024-01-15 10:30:01] ✅ 헬스 체크 성공

==================================================
테스트: 인증 API
==================================================
[2024-01-15 10:30:02] 🔐 인증 API 테스트...
[2024-01-15 10:30:03] ✅ 회원가입 성공
[2024-01-15 10:30:04] ✅ 로그인 성공
[2024-01-15 10:30:05] ✅ 토큰 검증 성공
✅ 인증 API 테스트 통과

==================================================
테스트 완료: 10/10 통과
==================================================
```

### 개별 API 테스트
특정 API만 테스트하고 싶을 때:

```javascript
// 프론트엔드에서 API 테스트
const testAPI = async () => {
  try {
    // 로그인 테스트
    const loginResponse = await apiClient.post('/api/auth/login', {
      email: 'test@example.com',
      password: 'password123'
    });
    
    console.log('로그인 성공:', loginResponse.data);
    
    // 토큰 설정
    apiClient.defaults.headers.common['Authorization'] = 
      `Bearer ${loginResponse.data.access_token}`;
    
    // 프로필 조회 테스트
    const profileResponse = await apiClient.get('/api/users/profile');
    console.log('프로필 조회 성공:', profileResponse.data);
    
  } catch (error) {
    console.error('API 테스트 실패:', error.response?.data || error.message);
  }
};
```

### API 문서 참조
상세한 API 문서는 다음 파일들을 참조하세요:

- **백엔드 API 문서**: `godofsms-backend/API_DOCUMENTATION.md`
- **API 스키마**: `godofsms-backend/app/schemas/api_schemas.py`
- **테스트 스크립트**: `godofsms-backend/test_api.py`

---

### 14. 관리자 기능 (Admin)
**파일**: `src/features/admin/screens/AdminDashboard.js`

#### API 연동
- **시스템 헬스 체크**: `GET /api/admin/health`
- **시스템 통계**: `GET /api/admin/stats`
- **캐시 초기화**: `POST /api/admin/cache/clear`
- **캐시 워밍업**: `POST /api/admin/cache/warmup`
- **로그 조회**: `GET /api/admin/logs`
- **보안 설정**: `GET /api/admin/security/config`
- **성능 메트릭**: `GET /api/admin/performance`

#### 구현 예시
```javascript
// 시스템 헬스 체크
const checkSystemHealth = async () => {
  try {
    const response = await apiClient.get('/api/admin/health');
    return response.data;
  } catch (error) {
    console.error('시스템 헬스 체크 실패:', error);
    throw error;
  }
};

// 시스템 통계 조회
const getSystemStats = async () => {
  try {
    const response = await apiClient.get('/api/admin/stats');
    return response.data.data;
  } catch (error) {
    console.error('시스템 통계 조회 실패:', error);
    throw error;
  }
};

// 캐시 초기화
const clearCache = async () => {
  try {
    const response = await apiClient.post('/api/admin/cache/clear');
    return response.data.success;
  } catch (error) {
    console.error('캐시 초기화 실패:', error);
    return false;
  }
};

// 캐시 워밍업
const warmupCache = async () => {
  try {
    const response = await apiClient.post('/api/admin/cache/warmup');
    return response.data.success;
  } catch (error) {
    console.error('캐시 워밍업 실패:', error);
    return false;
  }
};

// 로그 조회
const getLogs = async (lines = 100, level = 'INFO') => {
  try {
    const response = await apiClient.get('/api/admin/logs', {
      params: { lines, level }
    });
    return response.data.data.logs;
  } catch (error) {
    console.error('로그 조회 실패:', error);
    return [];
  }
};

// 성능 메트릭 조회
const getPerformanceMetrics = async () => {
  try {
    const response = await apiClient.get('/api/admin/performance');
    return response.data.data;
  } catch (error) {
    console.error('성능 메트릭 조회 실패:', error);
    throw error;
  }
};

// 보안 설정 조회
const getSecurityConfig = async () => {
  try {
    const response = await apiClient.get('/api/admin/security/config');
    return response.data.data;
  } catch (error) {
    console.error('보안 설정 조회 실패:', error);
    throw error;
  }
};
```

---

## 🔧 공통 API 클라이언트 설정

### API 클라이언트 초기화
```javascript
// src/services/api.js
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000'; // 개발 환경
// const API_BASE_URL = 'https://api.godofsms.com'; // 프로덕션 환경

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

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // 토큰 만료 시 자동 갱신
      try {
        const refreshToken = getRefreshToken();
        const response = await apiClient.post('/api/auth/refresh', {
          refresh_token: refreshToken
        });
        
        await storeTokens(response.data.access_token, response.data.refresh_token);
        
        // 원래 요청 재시도
        const originalRequest = error.config;
        originalRequest.headers.Authorization = `Bearer ${response.data.access_token}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // 리프레시 토큰도 만료된 경우 로그인 화면으로 이동
        clearTokens();
        navigation.navigate('Login');
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

---

## 📝 구현 체크리스트

### Phase 1: 핵심 기능 (우선순위 높음)
- [ ] 스플래시 화면 - 인증 상태 확인
- [ ] 로그인 화면 - 회원가입/로그인
- [ ] 홈 화면 - 인기 점술사, 최근 상담
- [ ] 점사 화면 - 점술사 목록, 예약
- [ ] 상담내역 화면 - 상담 목록, 상세

### Phase 2: 확장 기능 (우선순위 중간)
- [ ] 마이페이지 - 프로필, 통계
- [x] 프로필 수정 - 프로필/이미지 업로드 ✅ **S3 연동 완료!**
- [ ] 결제내역 - 결제 목록, 취소
- [ ] 나의 리뷰 - 리뷰 관리

### Phase 3: 고급 기능 (우선순위 낮음)
- [ ] 정산내역 - 정산 통계 (무당용)
- [x] 채팅방 - 실시간 채팅 ✅ **완료!**
- [x] 푸시 알림 - FCM 연동 ✅ **완료!**
- [x] API 테스트 및 문서화 ✅ **완료!**
- [x] 성능 최적화 및 보안 강화 ✅ **완료!**
- [ ] 전화상담 - VoIP 통화

---

## 🚀 다음 단계

1. **API 클라이언트 설정** - 공통 API 클라이언트 구성
2. **인증 시스템 연동** - 토큰 관리 및 자동 로그인
3. **화면별 API 연동** - 위 체크리스트 순서대로 진행
4. **에러 처리** - 공통 에러 처리 로직 구현
5. **로딩 상태 관리** - API 호출 중 로딩 UI 표시

---

## 📞 지원 및 문의

구현 과정에서 문제가 발생하거나 추가 기능이 필요한 경우 언제든지 문의해 주세요!

**마지막 업데이트**: 2024년 1월
**문서 버전**: 1.0.0
