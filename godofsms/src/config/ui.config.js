/**
 * UI 설정
 * 
 * 화면별 UI 관련 설정을 관리합니다.
 * 텍스트, 레이아웃 등의 설정값을 한 곳에서 관리할 수 있습니다.
 */

export const UI_CONFIG = {
  // 스플래시 화면 UI 설정
  splash: {
    // 성문 색상
    gate: {
      mainColor: '#C1403D',        // 전통적인 붉은색
      borderColor: '#8B2E2B',      // 어두운 붉은색 테두리
      decorationColor: '#DAA520',  // 금색 (장식)
    },

    // 색동 색상 (아이의 옷)
    colorStripes: [
      '#FF6B6B',  // 빨강
      '#4ECDC4',  // 청록
      '#FFD93D',  // 노랑
      '#6BCB77',  // 초록
      '#A78BFA',  // 보라
    ],

    // 배경 색상
    background: {
      main: '#2D3561',             // 어두운 남색
      light: '#FFF8E7',            // 밝은 빛 효과
      lightOpacity: 0.3,
    },
  },

  // 메인 화면 UI 설정
  main: {
    header: {
      title: '메인 화면',
      subtitle: '여기에 앱의 주요 기능이 들어갑니다',
    },

    welcome: {
      title: '환영합니다! 🎉',
      description: '이 영역에 원하시는 기능을 추가할 수 있습니다.',
    },

    buttons: [
      { id: 1, title: '기능 1' },
      { id: 2, title: '기능 2' },
      { id: 3, title: '기능 3' },
    ],
  },

  // 공통 UI 설정
  common: {
    // 그림자 설정
    shadow: {
      small: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 2,
      },
      medium: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
      },
      large: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
      },
    },
  },
};

export default UI_CONFIG;

