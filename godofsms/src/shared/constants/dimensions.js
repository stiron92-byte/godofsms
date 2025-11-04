/**
 * 크기 상수 정의
 * 
 * 앱 전체에서 사용되는 크기, 간격, 폰트 사이즈 등을 정의합니다.
 * 
 * 사용 예:
 * import { SPACING, FONT_SIZE } from '@/shared/constants/dimensions';
 * padding: SPACING.medium
 */

// Spacing - 간격
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  medium: 12, // md와 동일한 값
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

// Font Sizes - 폰트 크기
export const FONT_SIZE = {
  xs: 10,
  sm: 12,
  md: 14,
  medium: 14, // md와 동일한 값
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  huge: 32,
  massive: 48,
};

// Border Radius - 모서리 둥글기
export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 20,
  round: 9999, // 완전한 원형
};

// Icon Sizes - 아이콘 크기
export const ICON_SIZE = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 32,
  xl: 40,
};

// Button Heights - 버튼 높이
export const BUTTON_HEIGHT = {
  sm: 32,
  md: 44,
  lg: 56,
};

export default {
  SPACING,
  FONT_SIZE,
  BORDER_RADIUS,
  ICON_SIZE,
  BUTTON_HEIGHT,
};

