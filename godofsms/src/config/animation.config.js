/**
 * 애니메이션 설정
 * 
 * 앱 전체에서 사용되는 애니메이션 관련 설정값을 관리합니다.
 * duration, delay 등의 값을 여기서 한 번에 조정할 수 있습니다.
 */

export const ANIMATION_CONFIG = {
  // 스플래시 화면 애니메이션 설정
  splash: {
    // 성문 애니메이션
    gate: {
      initialDelay: 1000,          // 애니메이션 시작 전 대기 시간 (1초)
      duration: 1500,              // 성문이 열리는 시간 (1.5초)
      useNativeDriver: true,       // 네이티브 드라이버 사용 (성능 최적화)
    },

    // 아이 캐릭터 애니메이션
    child: {
      scaleDuration: 1000,         // 아이가 커졌다 작아지는 시간 (1초)
      scaleValue: 1.05,            // 확대 비율 (5%)
      useNativeDriver: true,
    },

    // 앱 이름 애니메이션
    appName: {
      duration: 1500,              // 페이드인 시간 (1.5초)
      delay: 500,                  // 성문이 열린 후 지연 시간 (0.5초)
      useNativeDriver: true,
    },

    // 화면 전환
    transition: {
      autoNavigateDelay: 3500,     // 메인 화면으로 자동 전환 시간 (3.5초)
      navigationRoute: 'Main',     // 이동할 화면 이름
    },
  },

  // 공통 애니메이션 설정
  common: {
    // 기본 페이드 애니메이션
    fade: {
      duration: 300,
      useNativeDriver: true,
    },

    // 기본 슬라이드 애니메이션
    slide: {
      duration: 400,
      useNativeDriver: true,
    },

    // 기본 스케일 애니메이션
    scale: {
      duration: 200,
      useNativeDriver: true,
    },
  },

  // 버튼 피드백 애니메이션
  button: {
    pressScale: 0.95,              // 버튼 눌렀을 때 크기 (95%)
    duration: 100,
  },
};

export default ANIMATION_CONFIG;

