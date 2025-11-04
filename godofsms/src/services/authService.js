import { apiClient } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = 'auth_token';
const REFRESH_TOKEN_KEY = 'refresh_token';

export const authService = {
  // 회원가입
  async register(userData) {
    try {
      console.log('회원가입 요청 데이터 (프론트엔드):', userData);
      console.log('phone_number:', userData.phone_number, '타입:', typeof userData.phone_number);
      console.log('birth_date:', userData.birth_date, '타입:', typeof userData.birth_date);
      console.log('gender:', userData.gender, '타입:', typeof userData.gender);
      
      const response = await apiClient.post('/auth/register/customer', userData);
      
      // 백엔드에서 TokenResponse를 반환하므로 access_token이 있으면 성공
      if (response.data.access_token) {
        // 회원가입 성공 시 자동 로그인
        return await this.login({
          email: userData.email,
          password: userData.password
        });
      }
      
      return response.data;
            } catch (error) {
              console.log('회원가입 에러 응답:', error.response?.data);
              
              // 백엔드에서 받은 구체적인 에러 메시지 사용
              let errorMessage = '회원가입에 실패했습니다.';
              
              if (error.response?.data?.detail) {
                errorMessage = error.response.data.detail;
              } else if (error.response?.data?.message) {
                errorMessage = error.response.data.message;
              } else if (error.response?.status) {
                // HTTP 상태 코드별 기본 메시지
                switch (error.response.status) {
                  case 400:
                    errorMessage = '입력된 정보가 올바르지 않습니다.';
                    break;
                  case 422:
                    errorMessage = '입력 형식이 올바르지 않습니다.';
                    break;
                  case 500:
                    errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
                    break;
                  default:
                    errorMessage = '회원가입 중 오류가 발생했습니다.';
                }
              }
              
              throw new Error(errorMessage);
            }
  },

  // 로그인
  async login(credentials) {
    try {
      const response = await apiClient.post('/auth/login', credentials);

      if (response.data && response.data.success) {
        // 백엔드 응답 형태 호환 처리 (top-level 또는 data 래핑)
        const payload = response.data.data || response.data;
        const accessToken = payload.access_token;
        const refreshToken = payload.refresh_token;
        const user = payload.user;

        if (!accessToken || !refreshToken || !user) {
          throw new Error('로그인 응답이 올바르지 않습니다.');
        }

        // 토큰 저장 (문자열 보장)
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, String(accessToken));
        await AsyncStorage.setItem(REFRESH_TOKEN_KEY, String(refreshToken));

        // API 클라이언트에 토큰 설정
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;

        return { success: true, user };
      }
      
      return response.data;
    } catch (error) {
      console.log('로그인 에러 응답:', error.response?.data);
      
      // 백엔드에서 받은 구체적인 에러 메시지 사용
      let errorMessage = '로그인에 실패했습니다.';
      
      if (error.response?.data?.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.status) {
        // HTTP 상태 코드별 기본 메시지
        switch (error.response.status) {
          case 401:
            errorMessage = '이메일/전화번호 또는 비밀번호가 올바르지 않습니다.';
            break;
          case 400:
            errorMessage = '입력된 정보가 올바르지 않습니다.';
            break;
          case 422:
            errorMessage = '입력 형식이 올바르지 않습니다.';
            break;
          case 500:
            errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
            break;
          default:
            errorMessage = '로그인 중 오류가 발생했습니다.';
        }
      }
      
      throw new Error(errorMessage);
    }
  },

  // 로그아웃
  async logout() {
    try {
      // 서버에 로그아웃 요청
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.log('Logout request failed:', error);
    } finally {
      // 로컬 토큰 삭제
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      await AsyncStorage.removeItem(REFRESH_TOKEN_KEY);
      
      // API 클라이언트에서 토큰 제거
      delete apiClient.defaults.headers.common['Authorization'];
    }
  },

  // 현재 사용자 정보 조회
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/auth/me');
      return response.data.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || '사용자 정보 조회에 실패했습니다.';
      throw new Error(errorMessage);
    }
  },

  // 토큰 갱신
  async refreshToken() {
    try {
      const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
      
      if (!refreshToken) {
        throw new Error('Refresh token not found');
      }

      const response = await apiClient.post('/auth/refresh', {
        refresh_token: refreshToken
      });
      // 백엔드 응답 스키마 호환 처리 (TokenResponse top-level 또는 {success, data})
      const body = response.data || {};
      const payload = body.data || body;
      const accessToken = payload?.access_token;
      const newRefreshToken = payload?.refresh_token || refreshToken;

      if (!accessToken) {
        throw new Error('Token refresh failed');
      }

      // 새 토큰 저장
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, String(accessToken));
      await AsyncStorage.setItem(REFRESH_TOKEN_KEY, String(newRefreshToken));
      
      // API 클라이언트에 새 토큰 설정
      apiClient.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      return accessToken;
    } catch (error) {
      // 토큰 갱신 실패 시 로그아웃
      await this.logout();
      throw error;
    }
  },

  // 자동 로그인 체크
  async checkAuthStatus() {
    try {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      
      if (!token) {
        return { isAuthenticated: false };
      }

      // 토큰 유효성 검사
      const user = await this.getCurrentUser();
      return { isAuthenticated: true, user };
    } catch (error) {
      // 토큰이 유효하지 않으면 갱신 시도
      try {
        await this.refreshToken();
        const user = await this.getCurrentUser();
        return { isAuthenticated: true, user };
      } catch (refreshError) {
        await this.logout();
        return { isAuthenticated: false };
      }
    }
  }
};
