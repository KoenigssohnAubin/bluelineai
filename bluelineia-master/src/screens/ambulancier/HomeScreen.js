import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MissionCard from '../../components/ambulancier/MissionCard';
import Badge from '../../components/common/Badge';
import Card from '../../components/common/Card';
import { useAuthStore, useMissionStore, useAlertStore } from '../../store';
import { useT } from '../../i18n';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user } = useAuthStore();
  const { missions, activeMission } = useMissionStore();
  const { alerts, unreadCount } = useAlertStore();
  const t = useT();
  const pulse = useRef(new Animated.Value(1)).current;

  const pendingMissions = missions.filter((m) => m.status === 'en_attente');
  const activeAlerts = alerts.filter((a) => a.active).slice(0, 2);
  const todayDone = missions.filter((m) => m.status === 'terminee').length;

  useEffect(() => {
    if (activeMission) {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, { toValue: 1.08, duration: 800, useNativeDriver: true }),
          Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      anim.start();
      return () => anim.stop();
    }
  }, [activeMission]);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />

      {/* Header */}
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>{t.greeting}</Text>
            <Text style={styles.name}>{user?.name?.split(' ')[0]} 👋</Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.alertBtn}
              onPress={() => navigation.navigate('Alertes')}
            >
              <Ionicons name="notifications-outline" size={22} color={COLORS.white} />
              {unreadCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <View style={styles.statusDot}>
              <View style={styles.dotInner} />
            </View>
          </View>
        </View>

        {/* Status Cards */}
        <View style={styles.statsRow}>
          {[
            { label: t.todayMissions, value: missions.length, color: '#fff', icon: 'list' },
            { label: t.done, value: todayDone, color: '#A5D6A7', icon: 'checkmark-circle' },
            { label: t.inProgress, value: activeMission ? 1 : 0, color: COLORS.alert, icon: 'radio-button-on' },
          ].map((s, i) => (
            <View key={i} style={styles.miniStat}>
              <Ionicons name={s.icon} size={16} color={s.color} />
              <Text style={[styles.miniStatValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.miniStatLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ padding: SIZES.md, paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Active Mission */}
        {activeMission ? (
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <TouchableOpacity
              onPress={() => navigation.navigate('MissionActive')}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[COLORS.alert, '#C62828']}
                style={[styles.activeMissionCard, SHADOWS.large]}
              >
                <View style={styles.activeMissionHeader}>
                  <View style={styles.sireneIcon}>
                    <Ionicons name="warning" size={20} color={COLORS.white} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.activeMissionTitle}>{t.activeMission}</Text>
                    <Text style={styles.activeMissionCode}>{activeMission.code}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.8)" />
                </View>
                <View style={styles.activeMissionDivider} />
                <Text style={styles.activeMissionType}>{activeMission.type}</Text>
                <View style={styles.activeMissionRow}>
                  <Ionicons name="location" size={14} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.activeMissionAddr} numberOfLines={1}>
                    {activeMission.pickup.address}
                  </Text>
                </View>
                <View style={styles.activeMissionFooter}>
                  <View style={styles.etaBadgeWhite}>
                    <Ionicons name="time" size={13} color={COLORS.alert} />
                    <Text style={styles.etaWhite}>ETA: {activeMission.eta}</Text>
                  </View>
                  <View style={styles.etaBadgeWhite}>
                    <Ionicons name="navigate" size={13} color={COLORS.alert} />
                    <Text style={styles.etaWhite}>{activeMission.distance}</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Card variant="info" style={styles.noMissionCard}>
            <View style={styles.noMissionRow}>
              <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
              <View style={{ flex: 1 }}>
                <Text style={styles.noMissionTitle}>{t.noActiveMission}</Text>
                <Text style={styles.noMissionSub}>{t.availableReady}</Text>
              </View>
            </View>
          </Card>
        )}

        {/* Alertes actives */}
        {activeAlerts.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              <Ionicons name="warning" size={15} color={COLORS.warning} /> {t.activeAlerts}
            </Text>
            {activeAlerts.map((alert) => (
              <Card key={alert.id} variant="warning" style={styles.alertCard}>
                <View style={styles.alertRow}>
                  <Ionicons
                    name={alert.type === 'accident' ? 'car' : alert.type === 'meteo' ? 'cloud' : 'alert-circle'}
                    size={16}
                    color={COLORS.warning}
                  />
                  <Text style={styles.alertMsg} numberOfLines={2}>{alert.message}</Text>
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Missions en attente */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>{t.pendingMissions}</Text>
            <Badge type="en_attente" label={`${pendingMissions.length}`} />
          </View>
          {pendingMissions.length === 0 ? (
            <Card>
              <Text style={[TYPOGRAPHY.body, { textAlign: 'center', color: COLORS.textLight }]}>
                {t.noPendingMissions}
              </Text>
            </Card>
          ) : (
            pendingMissions.map((m) => (
              <MissionCard
                key={m.id}
                mission={m}
                onPress={() => navigation.navigate('MissionActive', { mission: m })}
              />
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.quickActions}</Text>
          <View style={styles.actionsGrid}>
            {[
              { icon: 'navigate', labelKey: 'navigation', color: COLORS.primary, screen: 'MapNav' },
              { icon: 'megaphone', labelKey: 'signalIncident', color: COLORS.warning, screen: 'Signaler' },
              { icon: 'time', labelKey: 'history', color: COLORS.info, screen: 'Historique' },
              { icon: 'hospital', labelKey: 'hospitalsLabel', color: COLORS.success, screen: 'Hopitaux' },
            ].map((action) => (
              <TouchableOpacity
                key={action.screen}
                onPress={() => navigation.navigate(action.screen)}
                style={[styles.actionCard, SHADOWS.small]}
                activeOpacity={0.85}
              >
                <View style={[styles.actionIcon, { backgroundColor: `${action.color}15` }]}>
                  <Ionicons name={action.icon} size={24} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{t[action.labelKey]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.md },
  greeting: { fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '400' },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  alertBtn: { position: 'relative', padding: 4 },
  badge: { position: 'absolute', top: -2, right: -2, backgroundColor: COLORS.alert, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  statusDot: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  dotInner: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.success },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: SIZES.radius.md, padding: SIZES.sm },
  miniStat: { alignItems: 'center', gap: 3 },
  miniStatValue: { fontSize: 22, fontWeight: '800' },
  miniStatLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  scroll: { flex: 1 },
  activeMissionCard: { borderRadius: SIZES.radius.lg, padding: SIZES.md, marginBottom: SIZES.md },
  activeMissionHeader: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  sireneIcon: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  activeMissionTitle: { fontSize: 11, color: 'rgba(255,255,255,0.8)', fontWeight: '700', letterSpacing: 1 },
  activeMissionCode: { fontSize: 13, color: COLORS.white, fontWeight: '600' },
  activeMissionDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: SIZES.sm },
  activeMissionType: { fontSize: 18, fontWeight: '800', color: COLORS.white, marginBottom: 6 },
  activeMissionRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  activeMissionAddr: { fontSize: 13, color: 'rgba(255,255,255,0.85)', flex: 1 },
  activeMissionFooter: { flexDirection: 'row', gap: SIZES.sm, marginTop: SIZES.sm },
  etaBadgeWhite: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.white, paddingHorizontal: 10, paddingVertical: 4, borderRadius: SIZES.radius.full },
  etaWhite: { fontSize: 12, color: COLORS.alert, fontWeight: '700' },
  noMissionCard: { marginBottom: SIZES.md },
  noMissionRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md },
  noMissionTitle: { ...TYPOGRAPHY.bodyBold, color: COLORS.success },
  noMissionSub: { ...TYPOGRAPHY.caption, marginTop: 2 },
  section: { marginBottom: SIZES.md },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.sm },
  sectionTitle: { ...TYPOGRAPHY.h4, marginBottom: SIZES.sm },
  alertCard: { marginBottom: SIZES.xs },
  alertRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SIZES.sm },
  alertMsg: { ...TYPOGRAPHY.body, fontSize: 13, flex: 1 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm },
  actionCard: { flex: 1, minWidth: '45%', backgroundColor: COLORS.white, borderRadius: SIZES.radius.md, padding: SIZES.md, alignItems: 'center' },
  actionIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: SIZES.sm },
  actionLabel: { ...TYPOGRAPHY.caption, fontWeight: '600', color: COLORS.textSecondary },
});
