import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import { useHospitalStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function HospitalsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { hospitals } = useHospitalStore();
  const [filter, setFilter] = useState('tous');

  const filtered = filter === 'tous' ? hospitals : hospitals.filter((h) => h.status === filter);

  const getCapacityColor = (available, total) => {
    const ratio = available / total;
    if (ratio <= 0.1) return COLORS.alert;
    if (ratio <= 0.3) return COLORS.warning;
    return COLORS.success;
  };

  const renderHospital = ({ item }) => {
    const urgCapacity = item.capacity.urgences;
    const urgColor = getCapacityColor(urgCapacity.available, urgCapacity.total);
    const urgPercent = Math.round((urgCapacity.available / urgCapacity.total) * 100);

    return (
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.hospitalIcon, { backgroundColor: item.status === 'saturation' ? '#FFEBEE' : '#E8F5E9' }]}>
            <Ionicons name="medical" size={22} color={item.status === 'saturation' ? COLORS.alert : COLORS.success} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.hospitalName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.hospitalAddr} numberOfLines={1}>{item.address}</Text>
          </View>
          <View style={[styles.scoreBadge, { backgroundColor: item.score > 70 ? '#E8F5E9' : item.score > 40 ? '#FFF3E0' : '#FFEBEE' }]}>
            <Text style={[styles.scoreText, { color: item.score > 70 ? COLORS.success : item.score > 40 ? COLORS.warning : COLORS.alert }]}>
              {item.score}
            </Text>
            <Text style={[styles.scoreLabel, { color: item.score > 70 ? COLORS.success : item.score > 40 ? COLORS.warning : COLORS.alert }]}>AI Score</Text>
          </View>
        </View>

        {/* Capacity bars */}
        <View style={styles.capacitySection}>
          <Text style={styles.capacityTitle}>Real-Time Capacity</Text>
          {Object.entries(item.capacity).map(([service, cap]) => {
            const color = getCapacityColor(cap.available, cap.total);
            const percent = Math.round((cap.available / cap.total) * 100);
            return (
              <View key={service} style={styles.capacityRow}>
                <Text style={styles.serviceName}>{service.charAt(0).toUpperCase() + service.slice(1)}</Text>
                <View style={styles.capacityBar}>
                  <View style={[styles.capacityFill, { width: `${percent}%`, backgroundColor: color }]} />
                </View>
                <Text style={[styles.capacityText, { color }]}>{cap.available}/{cap.total}</Text>
              </View>
            );
          })}
        </View>

        {/* Specialties */}
        <View style={styles.specialtiesRow}>
          {item.specialties.slice(0, 3).map((spec) => (
            <View key={spec} style={styles.specChip}>
              <Text style={styles.specText}>{spec}</Text>
            </View>
          ))}
          {item.specialties.length > 3 && (
            <View style={styles.specChip}>
              <Text style={styles.specText}>+{item.specialties.length - 3}</Text>
            </View>
          )}
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.footerLeft}>
            <View style={styles.footerItem}>
              <Ionicons name="navigate-outline" size={13} color={COLORS.textLight} />
              <Text style={styles.footerText}>{item.distance}</Text>
            </View>
            <View style={styles.footerItem}>
              <Ionicons name="time-outline" size={13} color={COLORS.textLight} />
              <Text style={styles.footerText}>{item.eta}</Text>
            </View>
          </View>
          <View style={styles.footerRight}>
            <Badge type={item.status} />
            <TouchableOpacity
              style={styles.callBtn}
              onPress={() => Alert.alert('Call', `Calling ${item.name}\n${item.phone}`)}
            >
              <Ionicons name="call" size={14} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>
      </Card>
    );
  };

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
          <Text style={styles.headerTitle}>Hospital Management</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => Alert.alert('Add', 'Add partner hospital')}>
            <Ionicons name="add" size={22} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          {[
            { label: 'Partners', value: hospitals.length, color: COLORS.white },
            { label: 'Available', value: hospitals.filter((h) => h.status === 'disponible').length, color: '#A5D6A7' },
            { label: 'Full', value: hospitals.filter((h) => h.status === 'saturation').length, color: '#EF9A9A' },
          ].map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <View style={styles.filterBar}>
        {[
          { id: 'tous', label: 'All' },
          { id: 'disponible', label: 'Available' },
          { id: 'saturation', label: 'Full' },
        ].map((f) => (
          <TouchableOpacity
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={[styles.filterChip, filter === f.id && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f.id && styles.filterTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderHospital}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.md },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: SIZES.radius.md, padding: SIZES.sm },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
  filterBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingHorizontal: SIZES.md, paddingVertical: SIZES.sm, gap: SIZES.sm },
  filterChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: SIZES.radius.full, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  filterTextActive: { color: COLORS.white, fontWeight: '700' },
  list: { padding: SIZES.md },
  card: { marginBottom: SIZES.md },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, marginBottom: SIZES.sm },
  hospitalIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  hospitalName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  hospitalAddr: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  scoreBadge: { alignItems: 'center', padding: SIZES.sm, borderRadius: SIZES.radius.sm, minWidth: 52 },
  scoreText: { fontSize: 18, fontWeight: '800' },
  scoreLabel: { fontSize: 9, fontWeight: '600', textTransform: 'uppercase' },
  capacitySection: { marginBottom: SIZES.sm },
  capacityTitle: { fontSize: 11, color: COLORS.textLight, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  capacityRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, marginBottom: 5 },
  serviceName: { fontSize: 12, color: COLORS.textSecondary, width: 90 },
  capacityBar: { flex: 1, height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  capacityFill: { height: '100%', borderRadius: 3 },
  capacityText: { fontSize: 11, fontWeight: '700', width: 36, textAlign: 'right' },
  specialtiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: SIZES.sm },
  specChip: { backgroundColor: '#E3F2FD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radius.full },
  specText: { fontSize: 11, color: COLORS.primary, fontWeight: '500' },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SIZES.sm },
  footerLeft: { flexDirection: 'row', gap: SIZES.md },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footerText: { fontSize: 12, color: COLORS.textSecondary },
  footerRight: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  callBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.success, alignItems: 'center', justifyContent: 'center' },
});
