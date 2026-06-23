import React from 'react';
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
import Button from '../../components/common/Button';
import { useAlertStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY } from '../../theme';

const ALERT_CONFIG = {
  accident: { icon: 'car', color: COLORS.alert },
  meteo: { icon: 'cloud', color: '#546E7A' },
  saturation: { icon: 'hospital', color: COLORS.alert },
  travaux: { icon: 'construct', color: COLORS.warning },
  route_bloquee: { icon: 'close-circle', color: COLORS.warning },
  embouteillage: { icon: 'car', color: COLORS.info },
};

export default function AlertesScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { alerts, dismissAlert } = useAlertStore();

  const active = alerts.filter((a) => a.active);
  const dismissed = alerts.filter((a) => !a.active);

  const renderAlert = ({ item }) => {
    const config = ALERT_CONFIG[item.type] || { icon: 'warning', color: COLORS.warning };
    return (
      <Card variant={item.severity === 'haute' ? 'alert' : 'warning'} style={styles.alertCard}>
        <View style={styles.alertRow}>
          <View style={[styles.alertIcon, { backgroundColor: `${config.color}20` }]}>
            <Ionicons name={config.icon} size={20} color={config.color} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.alertMsg}>{item.message}</Text>
            <Text style={styles.alertMeta}>{item.time} • {item.location}</Text>
          </View>
          <Badge type={item.severity} />
        </View>
        {item.active && (
          <TouchableOpacity style={styles.dismissBtn} onPress={() => dismissAlert(item.id)}>
            <Text style={styles.dismissText}>Dismiss</Text>
          </TouchableOpacity>
        )}
      </Card>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={[COLORS.alert, '#C62828']}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding: 4 }}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Alerts</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{active.length}</Text>
          </View>
        </View>
      </LinearGradient>

      <FlatList
        data={[...active, ...dismissed]}
        keyExtractor={(item) => item.id}
        renderItem={renderAlert}
        contentContainerStyle={{ padding: SIZES.md, paddingBottom: insets.bottom + 80 }}
        ListHeaderComponent={
          active.length > 0 ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Active Alerts ({active.length})</Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="checkmark-circle-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No active alerts</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '800', color: COLORS.white },
  countBadge: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  countText: { color: COLORS.white, fontWeight: '800', fontSize: 14 },
  section: { marginBottom: SIZES.sm },
  sectionTitle: { ...TYPOGRAPHY.h4 },
  alertCard: { marginBottom: SIZES.sm },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  alertIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  alertMsg: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 3 },
  alertMeta: { fontSize: 12, color: COLORS.textSecondary },
  dismissBtn: { alignSelf: 'flex-end', marginTop: SIZES.sm, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: 'rgba(0,0,0,0.06)', borderRadius: SIZES.radius.full },
  dismissText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  empty: { alignItems: 'center', paddingTop: 60, gap: SIZES.sm },
  emptyTitle: { ...TYPOGRAPHY.body, color: COLORS.textLight },
});
