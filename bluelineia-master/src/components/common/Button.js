import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  style,
}) {
  const isDisabled = disabled || loading;

  const sizeStyles = {
    sm: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: SIZES.radius.sm },
    md: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: SIZES.radius.md },
    lg: { paddingVertical: 18, paddingHorizontal: 32, borderRadius: SIZES.radius.lg },
  };

  const textSizes = {
    sm: { fontSize: 13, fontWeight: '600' },
    md: { fontSize: 15, fontWeight: '700' },
    lg: { fontSize: 17, fontWeight: '700' },
  };

  if (variant === 'gradient') {
    return (
      <TouchableOpacity onPress={onPress} disabled={isDisabled} style={[styles.wrapper, style]} activeOpacity={0.85}>
        <LinearGradient
          colors={isDisabled ? ['#90A4AE', '#78909C'] : [COLORS.primaryLight, COLORS.primary, COLORS.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.gradient, sizeStyles[size]]}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.white} size="small" />
          ) : (
            <View style={styles.row}>
              {icon && <View style={styles.iconLeft}>{icon}</View>}
              <Text style={[styles.text, textSizes[size], { color: COLORS.white }]}>{title}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const variantStyles = {
    primary: {
      bg: isDisabled ? '#90A4AE' : COLORS.primary,
      text: COLORS.white,
    },
    secondary: {
      bg: COLORS.background,
      text: COLORS.primary,
      border: COLORS.border,
    },
    danger: {
      bg: isDisabled ? '#EF9A9A' : COLORS.alert,
      text: COLORS.white,
    },
    ghost: {
      bg: 'transparent',
      text: COLORS.primary,
    },
    success: {
      bg: COLORS.success,
      text: COLORS.white,
    },
  };

  const v = variantStyles[variant] || variantStyles.primary;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.button,
        sizeStyles[size],
        { backgroundColor: v.bg },
        v.border && { borderWidth: 1.5, borderColor: v.border },
        SHADOWS.small,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <View style={styles.row}>
          {icon && <View style={styles.iconLeft}>{icon}</View>}
          <Text style={[styles.text, textSizes[size], { color: v.text }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: { overflow: 'hidden' },
  gradient: { alignItems: 'center', justifyContent: 'center' },
  button: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconLeft: { marginRight: 8 },
  text: { letterSpacing: 0.3 },
});
