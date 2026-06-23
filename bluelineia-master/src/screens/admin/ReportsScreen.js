import React, { useState } from 'react';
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
import StatCard from '../../components/admin/StatCard';
import { useStatsStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY } from '../../theme';

const PERIODS = ['Today', 'Week', 'Month'];

export default function ReportsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { stats } = useStatsStore();
  const [period, setPeriod] = useState('Today');

  const currentStats = period === 'Today' ? stats.today : period === 'Week' ? stats.week : stats.month;

  const hourlyData = [
    { hour: '06', missions: 2 },
    { hour: '07', missions: 4 },
    { hour: '08', missions: 7 },
    { hour: '09', missions: 5 },
    { hour: '10', missions: 9 },
    { hour: '11', missions: 6 },
    { hour: '12', missions: 4 },
  ];

  const maxMissions = Math.max(...hourlyData.map((d) => d.missions));

  const zoneData = [
    { zone: 'Central London (EC1–WC2)', missions: 38, percent: 62 },
    { zone: 'East London (E1–E14)', missions: 22, percent: 36 },
    { zone: 'North London (N1–N19)', missions: 18, percent: 30 },
    { zone: 'South London (SE1–SE17)', missions: 15, percent: 25 },
    { zone: 'West London (W1–W14)', missions: 9, percent: 15 },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reports & Statistics</Text>
          <TouchableOpacity
            style={styles.exportBtn}
            onPress={() => Alert.alert('Export', 'Report exported as PDF and CSV')}
          >
            <Ionicons name="download-outline" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        {/* Period selector */}
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setPeriod(p)}
              style={[styles.periodChip, period === p && styles.periodChipActive]}
            >
              <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: SIZES.md, paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
      >
        {/* KPI cards */}
        <View style={styles.kpiRow}>
          <StatCard
            label="Missions"
            value={currentStats.missions}
            icon="list"
            color={COLORS.primary}
            gradient
          />
          <StatCard
            label="Success"
            value={`${currentStats.successRate}%`}
            icon="checkmark-circle"
            color={COLORS.success}
            gradient
          />
        </View>
        <View style={styles.kpiRow}>
          <StatCard
            label="Avg. Time"
            value={currentStats.avgTime}
            icon="stopwatch"
            color={COLORS.info}
            gradient
          />
          <StatCard
            label="Completed"
            value={currentStats.completed}
            icon="flag"
            color={COLORS.warning}
            gradient
          />
        </View>

        {/* Hourly chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hourly Mission Distribution</Text>
          <Card>
            <View style={styles.hourlyChart}>
              {hourlyData.map((d) => (
                <View key={d.hour} style={styles.hourCol}>
                  <Text style={styles.barValue}>{d.missions}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${(d.missions / maxMissions) * 100}%`,
                          backgroundColor: COLORS.primary,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.hourLabel}>{d.hour}h</Text>
                </View>
              ))}
            </View>
            <Text style={styles.chartNote}>Peak activity: 10am – 24 missions</Text>
          </Card>
        </View>

        {/* Zones à risque */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Intervention Zones</Text>
          <Card>
            {zoneData.map((z, i) => (
              <View key={i} style={[styles.zoneRow, i > 0 && styles.zoneRowBorder]}>
                <View style={styles.zoneLeft}>
                  <View style={[styles.zoneRank, { backgroundColor: i < 2 ? COLORS.alert : i < 3 ? COLORS.warning : COLORS.success }]}>
                    <Text style={styles.zoneRankText}>{i + 1}</Text>
                  </View>
                  <View>
                    <Text style={styles.zoneName}>{z.zone}</Text>
                    <Text style={styles.zoneMissions}>{z.missions} missions</Text>
                  </View>
                </View>
                <View style={styles.zoneRight}>
                  <View style={styles.zoneBarTrack}>
                    <View style={[styles.zoneBarFill, { width: `${z.percent}%`, backgroundColor: i < 2 ? COLORS.alert : i < 3 ? COLORS.warning : COLORS.primary }]} />
                  </View>
                  <Text style={styles.zonePercent}>{z.percent}%</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>

        {/* Performance IA */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Performance</Text>
          <Card>
            {[
              { label: 'ETA prediction accuracy', value: '94.2%', icon: 'flash', color: COLORS.primary },
              { label: 'Avg. time reduction', value: '-31%', icon: 'trending-down', color: COLORS.success },
              { label: 'Preventive alerts issued', value: '47', icon: 'warning', color: COLORS.warning },
              { label: 'Suggested deviations', value: '23', icon: 'navigate', color: COLORS.info },
            ].map((item, i) => (
              <View key={i} style={[styles.perfRow, i > 0 && styles.perfRowBorder]}>
                <View style={[styles.perfIcon, { backgroundColor: `${item.color}15` }]}>
                  <Ionicons name={item.icon} size={16} color={item.color} />
                </View>
                <Text style={styles.perfLabel}>{item.label}</Text>
                <Text style={[styles.perfValue, { color: item.color }]}>{item.value}</Text>
              </View>
            ))}
          </Card>
        </View>

        {/* Export actions */}
        <View style={styles.exportActions}>
          <TouchableOpacity
            style={[styles.exportAction, { backgroundColor: COLORS.alert }]}
            onPress={() => Alert.alert('Export PDF', 'PDF report generated and sent by email')}
          >
            <Ionicons name="document-text" size={20} color={COLORS.white} />
            <Text style={styles.exportActionText}>Export PDF</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.exportAction, { backgroundColor: COLORS.success }]}
            onPress={() => Alert.alert('Export CSV', 'CSV data downloaded')}
          >
            <Ionicons name="grid" size={20} color={COLORS.white} />
            <Text style={styles.exportActionText}>Export CSV</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.md },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '800', color: COLORS.white },
  exportBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  periodRow: { flexDirection: 'row', gap: SIZES.sm },
  periodChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: SIZES.radius.full, backgroundColor: 'rgba(255,255,255,0.15)' },
  periodChipActive: { backgroundColor: COLORS.white },
  periodText: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },
  periodTextActive: { color: COLORS.primary, fontWeight: '700' },
  kpiRow: { flexDirection: 'row', marginBottom: SIZES.sm },
  section: { marginBottom: SIZES.md },
  sectionTitle: { ...TYPOGRAPHY.h4, marginBottom: SIZES.sm },
  hourlyChart: { flexDirection: 'row', height: 100, alignItems: 'flex-end', justifyContent: 'space-around', marginBottom: SIZES.sm },
  hourCol: { flex: 1, alignItems: 'center', gap: 3 },
  barValue: { fontSize: 10, color: COLORS.textSecondary, fontWeight: '600' },
  barTrack: { width: 20, height: 70, backgroundColor: COLORS.background, borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 4 },
  hourLabel: { fontSize: 10, color: COLORS.textLight },
  chartNote: { fontSize: 12, color: COLORS.textLight, textAlign: 'center', marginTop: SIZES.sm },
  zoneRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SIZES.sm, gap: SIZES.sm },
  zoneRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  zoneLeft: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, flex: 1 },
  zoneRank: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  zoneRankText: { fontSize: 11, fontWeight: '700', color: COLORS.white },
  zoneName: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  zoneMissions: { fontSize: 11, color: COLORS.textLight },
  zoneRight: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, width: 100 },
  zoneBarTrack: { flex: 1, height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  zoneBarFill: { height: '100%', borderRadius: 3 },
  zonePercent: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, width: 36, textAlign: 'right' },
  perfRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, paddingVertical: SIZES.sm },
  perfRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  perfIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  perfLabel: { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  perfValue: { fontSize: 15, fontWeight: '800' },
  exportActions: { flexDirection: 'row', gap: SIZES.sm },
  exportAction: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: SIZES.md, borderRadius: SIZES.radius.md },
  exportActionText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
});
