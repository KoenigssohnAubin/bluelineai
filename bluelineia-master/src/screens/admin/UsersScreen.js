import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import { SYSTEM_USERS } from '../../data/mockData';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

const ROLE_LABELS = { ambulancier: 'Paramedic', admin: 'Admin', control: 'Control' };
const ROLE_COLORS = { ambulancier: COLORS.primary, admin: COLORS.primaryDark, control: '#00838F' };
const ROLE_ICONS = { ambulancier: 'car-sport', admin: 'settings', control: 'radio' };

export default function UsersScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const [users, setUsers] = useState(SYSTEM_USERS);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('tous');
  const [selectedUser, setSelectedUser] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const filtered = users.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.badge.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'tous' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const toggleStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'actif' ? 'inactif' : 'actif' } : u
      )
    );
  };

  const renderUser = ({ item }) => {
    const roleColor = ROLE_COLORS[item.role] || COLORS.primary;
    const roleIcon = ROLE_ICONS[item.role] || 'person';
    const initials = item.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

    return (
      <TouchableOpacity
        onPress={() => { setSelectedUser(item); setModalVisible(true); }}
        activeOpacity={0.85}
        style={[styles.userCard, SHADOWS.small]}
      >
        <View style={[styles.avatar, { backgroundColor: `${roleColor}20` }]}>
          <Text style={[styles.avatarText, { color: roleColor }]}>{initials}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.name}</Text>
          <Text style={styles.userBadge}>{item.badge} • {item.email}</Text>
          <View style={styles.userMeta}>
            <View style={[styles.rolePill, { backgroundColor: `${roleColor}15` }]}>
              <Ionicons name={roleIcon} size={11} color={roleColor} />
              <Text style={[styles.roleText, { color: roleColor }]}>{ROLE_LABELS[item.role]}</Text>
            </View>
          </View>
        </View>
        <View style={styles.userRight}>
          <Badge type={item.status} />
          <Ionicons name="chevron-forward" size={16} color={COLORS.textLight} style={{ marginTop: 8 }} />
        </View>
      </TouchableOpacity>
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
          <Text style={styles.headerTitle}>User Management</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => Alert.alert('Add', 'Add user form')}>
            <Ionicons name="person-add" size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
        <View style={styles.countRow}>
          {[
            { label: 'Total', value: users.length, color: COLORS.white },
            { label: 'Active', value: users.filter((u) => u.status === 'actif').length, color: '#A5D6A7' },
            { label: 'Paramedics', value: users.filter((u) => u.role === 'ambulancier').length, color: '#90CAF9' },
          ].map((s, i) => (
            <View key={i} style={styles.countItem}>
              <Text style={[styles.countValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.countLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Search & Filter */}
      <View style={styles.searchArea}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={COLORS.textLight} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search..."
            placeholderTextColor={COLORS.textLight}
            style={styles.searchInput}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color={COLORS.textLight} />
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.filterRow}>
          {[
            { id: 'tous', label: 'All' },
            { id: 'ambulancier', label: 'Paramedics' },
            { id: 'admin', label: 'Admins' },
            { id: 'control', label: 'Control' },
          ].map((f) => (
            <TouchableOpacity
              key={f.id}
              onPress={() => setFilterRole(f.id)}
              style={[styles.filterChip, filterRole === f.id && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filterRole === f.id && styles.filterTextActive]}>{f.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderUser}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 80 }]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyText}>No users found</Text>
          </View>
        }
      />

      {/* User Detail Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModalVisible(false)}>
        {selectedUser && (
          <View style={{ flex: 1, backgroundColor: COLORS.background }}>
            <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.white} />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>User Details</Text>
              <View style={{ width: 24 }} />
            </LinearGradient>

            <ScrollView contentContainerStyle={{ padding: SIZES.md }}>
              <View style={styles.modalAvatarRow}>
                <View style={[styles.modalAvatar, { backgroundColor: `${ROLE_COLORS[selectedUser.role]}20` }]}>
                  <Text style={[styles.modalAvatarText, { color: ROLE_COLORS[selectedUser.role] }]}>
                    {selectedUser.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                  </Text>
                </View>
                <View>
                  <Text style={styles.modalName}>{selectedUser.name}</Text>
                  <Text style={styles.modalBadge}>{selectedUser.badge}</Text>
                  <Badge type={selectedUser.status} size="md" />
                </View>
              </View>

              <Card style={styles.modalCard}>
                {[
                  { label: 'Role', value: ROLE_LABELS[selectedUser.role], icon: 'shield-checkmark' },
                  { label: 'Email', value: selectedUser.email, icon: 'mail' },
                  { label: 'Phone', value: selectedUser.phone, icon: 'call' },
                  { label: 'Last Login', value: selectedUser.lastLogin, icon: 'time' },
                ].map((row, i) => (
                  <View key={i} style={[styles.modalRow, i > 0 && styles.modalRowBorder]}>
                    <Ionicons name={`${row.icon}-outline`} size={16} color={COLORS.textLight} style={{ width: 20 }} />
                    <Text style={styles.modalLabel}>{row.label}</Text>
                    <Text style={styles.modalValue}>{row.value}</Text>
                  </View>
                ))}
              </Card>

              <View style={styles.modalActions}>
                <Button
                  title={selectedUser.status === 'actif' ? 'Deactivate' : 'Activate'}
                  onPress={() => { toggleStatus(selectedUser.id); setModalVisible(false); }}
                  variant={selectedUser.status === 'actif' ? 'danger' : 'success'}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Edit"
                  onPress={() => Alert.alert('Edit', 'Edit form')}
                  variant="secondary"
                  style={{ flex: 1, marginLeft: SIZES.sm }}
                />
              </View>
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
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  countRow: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: SIZES.radius.md, padding: SIZES.sm },
  countItem: { alignItems: 'center' },
  countValue: { fontSize: 22, fontWeight: '800' },
  countLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 1 },
  searchArea: { backgroundColor: COLORS.white, padding: SIZES.md, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, borderRadius: SIZES.radius.md, paddingHorizontal: SIZES.sm, height: 42, gap: 8, marginBottom: SIZES.sm },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.textPrimary },
  filterRow: { flexDirection: 'row', gap: SIZES.sm },
  filterChip: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: SIZES.radius.full, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  filterTextActive: { color: COLORS.white, fontWeight: '700' },
  list: { padding: SIZES.md },
  userCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: SIZES.radius.md, padding: SIZES.md, marginBottom: SIZES.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: SIZES.sm },
  avatarText: { fontSize: 16, fontWeight: '800' },
  userInfo: { flex: 1 },
  userName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  userBadge: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  userMeta: { flexDirection: 'row', marginTop: 4 },
  rolePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: SIZES.radius.full },
  roleText: { fontSize: 11, fontWeight: '600' },
  userRight: { alignItems: 'flex-end' },
  empty: { alignItems: 'center', paddingTop: 60, gap: SIZES.sm },
  emptyText: { ...TYPOGRAPHY.body, color: COLORS.textLight },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SIZES.md, paddingTop: SIZES.xl },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  modalAvatarRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.md, marginBottom: SIZES.md },
  modalAvatar: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  modalAvatarText: { fontSize: 24, fontWeight: '800' },
  modalName: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  modalBadge: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  modalCard: { marginBottom: SIZES.md },
  modalRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: SIZES.sm, gap: SIZES.sm },
  modalRowBorder: { borderTopWidth: 1, borderTopColor: COLORS.border },
  modalLabel: { fontSize: 13, color: COLORS.textLight, width: 100 },
  modalValue: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, flex: 1 },
  modalActions: { flexDirection: 'row', gap: SIZES.sm },
});
