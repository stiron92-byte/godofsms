import { StyleSheet } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZE } from '../constants';

/**
 * 공통 스타일 정의
 * 
 * 앱 전체에서 재사용할 수 있는 스타일을 정의합니다.
 * 코드 중복을 줄이고 일관된 디자인을 유지할 수 있습니다.
 * 
 * 사용 예:
 * import { commonStyles } from '@/shared/styles';
 * <View style={[commonStyles.card, styles.customStyle]} />
 */

export const commonStyles = StyleSheet.create({
  // Container Styles - 컨테이너 스타일
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  containerPadded: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.xl,
  },

  // Card Styles - 카드 스타일
  card: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    }, 
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },

  cardSmall: {
    backgroundColor: COLORS.backgroundLight,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 3,
  },

  // Text Styles - 텍스트 스타일
  heading1: {
    fontSize: FONT_SIZE.massive,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },

  heading2: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },

  heading3: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },

  bodyText: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },

  caption: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textLight,
  },

  // Button Styles - 버튼 스타일
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },

  buttonText: {
    color: COLORS.textWhite,
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
  },

  buttonSecondary: {
    backgroundColor: COLORS.backgroundLight,
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.xxl,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonSecondaryText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.lg,
    fontWeight: '600',
  },

  // Layout Styles - 레이아웃 스타일
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Shadow Styles - 그림자 스타일
  shadowSm: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },

  shadowMd: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },

  shadowLg: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
});

export default commonStyles;

