import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { useMissionStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

const FILTERS = ['All', 'Completed', 'Critical', 'High', 'Normal'];
const FILTER_TO_PRIORITY = { Critical: 'critique', High: 'haute', Normal: 'normale' };

export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { missions } = useMissionStore();
  const [filter, setFilter] = useState('All');

  const pastMissions = missions.filter((m) => m.status === 'terminee');

  const filtered = pastMissions.filter((m) => {
    if (filter === 'All') return true;
    if (filter === 'Completed') return m.status === 'terminee';
    return m.priority === FILTER_TO_PRIORITY[filter];
  });

  const totalTime = pastMissions.reduce((acc, m) => {
    const t = parseInt(m.duration);
    return isNaN(t) ? acc : acc + t;
  }, 0);

  const avgTime = pastMissions.length > 0 ? (totalTime / pastMissions.length).toFixed(1) : 0;

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('MissionActive', { mission: item })}
      activeOpacity={0.85}
      style={[styles.missionCard, SHADOWS.small]}
    >
      <View style={styles.cardLeft}>
        <View style={styles.statusIcon}>
          <Ionicons name="checkmark-circle" size={22} color={COLORS.success} />
        </View>
        <View style={styles.cardLine} />
      </View>
      <View style={styles.cardRight}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardType} numberOfLines={1}>{item.type}</Text>
          <Badge type={item.priority} />
        </View>
        <Text style={styles.cardCode}>{item.code}</Text>
        <View style={styles.cardInfo}>
          <Ionicons name="location-outline" size={12} color={COLORS.textLight} />
          <Text style={styles.cardInfoText} numberOfLines={1}>{item.pickup.address}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Ionicons name="hospital-outline" size={12} color={COLORS.textLight} />
          <Text style={styles.cardInfoText}>{item.destination.hospital}</Text>
        </View>
        <View style={styles.cardFooter}>
          {item.dispatchTime && (
            <View style={styles.footerChip}>
              <Ionicons name="time-outline" size={11} color={COLORS.textLight} />
              <Text style={styles.footerChipText}>Dispatched: {item.dispatchTime}</Text>
            </View>
          )}
          {item.duration && (
            <View style={[styles.footerChip, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="stopwatch-outline" size={11} color={COLORS.success} />
              <Text style={[styles.footerChipText, { color: COLORS.success }]}>{item.duration}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <Text style={styles.headerTitle}>Mission History</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{pastMissions.length}</Text>
            <Text style={styles.statLabel}>Missions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{avgTime} min</Text>
            <Text style={styles.statLabel}>Avg. Time</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>97%</Text>
            <Text style={styles.statLabel}>Success</Text>
          </View>
        </View>
      </LinearGradient>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          data={FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setFilter(item)}
              style={[styles.filterChip, filter === item && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
            </TouchableOpacity>
          )}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No missions</Text>
            <Text style={styles.emptySubtitle}>Your history will appear here</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.lg },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white, marginBottom: SIZES.md },
  statsRow: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: SIZES.radius.md, padding: SIZES.sm, justifyContent: 'space-around' },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  filtersContainer: { backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  filtersList: { paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm, gap: SIZES.sm },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: SIZES.radius.full, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  filterTextActive: { color: COLORS.white, fontWeight: '700' },
  list: { padding: SIZES.md },
  missionCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
    marginBottom: SIZES.sm,
    overflow: 'hidden',
    padding: SIZES.md,
  },
  cardLeft: { width: 28, alignItems: 'center', marginRight: SIZES.sm },
  statusIcon: {},
  cardLine: { flex: 1, width: 2, backgroundColor: COLORS.border, marginVertical: 4 },
  cardRight: { flex: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  cardType: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, flex: 1, marginRight: SIZES.sm },
  cardCode: { fontSize: 12, color: COLORS.textLight, marginBottom: 6 },
  cardInfo: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 },
  cardInfoText: { fontSize: 12, color: COLORS.textSecondary, flex: 1 },
  cardFooter: { flexDirection: 'row', gap: SIZES.sm, marginTop: SIZES.sm, flexWrap: 'wrap' },
  footerChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.background, paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radius.full },
  footerChipText: { fontSize: 11, color: COLORS.textLight, fontWeight: '500' },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: SIZES.sm },
  emptyTitle: { ...TYPOGRAPHY.h4, color: COLORS.textSecondary },
  emptySubtitle: { ...TYPOGRAPHY.body },
});
