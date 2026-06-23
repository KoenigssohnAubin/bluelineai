import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function StatCard({ label, value, icon, color = COLORS.primary, gradient = false, subtitle }) {
  const gradientMap = {
    [COLORS.primary]: [COLORS.primaryLight, COLORS.primary],
    [COLORS.alert]: ['#EF5350', '#E53935'],
    [COLORS.success]: ['#66BB6A', '#43A047'],
    [COLORS.warning]: ['#FFA726', '#FF8F00'],
    [COLORS.info]: ['#29B6F6', '#039BE5'],
  };

  const colors = gradientMap[color] || [color, color];

  if (gradient) {
    return (
      <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, SHADOWS.medium]}>
        <View style={styles.iconBg}>
          <Ionicons name={icon} size={22} color="rgba(255,255,255,0.9)" />
        </View>
        <Text style={styles.valueWhite}>{value}</Text>
        <Text style={styles.labelWhite}>{label}</Text>
        {subtitle && <Text style={styles.subtitleWhite}>{subtitle}</Text>}
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: COLORS.white }, SHADOWS.small]}>
      <View style={[styles.iconContainer, { backgroundColor: `${color}18` }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: SIZES.radius.md,
    padding: SIZES.md,
    margin: SIZES.xs,
    minWidth: '45%',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SIZES.sm,
  },
  iconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SIZES.sm,
  },
  value: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 2,
  },
  valueWhite: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 2,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  labelWhite: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  subtitle: { ...TYPOGRAPHY.caption, marginTop: 2 },
  subtitleWhite: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
});
