/**
 * 앱 전반적인 설정
 * 
 * 앱 이름, 버전, 기타 메타 정보를 관리합니다.
 * 이 값들을 변경하면 앱 전체에 반영됩니다.
 */

export const APP_CONFIG = {
  // 앱 정보
  name: '천신만신',            // 앱 이름
  subtitle: '한국 전통의 신들', // 앱 부제목
  version: '1.0.0',            // 앱 버전
  
  // 개발자 정보
  developer: {
    name: 'Developer',
    email: 'dev@example.com',
  },

  // 환경 설정
  environment: 'development',   // 'development' | 'staging' | 'production'
  
  // API 설정
  api: {
    baseURL: 'https://api.example.com',
    timeout: 10000,             // 10초
  },

  // 디버그 설정
  debug: {
    showLogs: true,
    showNetworkLogs: true,
  },
};

export default APP_CONFIG;

