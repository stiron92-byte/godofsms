import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API 기본 설정
const API_BASE_URL = 'http://localhost:8000'; // iOS 시뮬레이터용
// const API_BASE_URL = 'http://10.0.2.2:8000'; // Android 에뮬레이터용

// Axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 요청 인터셉터 - 토큰 자동 추가
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Token retrieval error:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 응답 인터셉터 - 토큰 만료 처리
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = await AsyncStorage.getItem('refresh_token');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, {
            refresh_token: refreshToken
          });

          // 백엔드 응답 스키마 호환 처리 (TokenResponse top-level 또는 {success, data})
          const body = response.data || {};
          const payload = body.data || body;
          const accessToken = payload?.access_token;
          const newRefreshToken = payload?.refresh_token || refreshToken;

          if (accessToken) {
            await AsyncStorage.setItem('auth_token', String(accessToken));
            await AsyncStorage.setItem('refresh_token', String(newRefreshToken));
            apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return apiClient(originalRequest);
          }
        }
      } catch (refreshError) {
        // 토큰 갱신 실패 시 로그아웃
        await AsyncStorage.multiRemove(['auth_token', 'refresh_token']);
        // 로그인 화면으로 이동하는 로직 추가 가능
      }
    }
    
    return Promise.reject(error);
  }
);

export { apiClient };
export default apiClient;
