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
import Card from '../../components/common/Card';
import StatCard from '../../components/admin/StatCard';
import { useMissionStore, useAmbulanceStore, useStatsStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY } from '../../theme';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { missions } = useMissionStore();
  const { ambulances } = useAmbulanceStore();
  const { stats } = useStatsStore();
  const [liveCounter, setLiveCounter] = useState(stats.today.missions);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveCounter((prev) => (Math.random() > 0.7 ? prev + 1 : prev));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const completionRate = Math.round((stats.today.completed / stats.today.missions) * 100);

  const performanceData = [
    { label: 'ETA accuracy (AI)', value: 94.2, max: 100, color: COLORS.primary },
    { label: 'Paramedic adoption rate', value: 89, max: 100, color: COLORS.success },
    { label: 'System availability', value: 99.9, max: 100, color: COLORS.info },
    { label: 'Mission success rate', value: completionRate, max: 100, color: COLORS.warning },
  ];

  const typeDistribution = [
    { type: 'Cardiac Arrest', count: 8, percent: 33, color: COLORS.alert },
    { type: 'Stroke', count: 5, percent: 21, color: '#E91E63' },
    { type: 'Road Accident', count: 6, percent: 25, color: COLORS.warning },
    { type: 'General Illness', count: 3, percent: 13, color: COLORS.info },
    { type: 'Other', count: 2, percent: 8, color: COLORS.textLight },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={['#00838F', '#006064']}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <Text style={styles.headerTitle}>Operational Statistics</Text>
        <Text style={styles.headerSub}>Live data • {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: SIZES.md, paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Live counter */}
        <Card style={styles.liveCard}>
          <View style={styles.liveRow}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveLabel}>EN DIRECT</Text>
            </View>
            <Text style={styles.liveValue}>{liveCounter}</Text>
            <Text style={styles.liveUnit}>missions{'\n'}today</Text>
          </View>
        </Card>

        {/* KPI Grid */}
        <View style={styles.kpiRow}>
          <StatCard label="Completed" value={stats.today.completed} icon="checkmark-circle" color={COLORS.success} gradient />
          <StatCard label="In Progress" value={missions.filter((m) => m.status === 'en_cours').length} icon="radio-button-on" color={COLORS.alert} gradient />
        </View>
        <View style={styles.kpiRow}>
          <StatCard label="Avg. Time" value={stats.today.avgTime} icon="stopwatch" color={COLORS.primary} gradient />
          <StatCard label="Ambulances" value={`${ambulances.filter((a) => a.status === 'en_mission').length}/${ambulances.length}`} icon="car-sport" color={COLORS.info} gradient />
        </View>

        {/* Performance IA */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Performance</Text>
          <Card>
            {performanceData.map((item, i) => (
              <View key={i} style={[styles.perfRow, i > 0 && styles.perfRowBorder]}>
                <Text style={styles.perfLabel}>{item.label}</Text>
                <View style={styles.perfRight}>
                  <View style={styles.perfBarTrack}>
                    <View
                      style={[styles.perfBarFill, { width: `${item.value}%`, backgroundColor: item.color }]}
                    />
                  </View>
                  <Text style={[styles.perfValue, { color: item.color }]}>{item.value}%</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* Type distribution */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Intervention Types</Text>
          <Card>
            {typeDistribution.map((item, i) => (
              <View key={i} style={[styles.typeRow, i > 0 && styles.typeRowBorder]}>
                <View style={[styles.typeDot, { backgroundColor: item.color }]} />
                <Text style={styles.typeLabel}>{item.type}</Text>
                <View style={styles.typeRight}>
                  <Text style={styles.typeCount}>{item.count}</Text>
                  <View style={styles.typeBarTrack}>
                    <View style={[styles.typeBarFill, { width: `${item.percent}%`, backgroundColor: item.color }]} />
                  </View>
                  <Text style={styles.typePercent}>{item.percent}%</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* KPI targets */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>KPI Targets</Text>
          {[
            { label: 'Response time reduction', target: '-30%', actual: '-31%', achieved: true },
            { label: 'App availability', target: '99.9%', actual: '99.9%', achieved: true },
            { label: 'API response time', target: '< 3s', actual: '1.2s', achieved: true },
            { label: 'GPS update interval', target: '5 sec', actual: '5 sec', achieved: true },
            { label: 'Paramedic adoption rate', target: '> 85%', actual: '89%', achieved: true },
          ].map((kpi, i) => (
            <Card key={i} style={styles.kpiCard}>
              <View style={styles.kpiRow2}>
                <View style={[styles.kpiIcon, { backgroundColor: kpi.achieved ? '#E8F5E9' : '#FFEBEE' }]}>
                  <Ionicons name={kpi.achieved ? 'checkmark-circle' : 'close-circle'} size={20} color={kpi.achieved ? COLORS.success : COLORS.alert} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.kpiLabel}>{kpi.label}</Text>
                  <View style={styles.kpiValues}>
                    <Text style={styles.kpiTarget}>Target: {kpi.target}</Text>
                    <Text style={[styles.kpiActual, { color: kpi.achieved ? COLORS.success : COLORS.alert }]}>
                      Actual: {kpi.actual}
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          ))}
        </View>

        {/* AI Insights */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Insights</Text>
          <Card variant="info">
            <View style={styles.insightRow}>
              <Ionicons name="flash" size={18} color={COLORS.primary} />
              <Text style={styles.insightText}>
                XGBoost algorithm predicts a 15% increase in missions between 11am and 2pm. Recommendation: alert 2 additional ambulances.
              </Text>
            </View>
          </Card>
          <Card variant="warning" style={{ marginTop: SIZES.sm }}>
            <View style={styles.insightRow}>
              <Ionicons name="warning" size={18} color={COLORS.warning} />
              <Text style={styles.insightText}>
                Traffic congestion forecast on the North Circular from 5pm. Routes will be automatically recalculated.
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.lg, paddingTop: SIZES.md },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  liveCard: { marginBottom: SIZES.sm },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.alert },
  liveLabel: { fontSize: 12, fontWeight: '800', color: COLORS.alert, letterSpacing: 1 },
  liveValue: { fontSize: 48, fontWeight: '900', color: COLORS.primary },
  liveUnit: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center' },
  kpiRow: { flexDirection: 'row', marginBottom: SIZES.sm },
  section: { marginBottom: SIZES.md },
  sectionTitle: { ...TYPOGRAPHY.h4, marginBottom: SIZES.sm },
  perfRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SIZES.sm, gap: SIZES.sm },
  perfRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  perfLabel: { fontSize: 13, color: COLORS.textSecondary, flex: 1 },
  perfRight: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  perfBarTrack: { width: 80, height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  perfBarFill: { height: '100%', borderRadius: 3 },
  perfValue: { fontSize: 13, fontWeight: '800', width: 42, textAlign: 'right' },
  typeRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SIZES.sm, gap: SIZES.sm },
  typeRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  typeDot: { width: 10, height: 10, borderRadius: 5 },
  typeLabel: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  typeRight: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  typeCount: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, width: 20, textAlign: 'right' },
  typeBarTrack: { width: 60, height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  typeBarFill: { height: '100%', borderRadius: 3 },
  typePercent: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, width: 32 },
  kpiCard: { marginBottom: SIZES.xs },
  kpiRow2: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  kpiIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  kpiLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 3 },
  kpiValues: { flexDirection: 'row', gap: SIZES.md },
  kpiTarget: { fontSize: 12, color: COLORS.textLight },
  kpiActual: { fontSize: 12, fontWeight: '700' },
  insightRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SIZES.sm },
  insightText: { flex: 1, fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
});
