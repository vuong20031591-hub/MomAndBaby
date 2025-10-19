/**
 * Global Text Styles
 * Đảm bảo consistency cho text spacing và line height
 */

import { StyleSheet } from 'react-native';

/**
 * Standard line height multipliers
 */
export const LineHeightMultipliers = {
  tight: 1.2,
  normal: 1.4,
  relaxed: 1.6,
  loose: 1.8,
} as const;

/**
 * Calculate line height based on font size
 */
export const getLineHeight = (fontSize: number, multiplier: keyof typeof LineHeightMultipliers = 'normal') => {
  return fontSize * LineHeightMultipliers[multiplier];
};

/**
 * Standard text spacing
 */
export const TextSpacing = {
  none: 0,
  xs: 2,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 20,
} as const;

/**
 * Global text styles với proper line height
 */
export const GlobalTextStyles = StyleSheet.create({
  // Headings
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: getLineHeight(32, 'tight'),
    marginBottom: TextSpacing.lg,
  },
  h2: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: getLineHeight(28, 'tight'),
    marginBottom: TextSpacing.md,
  },
  h3: {
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: getLineHeight(24, 'tight'),
    marginBottom: TextSpacing.md,
  },
  h4: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: getLineHeight(20, 'normal'),
    marginBottom: TextSpacing.sm,
  },
  h5: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: getLineHeight(18, 'normal'),
    marginBottom: TextSpacing.sm,
  },
  h6: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: getLineHeight(16, 'normal'),
    marginBottom: TextSpacing.xs,
  },

  // Body text
  bodyLarge: {
    fontSize: 18,
    lineHeight: getLineHeight(18, 'normal'),
    marginBottom: TextSpacing.md,
  },
  body: {
    fontSize: 16,
    lineHeight: getLineHeight(16, 'normal'),
    marginBottom: TextSpacing.sm,
  },
  bodySmall: {
    fontSize: 14,
    lineHeight: getLineHeight(14, 'normal'),
    marginBottom: TextSpacing.sm,
  },
  caption: {
    fontSize: 12,
    lineHeight: getLineHeight(12, 'normal'),
    marginBottom: TextSpacing.xs,
  },

  // Special text
  subtitle: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: getLineHeight(20, 'normal'),
    marginBottom: TextSpacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: getLineHeight(14, 'normal'),
    marginBottom: TextSpacing.xs,
  },
  link: {
    fontSize: 16,
    lineHeight: getLineHeight(16, 'normal'),
    textDecorationLine: 'underline',
  },

  // Button text
  buttonLarge: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: getLineHeight(18, 'tight'),
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: getLineHeight(16, 'tight'),
  },
  buttonSmall: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: getLineHeight(14, 'tight'),
  },

  // Input text
  input: {
    fontSize: 16,
    lineHeight: getLineHeight(16, 'normal'),
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: getLineHeight(14, 'normal'),
    marginBottom: TextSpacing.xs,
  },
  inputError: {
    fontSize: 12,
    lineHeight: getLineHeight(12, 'normal'),
    marginTop: TextSpacing.xs,
  },

  // List text
  listItem: {
    fontSize: 16,
    lineHeight: getLineHeight(16, 'relaxed'),
    marginBottom: TextSpacing.sm,
  },
  listItemSmall: {
    fontSize: 14,
    lineHeight: getLineHeight(14, 'relaxed'),
    marginBottom: TextSpacing.xs,
  },

  // Card text
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: getLineHeight(18, 'normal'),
    marginBottom: TextSpacing.xs,
  },
  cardSubtitle: {
    fontSize: 14,
    lineHeight: getLineHeight(14, 'normal'),
    marginBottom: TextSpacing.sm,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: getLineHeight(14, 'relaxed'),
  },

  // Comment text
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: getLineHeight(14, 'normal'),
    marginBottom: TextSpacing.xs,
  },
  commentText: {
    fontSize: 14,
    lineHeight: getLineHeight(14, 'relaxed'),
  },
  commentMeta: {
    fontSize: 12,
    lineHeight: getLineHeight(12, 'normal'),
  },

  // No margin variants (for when you want to control spacing manually)
  h1NoMargin: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: getLineHeight(32, 'tight'),
  },
  h2NoMargin: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: getLineHeight(28, 'tight'),
  },
  h3NoMargin: {
    fontSize: 24,
    fontWeight: 'bold',
    lineHeight: getLineHeight(24, 'tight'),
  },
  h4NoMargin: {
    fontSize: 20,
    fontWeight: 'bold',
    lineHeight: getLineHeight(20, 'normal'),
  },
  bodyNoMargin: {
    fontSize: 16,
    lineHeight: getLineHeight(16, 'normal'),
  },
  bodySmallNoMargin: {
    fontSize: 14,
    lineHeight: getLineHeight(14, 'normal'),
  },
  captionNoMargin: {
    fontSize: 12,
    lineHeight: getLineHeight(12, 'normal'),
  },
});

/**
 * Helper function để tạo text style với custom spacing
 */
export const createTextStyle = (
  fontSize: number,
  options: {
    fontWeight?: string;
    lineHeightMultiplier?: keyof typeof LineHeightMultipliers;
    marginBottom?: number;
    color?: string;
  } = {}
) => {
  const {
    fontWeight = 'normal',
    lineHeightMultiplier = 'normal',
    marginBottom = 0,
    color,
  } = options;

  return {
    fontSize,
    fontWeight,
    lineHeight: getLineHeight(fontSize, lineHeightMultiplier),
    marginBottom,
    ...(color && { color }),
  };
};

/**
 * Utility để fix text spacing issues
 */
export const fixTextSpacing = (style: any) => {
  if (!style.lineHeight && style.fontSize) {
    return {
      ...style,
      lineHeight: getLineHeight(style.fontSize),
    };
  }
  return style;
};
