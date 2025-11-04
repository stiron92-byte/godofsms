/**
 * 색상 상수 정의
 * 
 * 앱 전체에서 사용되는 색상을 정의합니다.
 * 일관된 디자인을 유지하고 색상 변경을 쉽게 할 수 있습니다.
 * 
 * 사용 예:
 * import { COLORS } from '@/shared/constants/colors';
 * backgroundColor: COLORS.primary
 */

export const COLORS = {
  // Primary Colors - 주요 색상
  primary: '#2D3561',
  primaryDark: '#1A1F3A',
  primaryLight: '#4A5687',

  // Secondary Colors - 보조 색상
  secondary: '#C1403D',
  secondaryDark: '#8B2E2B',
  secondaryLight: '#D66562',

  // Background Colors - 배경 색상
  background: '#F5F7FA',
  backgroundDark: '#E8ECEF',
  backgroundLight: '#FFFFFF',

  // Text Colors - 텍스트 색상
  textPrimary: '#2D3561',
  textSecondary: '#7F8C8D',
  textLight: '#95A5A6',
  textWhite: '#FFFFFF',

  // Accent Colors - 강조 색상
  accent: '#DAA520', // 금색
  success: '#6BCB77',
  warning: '#FFD93D',
  error: '#FF6B6B',
  info: '#4ECDC4',

  // Traditional Colors - 전통 색상 (색동 패턴 등)
  traditional: {
    red: '#FF6B6B',
    cyan: '#4ECDC4',
    yellow: '#FFD93D',
    green: '#6BCB77',
    purple: '#A78BFA',
  },

  // Utility Colors - 유틸리티 색상
  transparent: 'transparent',
  shadow: 'rgba(0, 0, 0, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export default COLORS;

