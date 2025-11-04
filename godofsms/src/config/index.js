/**
 * Config 통합 export
 * 
 * 모든 설정 파일들을 한 곳에서 import할 수 있도록 합니다.
 * 
 * 사용 예:
 * import { APP_CONFIG, ANIMATION_CONFIG, UI_CONFIG } from '@/config';
 */

export { APP_CONFIG } from './app.config';
export { ANIMATION_CONFIG } from './animation.config';
export { UI_CONFIG } from './ui.config';

// 전체를 하나의 객체로 export (선택적)
export { default as appConfig } from './app.config';
export { default as animationConfig } from './animation.config';
export { default as uiConfig } from './ui.config';

