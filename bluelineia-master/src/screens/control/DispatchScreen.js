import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  StatusBar,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import MissionCard from '../../components/ambulancier/MissionCard';
import { useMissionStore, useAmbulanceStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function DispatchScreen() {
  const insets = useSafeAreaInsets();
  const { missions, acceptMission, addMission } = useMissionStore();
  const { ambulances } = useAmbulanceStore();
  const [selectedMission, setSelectedMission] = useState(null);
  const [assignModal, setAssignModal] = useState(false);
  const [tab, setTab] = useState('pending');

  const pendingMissions = missions.filter((m) => m.status === 'en_attente');
  const activeMissions = missions.filter((m) => m.status === 'en_cours');
  const displayMissions = tab === 'pending' ? pendingMissions : activeMissions;

  const availableAmbulances = ambulances.filter((a) => a.status === 'disponible');

  const handleAssign = (mission, ambulance) => {
    acceptMission(mission.id, ambulance.code, ambulance.driver);
    setAssignModal(false);
    setSelectedMission(null);
    Alert.alert('Mission Assigned', `Mission ${mission.code} assigned to ${ambulance.code} (${ambulance.driver})`);
  };

  const renderMission = ({ item }) => (
    <TouchableOpacity
      onPress={() => {
        setSelectedMission(item);
        if (item.status === 'en_attente') setAssignModal(true);
      }}
      activeOpacity={0.85}
    >
      <MissionCard mission={item} />
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[COLORS.primaryDark, COLORS.primary]}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>Dispatch & Assignments</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => Alert.alert('New Mission', 'Create a new mission manually')}
          >
            <Ionicons name="add" size={22} color={COLORS.white} />
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          {[
            { label: 'Pending', value: pendingMissions.length, color: COLORS.white },
            { label: 'Active', value: activeMissions.length, color: '#90CAF9' },
            { label: 'Available', value: availableAmbulances.length, color: '#A5D6A7' },
          ].map((s, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={[styles.statValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {[
          { id: 'pending', label: `Pending (${pendingMissions.length})` },
          { id: 'active', label: `Active (${activeMissions.length})` },
        ].map((t) => (
          <TouchableOpacity
            key={t.id}
            onPress={() => setTab(t.id)}
            style={[styles.tab, tab === t.id && styles.tabActive]}
          >
            <Text style={[styles.tabText, tab === t.id && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Priority alert */}
      {tab === 'pending' && pendingMissions.some((m) => m.priority === 'critique') && (
        <View style={styles.priorityAlert}>
          <Ionicons name="warning" size={16} color={COLORS.alert} />
          <Text style={styles.priorityAlertText}>
            {pendingMissions.filter((m) => m.priority === 'critique').length} critical mission(s) require immediate dispatch
          </Text>
        </View>
      )}

      <FlatList
        data={displayMissions}
        keyExtractor={(item) => item.id}
        renderItem={renderMission}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name={tab === 'pending' ? 'checkmark-circle-outline' : 'car-outline'} size={48} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>
              {tab === 'pending' ? 'No pending missions' : 'No active missions'}
            </Text>
          </View>
        }
      />

      {/* Assign Modal */}
      <Modal
        visible={assignModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setAssignModal(false)}
      >
        {selectedMission && (
          <View style={{ flex: 1, backgroundColor: COLORS.background }}>
            <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setAssignModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.white} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Assign an Ambulance</Text>
              <View style={{ width: 24 }} />
            </LinearGradient>

            <ScrollView contentContainerStyle={{ padding: SIZES.md }}>
              {/* Mission summary */}
              <Card variant="info" style={{ marginBottom: SIZES.md }}>
                <Text style={styles.missionSummaryTitle}>{selectedMission.type}</Text>
                <Text style={styles.missionSummaryCode}>{selectedMission.code}</Text>
                <View style={styles.missionSummaryRow}>
                  <Ionicons name="location-outline" size={13} color={COLORS.textLight} />
                  <Text style={styles.missionSummaryAddr} numberOfLines={1}>{selectedMission.pickup.address}</Text>
                  <Badge type={selectedMission.priority} />
                </View>
              </Card>

              <Text style={styles.assignTitle}>Available Ambulances ({availableAmbulances.length})</Text>

              {availableAmbulances.length === 0 ? (
                <Card>
                  <Text style={[TYPOGRAPHY.body, { textAlign: 'center', color: COLORS.textLight }]}>
                    No ambulances available
                  </Text>
                </Card>
              ) : (
                availableAmbulances.map((amb) => (
                  <TouchableOpacity
                    key={amb.id}
                    onPress={() => handleAssign(selectedMission, amb)}
                    style={[styles.ambOption, SHADOWS.small]}
                    activeOpacity={0.85}
                  >
                    <View style={styles.ambOptionLeft}>
                      <View style={styles.ambOptionIcon}>
                        <Ionicons name="car-sport" size={20} color={COLORS.success} />
                      </View>
                      <View>
                        <Text style={styles.ambOptionCode}>{amb.code}</Text>
                        <Text style={styles.ambOptionDriver}>{amb.driver} • {amb.model}</Text>
                        <Text style={styles.ambOptionDist}>Estimated ETA: 8-12 min</Text>
                      </View>
                    </View>
                    <View style={styles.ambOptionRight}>
                      <Badge type="disponible" />
                      <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} style={{ marginTop: 4 }} />
                    </View>
                  </TouchableOpacity>
                ))
              )}

              <Button
                title="Cancel"
                onPress={() => setAssignModal(false)}
                variant="ghost"
                style={{ marginTop: SIZES.md }}
              />
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SIZES.md },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: SIZES.radius.md, padding: SIZES.sm },
  statItem: { alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
  tabBar: { flexDirection: 'row', backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: COLORS.primary },
  tabText: { fontSize: 14, color: COLORS.textSecondary, fontWeight: '500' },
  tabTextActive: { color: COLORS.primary, fontWeight: '700' },
  priorityAlert: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFEBEE', padding: SIZES.sm, paddingHorizontal: SIZES.md },
  priorityAlertText: { fontSize: 13, color: COLORS.alert, fontWeight: '500', flex: 1 },
  list: { padding: SIZES.md },
  empty: { alignItems: 'center', paddingTop: 60, gap: SIZES.sm },
  emptyTitle: { ...TYPOGRAPHY.body, color: COLORS.textLight },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.md, paddingTop: SIZES.xl },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  missionSummaryTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  missionSummaryCode: { fontSize: 12, color: COLORS.textLight, marginBottom: SIZES.sm },
  missionSummaryRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  missionSummaryAddr: { flex: 1, fontSize: 12, color: COLORS.textSecondary },
  assignTitle: { ...TYPOGRAPHY.h4, marginBottom: SIZES.sm },
  ambOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.white, borderRadius: SIZES.radius.md, padding: SIZES.md, marginBottom: SIZES.sm },
  ambOptionLeft: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, flex: 1 },
  ambOptionIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center' },
  ambOptionCode: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  ambOptionDriver: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  ambOptionDist: { fontSize: 11, color: COLORS.primary, marginTop: 1 },
  ambOptionRight: { alignItems: 'flex-end' },
});
