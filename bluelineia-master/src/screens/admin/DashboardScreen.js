import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StatCard from '../../components/admin/StatCard';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { useAuthStore, useMissionStore, useAmbulanceStore, useStatsStore, useAlertStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function DashboardScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const { missions } = useMissionStore();
  const { ambulances } = useAmbulanceStore();
  const { stats } = useStatsStore();
  const { alerts, unreadCount } = useAlertStore();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-GB'));

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString('en-GB')), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeAmbulances = ambulances.filter((a) => a.status === 'en_mission').length;
  const availableAmbulances = ambulances.filter((a) => a.status === 'disponible').length;
  const activeMissions = missions.filter((m) => m.status === 'en_cours').length;
  const activeAlerts = alerts.filter((a) => a.active);

  const recentActivity = missions.slice(0, 5);

  const barData = [
    { label: 'M', value: 18, max: 30 },
    { label: 'T', value: 24, max: 30 },
    { label: 'W', value: 21, max: 30 },
    { label: 'T', value: 29, max: 30 },
    { label: 'F', value: 26, max: 30 },
    { label: 'S', value: 15, max: 30 },
    { label: 'S', value: stats.today.missions, max: 30 },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerGreet}>Administration</Text>
            <Text style={styles.headerName}>{user?.name}</Text>
          </View>
          <View style={styles.headerRight}>
            <View style={styles.timeBadge}>
              <Ionicons name="time-outline" size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.timeText}>{currentTime}</Text>
            </View>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AlertesAdmin')
              }
              style={styles.notifBtn}
            >
              <Ionicons name="notifications-outline" size={22} color={COLORS.white} />
              {unreadCount > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* System Status */}
        <View style={styles.sysStatus}>
          <View style={styles.sysStatusDot} />
          <Text style={styles.sysStatusText}>System operational • 99.9% uptime</Text>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
      >
        {/* KPI Grid */}
        <View style={styles.kpiSection}>
          <View style={styles.kpiRow}>
            <StatCard
              label="Today's Missions"
              value={stats.today.missions}
              icon="list"
              color={COLORS.primary}
              gradient
              subtitle={`${stats.today.completed} completed`}
            />
            <StatCard
              label="Active Ambulances"
              value={activeAmbulances}
              icon="car-sport"
              color={COLORS.alert}
              gradient
              subtitle={`${availableAmbulances} available`}
            />
          </View>
          <View style={styles.kpiRow}>
            <StatCard
              label="Avg. Response"
              value={stats.today.avgTime}
              icon="stopwatch"
              color={COLORS.success}
              gradient
              subtitle="-12% vs last week"
            />
            <StatCard
              label="Success Rate"
              value={`${stats.today.successRate}%`}
              icon="checkmark-circle"
              color={COLORS.info}
              gradient
              subtitle="Target: 97%"
            />
          </View>
        </View>

        {/* Alertes actives */}
        {activeAlerts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Active Alerts</Text>
              <Badge type="critique" label={`${activeAlerts.length} active${activeAlerts.length > 1 ? 's' : ''}`} />
            </View>
            {activeAlerts.slice(0, 3).map((alert) => (
              <Card key={alert.id} variant="warning" style={styles.alertCard}>
                <View style={styles.alertRow}>
                  <Ionicons
                    name={alert.severity === 'haute' ? 'warning' : 'information-circle'}
                    size={16}
                    color={alert.severity === 'haute' ? COLORS.alert : COLORS.warning}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertMsg} numberOfLines={1}>{alert.message}</Text>
                    <Text style={styles.alertTime}>{alert.time} • {alert.location}</Text>
                  </View>
                  <Badge type={alert.severity} />
                </View>
              </Card>
            ))}
          </View>
        )}

        {/* Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Missions This Week</Text>
          <Card>
            <View style={styles.chart}>
              {barData.map((bar, i) => (
                <View key={i} style={styles.barCol}>
                  <Text style={styles.barValue}>{bar.value}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${(bar.value / bar.max) * 100}%`,
                          backgroundColor: i === barData.length - 1 ? COLORS.primary : '#BBDEFB',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{bar.label}</Text>
                </View>
              ))}
            </View>
            <View style={styles.chartFooter}>
              <Text style={styles.chartTotal}>Week Total: <Text style={{ color: COLORS.primary, fontWeight: '700' }}>133</Text></Text>
              <Text style={styles.chartTrend}>+8% vs previous week</Text>
            </View>
          </Card>
        </View>

        {/* Ambulances Status */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Ambulance Fleet</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Ambulances')}>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {ambulances.slice(0, 4).map((amb) => (
            <Card key={amb.id} style={styles.ambCard}>
              <View style={styles.ambRow}>
                <View style={[styles.ambIcon, { backgroundColor: amb.status === 'en_mission' ? '#E3F2FD' : amb.status === 'disponible' ? '#E8F5E9' : '#EEEEEE' }]}>
                  <Ionicons name="car-sport" size={18} color={amb.status === 'en_mission' ? COLORS.primary : amb.status === 'disponible' ? COLORS.success : COLORS.textLight} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ambCode}>{amb.code}</Text>
                  <Text style={styles.ambDriver}>{amb.driver}</Text>
                </View>
                <Badge type={amb.status} />
              </View>
            </Card>
          ))}
        </View>

        {/* Activité récente */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Rapports')}>
              <Text style={styles.seeAll}>Reports</Text>
            </TouchableOpacity>
          </View>
          {recentActivity.map((m) => (
            <View key={m.id} style={styles.activityItem}>
              <View style={styles.activityDot} />
              <View style={{ flex: 1 }}>
                <Text style={styles.activityText}>{m.type} • {m.code}</Text>
                <Text style={styles.activityTime}>{m.dispatchTime || 'Pending'}</Text>
              </View>
              <Badge type={m.status} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.sm },
  headerGreet: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  headerName: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  timeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: SIZES.radius.full },
  timeText: { fontSize: 12, color: COLORS.white, fontWeight: '600' },
  notifBtn: { position: 'relative', padding: 4 },
  notifBadge: { position: 'absolute', top: 0, right: 0, backgroundColor: COLORS.alert, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  notifBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '700' },
  sysStatus: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: SIZES.radius.full, paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start' },
  sysStatusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.success },
  sysStatusText: { fontSize: 11, color: 'rgba(255,255,255,0.8)' },
  kpiSection: { padding: SIZES.md, paddingBottom: 0 },
  kpiRow: { flexDirection: 'row', marginBottom: SIZES.sm },
  section: { paddingHorizontal: SIZES.md, marginBottom: SIZES.md },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.sm },
  sectionTitle: { ...TYPOGRAPHY.h4 },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  alertCard: { marginBottom: SIZES.xs },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  alertMsg: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  alertTime: { fontSize: 11, color: COLORS.textLight, marginTop: 2 },
  chart: { flexDirection: 'row', height: 120, alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: SIZES.sm },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barValue: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600' },
  barTrack: { width: 24, height: 80, backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  barLabel: { fontSize: 10, color: COLORS.textLight, fontWeight: '600' },
  chartFooter: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: SIZES.sm, borderTopWidth: 1, borderTopColor: COLORS.border },
  chartTotal: { fontSize: 13, color: COLORS.textSecondary },
  chartTrend: { fontSize: 12, color: COLORS.success, fontWeight: '600' },
  ambCard: { marginBottom: SIZES.xs },
  ambRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  ambIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  ambCode: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  ambDriver: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  activityItem: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, paddingVertical: SIZES.sm, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  activityDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.primary },
  activityText: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  activityTime: { fontSize: 11, color: COLORS.textLight, marginTop: 1 },
});
