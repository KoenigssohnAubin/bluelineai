import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../../theme';

export default function Card({ children, style, variant = 'default', padding = true }) {
  const variants = {
    default: { backgroundColor: COLORS.card },
    primary: { backgroundColor: COLORS.primary },
    dark: { backgroundColor: COLORS.primaryDark },
    alert: { backgroundColor: '#FFF5F5', borderLeftWidth: 4, borderLeftColor: COLORS.alert },
    success: { backgroundColor: '#F1FBF3', borderLeftWidth: 4, borderLeftColor: COLORS.success },
    warning: { backgroundColor: '#FFF8E1', borderLeftWidth: 4, borderLeftColor: COLORS.warning },
    info: { backgroundColor: '#E3F2FD', borderLeftWidth: 4, borderLeftColor: COLORS.info },
  };

  return (
    <View
      style={[
        styles.card,
        padding && styles.padding,
        variants[variant] || variants.default,
        SHADOWS.small,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: SIZES.radius.md,
    overflow: 'hidden',
  },
  padding: {
    padding: SIZES.md,
  },
});
