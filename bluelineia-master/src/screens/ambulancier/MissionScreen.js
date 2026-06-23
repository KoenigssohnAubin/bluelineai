import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { useMissionStore, useAuthStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function MissionScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { activeMission, acceptMission, completeMission } = useMissionStore();
  const { user } = useAuthStore();
  const mission = route?.params?.mission || activeMission;

  if (!mission) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top }]}>
        <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.emptyHeader}>
          <Text style={styles.emptyHeaderTitle}>Mission Active</Text>
        </LinearGradient>
        <View style={styles.emptyBody}>
          <Ionicons name="checkmark-circle-outline" size={64} color={COLORS.textLight} />
          <Text style={styles.emptyTitle}>No active mission</Text>
          <Text style={styles.emptySubtitle}>You are available and awaiting a mission</Text>
        </View>
      </View>
    );
  }

  const handleAccept = () => {
    Alert.alert(
      'Accept Mission',
      `Confirm taking over mission ${mission.code}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            acceptMission(mission.id, user?.vehicule || 'LAS-E1-001', user?.name || 'Paramedic');
            Alert.alert('Mission Accepted', 'Navigation is starting automatically.', [
              { text: 'OK', onPress: () => navigation.navigate('MapNav') },
            ]);
          },
        },
      ]
    );
  };

  const handleComplete = () => {
    Alert.alert(
      'Complete Mission',
      'Confirm arrival at hospital and mission completion?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          style: 'destructive',
          onPress: () => {
            completeMission(mission.id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const PRIORITY_CONFIG = {
    critique: { color: COLORS.alert, label: 'CRITICAL', gradient: ['#E53935', '#B71C1C'] },
    haute: { color: COLORS.warning, label: 'HIGH', gradient: ['#FF8F00', '#E65100'] },
    normale: { color: COLORS.success, label: 'NORMAL', gradient: [COLORS.success, '#1B5E20'] },
  };

  const pc = PRIORITY_CONFIG[mission.priority] || PRIORITY_CONFIG.normale;

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={pc.gradient}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={styles.headerCode}>{mission.code}</Text>
            <Text style={styles.headerType}>{mission.type}</Text>
          </View>
          <View style={styles.priorityBadge}>
            <Text style={styles.priorityText}>{pc.label}</Text>
          </View>
        </View>

        {mission.eta && (
          <View style={styles.etaRow}>
            <View style={styles.etaItem}>
              <Ionicons name="time" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.etaLabel}>ETA</Text>
              <Text style={styles.etaValue}>{mission.eta}</Text>
            </View>
            <View style={styles.etaDivider} />
            <View style={styles.etaItem}>
              <Ionicons name="navigate" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.etaLabel}>Distance</Text>
              <Text style={styles.etaValue}>{mission.distance}</Text>
            </View>
            <View style={styles.etaDivider} />
            <View style={styles.etaItem}>
              <Ionicons name="medical" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={styles.etaLabel}>Statut</Text>
              <Text style={styles.etaValue}>{mission.status === 'en_cours' ? 'En Route' : 'Pending'}</Text>
            </View>
          </View>
        )}
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: SIZES.md, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* AI Route Info */}
        <Card variant="info" style={styles.aiCard}>
          <View style={styles.aiRow}>
            <View style={styles.aiIcon}>
              <Ionicons name="flash" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.aiTitle}>AI Optimised Route</Text>
              <Text style={styles.aiSub}>Route deviation recommended — 3 min saved</Text>
            </View>
            <Badge type="en_cours" label="ACTIF" />
          </View>
        </Card>

        {/* Patient */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patient</Text>
          <Card>
            <InfoRow icon="person" label="Name" value={mission.patient?.name || 'Anonymous'} />
            {mission.patient?.age && <InfoRow icon="calendar" label="Age" value={`${mission.patient.age} yrs`} />}
            <InfoRow icon="medical" label="Condition" value={mission.patient?.condition || 'Not specified'} />
          </Card>
        </View>

        {/* Adresses */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Route</Text>
          <Card>
            <View style={styles.routeBlock}>
              <View style={styles.routeDot} />
              <View style={styles.routeLine} />
              <View style={[styles.routeDot, { backgroundColor: COLORS.alert }]} />
            </View>
            <View style={styles.routeDetails}>
              <View style={styles.routePoint}>
                <Text style={styles.routePointLabel}>Pickup</Text>
                <Text style={styles.routePointAddr}>{mission.pickup.address}</Text>
              </View>
              <View style={styles.routePoint}>
                <Text style={styles.routePointLabel}>Destination</Text>
                <Text style={styles.routePointAddr}>{mission.destination.hospital}</Text>
                <Text style={styles.routePointSub}>{mission.destination.address}</Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Mission Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mission Info</Text>
          <Card>
            <InfoRow icon="code" label="Code" value={mission.code} />
            <InfoRow icon="car-sport" label="Ambulance" value={mission.ambulance || 'Not assigned'} />
            {mission.dispatchTime && <InfoRow icon="time" label="Dispatch" value={mission.dispatchTime} />}
            {mission.arrivalTime && <InfoRow icon="checkmark-circle" label="Arrival" value={mission.arrivalTime} />}
          </Card>
        </View>

        {/* Alertes de trajet */}
        {mission.alerts?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Route Alerts</Text>
            {mission.alerts.map((alert, i) => (
              <Card key={i} variant="warning" style={styles.alertCard}>
                <View style={styles.alertRow}>
                  <Ionicons name="warning" size={16} color={COLORS.warning} />
                  <Text style={styles.alertText}>{alert}</Text>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Bottom Actions */}
      <View style={[styles.bottomActions, { paddingBottom: insets.bottom + SIZES.sm }]}>
        {mission.status === 'en_attente' && (
          <Button
            title="Accepter la Mission"
            onPress={handleAccept}
            variant="gradient"
            size="lg"
            style={{ marginBottom: SIZES.sm }}
            icon={<Ionicons name="checkmark-circle" size={18} color={COLORS.white} />}
          />
        )}
        {mission.status === 'en_cours' && (
          <View style={styles.actionsRow}>
            <Button
              title="Navigation"
              onPress={() => navigation.navigate('MapNav')}
              variant="primary"
              style={{ flex: 1 }}
              icon={<Ionicons name="navigate" size={16} color={COLORS.white} />}
            />
            <Button
              title="Arrival"
              onPress={handleComplete}
              variant="success"
              style={{ flex: 1, marginLeft: SIZES.sm }}
              icon={<Ionicons name="checkmark" size={16} color={COLORS.white} />}
            />
          </View>
        )}
      </View>
    </View>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={`${icon}-outline`} size={16} color={COLORS.textLight} style={{ width: 20 }} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, backgroundColor: COLORS.background },
  emptyHeader: { padding: SIZES.xl, alignItems: 'center' },
  emptyHeaderTitle: { fontSize: 20, fontWeight: '700', color: COLORS.white },
  emptyBody: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SIZES.xl },
  emptyTitle: { ...TYPOGRAPHY.h3, marginTop: SIZES.md, color: COLORS.textSecondary },
  emptySubtitle: { ...TYPOGRAPHY.body, textAlign: 'center', marginTop: SIZES.sm },
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SIZES.md },
  backBtn: { marginRight: SIZES.sm, padding: 4 },
  headerCode: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  headerType: { fontSize: 20, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  priorityBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: SIZES.radius.full },
  priorityText: { fontSize: 11, fontWeight: '700', color: COLORS.white, letterSpacing: 1 },
  etaRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: SIZES.radius.md, padding: SIZES.sm, justifyContent: 'space-around' },
  etaItem: { alignItems: 'center', gap: 2 },
  etaLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' },
  etaValue: { fontSize: 14, fontWeight: '800', color: COLORS.white },
  etaDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  aiCard: { marginBottom: SIZES.md },
  aiRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  aiIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center' },
  aiTitle: { ...TYPOGRAPHY.bodyBold, color: COLORS.primary },
  aiSub: { ...TYPOGRAPHY.caption, marginTop: 2 },
  section: { marginBottom: SIZES.md },
  sectionTitle: { ...TYPOGRAPHY.h4, marginBottom: SIZES.sm },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: SIZES.xs, gap: SIZES.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoLabel: { fontSize: 13, color: COLORS.textLight, width: 80 },
  infoValue: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, flex: 1 },
  routeBlock: { position: 'absolute', left: SIZES.md, top: SIZES.md, bottom: SIZES.md, width: 16, alignItems: 'center' },
  routeDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.primary },
  routeLine: { flex: 1, width: 2, backgroundColor: COLORS.border, marginVertical: 4 },
  routeDetails: { paddingLeft: 28 },
  routePoint: { paddingVertical: SIZES.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  routePointLabel: { fontSize: 11, color: COLORS.textLight, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 4 },
  routePointAddr: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  routePointSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  alertCard: { marginBottom: SIZES.xs },
  alertRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SIZES.sm },
  alertText: { flex: 1, fontSize: 13, color: COLORS.warning, fontWeight: '500' },
  bottomActions: { backgroundColor: COLORS.white, padding: SIZES.md, borderTopWidth: 1, borderTopColor: COLORS.border, ...SHADOWS.large },
  actionsRow: { flexDirection: 'row' },
});
