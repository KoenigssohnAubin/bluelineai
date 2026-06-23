import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Badge from '../common/Badge';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

const PRIORITY_CONFIG = {
  critique: { color: COLORS.alert, icon: 'warning', bg: '#FFEBEE' },
  haute: { color: COLORS.warning, icon: 'alert-circle', bg: '#FFF3E0' },
  normale: { color: COLORS.success, icon: 'information-circle', bg: '#E8F5E9' },
};

const TYPE_ICONS = {
  'Cardiac Arrest': 'heart',
  'Stroke': 'medical',
  'Road Traffic Accident': 'car',
  'General Illness': 'person',
  'Fracture': 'body',
};

export default function MissionCard({ mission, onPress, compact = false }) {
  const pc = PRIORITY_CONFIG[mission.priority] || PRIORITY_CONFIG.normale;
  const typeIcon = TYPE_ICONS[mission.type] || 'medkit';

  return (
    <TouchableOpacity onPress={() => onPress && onPress(mission)} activeOpacity={0.85} style={[styles.card, SHADOWS.medium]}>
      <View style={[styles.leftBar, { backgroundColor: pc.color }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={[styles.typeIcon, { backgroundColor: pc.bg }]}>
            <Ionicons name={typeIcon} size={18} color={pc.color} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.type} numberOfLines={1}>{mission.type}</Text>
            <Text style={styles.code}>{mission.code}</Text>
          </View>
          <Badge type={mission.status} />
        </View>

        {!compact && (
          <>
            <View style={styles.divider} />
            <View style={styles.info}>
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={14} color={COLORS.textLight} />
                <Text style={styles.infoText} numberOfLines={1}>{mission.pickup.address}</Text>
              </View>
              <View style={styles.infoRow}>
                <Ionicons name="hospital-outline" size={14} color={COLORS.textLight} />
                <Text style={styles.infoText} numberOfLines={1}>{mission.destination.hospital}</Text>
              </View>
              {mission.patient?.name && (
                <View style={styles.infoRow}>
                  <Ionicons name="person-outline" size={14} color={COLORS.textLight} />
                  <Text style={styles.infoText} numberOfLines={1}>
                    {mission.patient.name} {mission.patient.age ? `• ${mission.patient.age} yrs` : ''}
                  </Text>
                </View>
              )}
            </View>
          </>
        )}

        {mission.eta && (
          <View style={styles.footer}>
            <View style={styles.etaBadge}>
              <Ionicons name="time-outline" size={13} color={COLORS.primary} />
              <Text style={styles.etaText}>ETA: {mission.eta}</Text>
            </View>
            {mission.distance && (
              <View style={styles.etaBadge}>
                <Ionicons name="navigate-outline" size={13} color={COLORS.primary} />
                <Text style={styles.etaText}>{mission.distance}</Text>
              </View>
            )}
            <Badge type={mission.priority} />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
    marginBottom: SIZES.sm,
    overflow: 'hidden',
  },
  leftBar: { width: 4 },
  content: { flex: 1, padding: SIZES.md },
  header: { flexDirection: 'row', alignItems: 'center' },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.sm,
  },
  headerText: { flex: 1 },
  type: { ...TYPOGRAPHY.bodyBold, fontSize: 15 },
  code: { ...TYPOGRAPHY.caption, marginTop: 1 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: SIZES.sm },
  info: { gap: 5 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { ...TYPOGRAPHY.body, fontSize: 13, flex: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, marginTop: SIZES.sm, flexWrap: 'wrap' },
  etaBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radius.full },
  etaText: { fontSize: 12, color: COLORS.primary, fontWeight: '600' },
});
