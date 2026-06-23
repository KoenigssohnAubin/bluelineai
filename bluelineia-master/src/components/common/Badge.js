import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../../theme';

const VARIANTS = {
  critique: { bg: '#FFEBEE', text: COLORS.alert, label: 'CRITICAL' },
  haute: { bg: '#FFF3E0', text: COLORS.warning, label: 'HIGH' },
  normale: { bg: '#E8F5E9', text: COLORS.success, label: 'NORMAL' },
  en_cours: { bg: '#E3F2FD', text: COLORS.primary, label: 'IN PROGRESS' },
  en_attente: { bg: '#FFF3E0', text: COLORS.warning, label: 'PENDING' },
  terminee: { bg: '#E8F5E9', text: COLORS.success, label: 'COMPLETED' },
  disponible: { bg: '#E8F5E9', text: COLORS.success, label: 'AVAILABLE' },
  en_mission: { bg: '#E3F2FD', text: COLORS.primary, label: 'ON MISSION' },
  maintenance: { bg: '#EEEEEE', text: '#757575', label: 'MAINTENANCE' },
  saturation: { bg: '#FFEBEE', text: COLORS.alert, label: 'FULL' },
  actif: { bg: '#E8F5E9', text: COLORS.success, label: 'ACTIVE' },
  inactif: { bg: '#EEEEEE', text: '#757575', label: 'INACTIVE' },
};

export default function Badge({ type, label, size = 'sm' }) {
  const variant = VARIANTS[type] || { bg: '#EEEEEE', text: '#757575', label: type?.toUpperCase() || '' };
  const displayLabel = label || variant.label;

  return (
    <View style={[styles.badge, { backgroundColor: variant.bg }, size === 'md' && styles.md]}>
      <Text style={[styles.text, { color: variant.text }, size === 'md' && styles.textMd]}>
        {displayLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: SIZES.radius.full,
    alignSelf: 'flex-start',
  },
  md: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textMd: {
    fontSize: 12,
  },
});
