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
import { useAmbulanceStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

const STATUS_FILTERS = ['Tous', 'en_mission', 'disponible', 'maintenance'];

export default function AmbulancesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { ambulances, updateStatus } = useAmbulanceStore();
  const [filter, setFilter] = useState('Tous');

  const filtered = filter === 'Tous' ? ambulances : ambulances.filter((a) => a.status === filter);

  const stats = {
    total: ambulances.length,
    mission: ambulances.filter((a) => a.status === 'en_mission').length,
    available: ambulances.filter((a) => a.status === 'disponible').length,
    maintenance: ambulances.filter((a) => a.status === 'maintenance').length,
  };

  const renderAmb = ({ item }) => (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.ambIcon, { backgroundColor: item.status === 'en_mission' ? '#E3F2FD' : item.status === 'disponible' ? '#E8F5E9' : '#EEEEEE' }]}>
          <Ionicons
            name="car-sport"
            size={22}
            color={item.status === 'en_mission' ? COLORS.primary : item.status === 'disponible' ? COLORS.success : '#757575'}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.ambCode}>{item.code}</Text>
          <Text style={styles.ambModel}>{item.model} • {item.year}</Text>
        </View>
        <Badge type={item.status} />
      </View>

      <View style={styles.cardDivider} />

      <View style={styles.cardInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="person-outline" size={14} color={COLORS.textLight} />
          <Text style={styles.infoLabel}>Driver</Text>
          <Text style={styles.infoValue}>{item.driver}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={14} color={COLORS.textLight} />
          <Text style={styles.infoLabel}>Location</Text>
          <Text style={styles.infoValue}>{item.lat.toFixed(4)}° N, {item.lng.toFixed(4)}° E</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="time-outline" size={14} color={COLORS.textLight} />
          <Text style={styles.infoLabel}>Updated</Text>
          <Text style={styles.infoValue}>{item.lastUpdate}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => Alert.alert('Location', `Showing on map: ${item.code}`)}
        >
          <Ionicons name="map-outline" size={16} color={COLORS.primary} />
          <Text style={styles.actionText}>Locate</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() =>
            Alert.alert('Change Status', 'New status?', [
              { text: 'Available', onPress: () => updateStatus(item.id, 'disponible') },
              { text: 'Maintenance', onPress: () => updateStatus(item.id, 'maintenance') },
              { text: 'Cancel', style: 'cancel' },
            ])
          }
        >
          <Ionicons name="settings-outline" size={16} color={COLORS.warning} />
          <Text style={[styles.actionText, { color: COLORS.warning }]}>Statut</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => Alert.alert('Contact', `Radio call to ${item.driver}`)}
        >
          <Ionicons name="radio-outline" size={16} color={COLORS.success} />
          <Text style={[styles.actionText, { color: COLORS.success }]}>Radio</Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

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
          <Text style={styles.headerTitle}>Ambulance Fleet</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => Alert.alert('Add', 'Add ambulance form')}>
            <Ionicons name="add" size={22} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          {[
            { label: 'Total', value: stats.total, color: COLORS.white },
            { label: 'On Mission', value: stats.mission, color: '#90CAF9' },
            { label: 'Available', value: stats.available, color: '#A5D6A7' },
            { label: 'Maint.', value: stats.maintenance, color: '#FFCC80' },
          ].map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Filter */}
      <View style={styles.filterBar}>
        {STATUS_FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'Tous' ? 'All' : f === 'en_mission' ? 'On Mission' : f === 'disponible' ? 'Available' : 'Maintenance'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderAmb}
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
  ambIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  ambCode: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  ambModel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  cardDivider: { height: 1, backgroundColor: COLORS.border, marginBottom: SIZES.sm },
  cardInfo: { gap: 8, marginBottom: SIZES.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  infoLabel: { fontSize: 12, color: COLORS.textLight, width: 75 },
  infoValue: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, flex: 1 },
  cardActions: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: SIZES.sm },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: SIZES.xs },
  actionText: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
});
