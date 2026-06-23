export const COLORS = {
  primary: '#0057B8',
  primaryDark: '#0A2A5E',
  primaryLight: '#3A7BD5',
  white: '#FFFFFF',
  alert: '#E53935',
  success: '#43A047',
  warning: '#FF8F00',
  info: '#039BE5',
  background: '#F0F4F8',
  card: '#FFFFFF',
  border: '#E1E8F0',
  shadow: '#0A2A5E',
  textPrimary: '#0A2A5E',
  textSecondary: '#546E7A',
  textLight: '#90A4AE',
  textWhite: '#FFFFFF',
  overlay: 'rgba(10, 42, 94, 0.85)',
  green: '#2E7D32',
  orange: '#E65100',
  amber: '#F57F17',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
};

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  radius: {
    sm: 6,
    md: 12,
    lg: 20,
    full: 999,
  },
};

export const TYPOGRAPHY = {
  display: { fontSize: 32, fontWeight: '800', color: COLORS.textPrimary },
  h1: { fontSize: 26, fontWeight: '700', color: COLORS.textPrimary },
  h2: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary },
  h3: { fontSize: 18, fontWeight: '600', color: COLORS.textPrimary },
  h4: { fontSize: 16, fontWeight: '600', color: COLORS.textPrimary },
  body: { fontSize: 14, fontWeight: '400', color: COLORS.textSecondary },
  bodyBold: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  caption: { fontSize: 12, fontWeight: '400', color: COLORS.textLight },
  label: { fontSize: 11, fontWeight: '600', color: COLORS.textLight, letterSpacing: 0.5 },
};

export const SHADOWS = {
  small: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  medium: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  large: {
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 10,
  },
};
