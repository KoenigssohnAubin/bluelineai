import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Badge from '../../components/common/Badge';
import { useAmbulanceStore, useMissionStore, useAlertStore } from '../../store';
import { useT } from '../../i18n';
import { COLORS, SIZES, SHADOWS } from '../../theme';

function buildLiveMapHTML(ambulances, activeMissions) {
  const ambJson = JSON.stringify(
    ambulances.map((a) => ({
      id: a.id,
      lat: a.lat,
      lng: a.lng,
      code: a.code,
      driver: a.driver,
      status: a.status,
    }))
  );
  const routesJson = JSON.stringify(
    activeMissions
      .filter((m) => m.aiRoute?.length > 0)
      .map((m) => ({ id: m.id, path: m.aiRoute.map((p) => [p.lat, p.lng]) }))
  );

  return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { width:100vw; height:100vh; overflow:hidden; }
    #map { width:100%; height:100%; }
    .amb { border-radius:50%; border:2px solid #fff; width:30px; height:30px; display:flex; align-items:center; justify-content:center; font-size:14px; box-shadow:0 2px 4px rgba(0,0,0,.3); }
    .amb.mission { background:#1565C0; }
    .amb.available { background:#2E7D32; }
    .amb.maintenance { background:#757575; }
    .leaflet-control-attribution { font-size:9px; }
  </style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl:false }).setView([51.5074, -0.1278], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors', maxZoom: 19
  }).addTo(map);

  var markers = {};

  function statusCls(s) {
    return s === 'en_mission' ? 'mission' : s === 'disponible' ? 'available' : 'maintenance';
  }

  var ambs = ${ambJson};
  ambs.forEach(function(a) {
    var ic = L.divIcon({ className:'', html:'<div class="amb '+statusCls(a.status)+'">🚑</div>', iconSize:[30,30], iconAnchor:[15,15] });
    markers[a.id] = L.marker([a.lat, a.lng], { icon:ic }).bindPopup('<b>'+a.code+'</b><br>'+a.driver).addTo(map);
  });

  var routes = ${routesJson};
  routes.forEach(function(r) {
    if (r.path && r.path.length > 0) {
      L.polyline(r.path, { color:'#1565C0', weight:4, opacity:0.8 }).addTo(map);
    }
  });

  function handleMove(data) {
    try {
      var d = JSON.parse(data);
      if (d.action === 'move' && markers[d.id]) {
        markers[d.id].setLatLng([d.lat, d.lng]);
      }
    } catch(e) {}
  }
  window.addEventListener('message', function(e) { handleMove(e.data); });
  document.addEventListener('message', function(e) { handleMove(e.data); });
</script>
</body>
</html>`;
}

export default function LiveMapScreen() {
  const insets = useSafeAreaInsets();
  const { ambulances } = useAmbulanceStore();
  const { missions } = useMissionStore();
  const { alerts } = useAlertStore();
  const [panelOpen, setPanelOpen] = useState(true);
  const [selectedAmb, setSelectedAmb] = useState(null);
  const t = useT();
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString('en-GB'));
  const webViewRef = useRef(null);
  const ambsRef = useRef(ambulances);

  const activeMissions = missions.filter((m) => m.status === 'en_cours');
  const pendingMissions = missions.filter((m) => m.status === 'en_attente');
  const activeAlerts = alerts.filter((a) => a.active);

  const mapHtml = useRef(buildLiveMapHTML(ambulances, activeMissions));

  useEffect(() => {
    ambsRef.current = ambulances;
  }, [ambulances]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-GB'));
      ambsRef.current.forEach((amb) => {
        if (amb.status === 'en_mission') {
          const newLat = amb.lat + (Math.random() - 0.5) * 0.001;
          const newLng = amb.lng + (Math.random() - 0.5) * 0.001;
          webViewRef.current?.injectJavaScript(
            `handleMove('{"action":"move","id":"${amb.id}","lat":${newLat},"lng":${newLng}}'); true;`
          );
        }
      });
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const STATUS_COLORS = {
    en_mission: COLORS.primary,
    disponible: COLORS.success,
    maintenance: '#757575',
  };

  return (
    <View style={{ flex: 1 }}>
      <StatusBar barStyle="dark-content" />

      <WebView
        ref={webViewRef}
        source={{ html: mapHtml.current }}
        style={styles.map}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['*']}
        mixedContentMode="always"
        startInLoadingState={false}
      />

      {/* Top Stats */}
      <View style={[styles.topBar, { top: insets.top + SIZES.sm }]}>
        <View style={styles.topCard}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{t.live}</Text>
          </View>
          <Text style={styles.topTime}>{currentTime}</Text>
        </View>

        <View style={styles.topStatsRow}>
          {[
            { icon: 'car-sport', value: ambulances.filter((a) => a.status === 'en_mission').length, label: t.onMission, color: COLORS.primary },
            { icon: 'checkmark-circle', value: ambulances.filter((a) => a.status === 'disponible').length, label: t.available, color: COLORS.success },
            { icon: 'warning', value: activeAlerts.length, label: t.alertsLabel, color: COLORS.alert },
          ].map((s, i) => (
            <View key={i} style={styles.topStat}>
              <View style={[styles.topStatIcon, { backgroundColor: `${s.color}20` }]}>
                <Ionicons name={s.icon} size={16} color={s.color} />
              </View>
              <Text style={[styles.topStatValue, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.topStatLabel}>{s.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Side Panel */}
      <View style={[styles.sidePanel, { bottom: insets.bottom + SIZES.sm }]}>
        <TouchableOpacity onPress={() => setPanelOpen(!panelOpen)} style={styles.panelToggle}>
          <Ionicons name={panelOpen ? 'chevron-down' : 'chevron-up'} size={18} color={COLORS.textSecondary} />
          <Text style={styles.panelToggleText}>{panelOpen ? t.collapsePanel : t.ambulances}</Text>
          <Badge type="en_mission" label={`${ambulances.length}`} />
        </TouchableOpacity>

        {panelOpen && (
          <ScrollView
            style={styles.panelScroll}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            <Text style={styles.panelSectionTitle}>{t.fleetRealTime}</Text>
            {ambulances.map((amb) => (
              <TouchableOpacity
                key={amb.id}
                onPress={() => setSelectedAmb(amb === selectedAmb ? null : amb)}
                style={[
                  styles.ambRow,
                  selectedAmb?.id === amb.id && styles.ambRowSelected,
                ]}
              >
                <View style={[styles.ambDot, { backgroundColor: STATUS_COLORS[amb.status] || COLORS.primary }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.ambCode}>{amb.code}</Text>
                  <Text style={styles.ambDriver}>{amb.driver}</Text>
                </View>
                <Badge type={amb.status} />
              </TouchableOpacity>
            ))}

            {activeAlerts.length > 0 && (
              <>
                <Text style={[styles.panelSectionTitle, { marginTop: SIZES.sm }]}>{t.activeAlertsLabel}</Text>
                {activeAlerts.slice(0, 3).map((alert) => (
                  <View key={alert.id} style={styles.alertRow}>
                    <View style={[styles.alertDot, { backgroundColor: alert.severity === 'haute' ? COLORS.alert : COLORS.warning }]} />
                    <Text style={styles.alertMsg} numberOfLines={1}>{alert.message}</Text>
                  </View>
                ))}
              </>
            )}

            {pendingMissions.length > 0 && (
              <>
                <Text style={[styles.panelSectionTitle, { marginTop: SIZES.sm }]}>{t.awaitingDispatch}</Text>
                {pendingMissions.map((m) => (
                  <View key={m.id} style={styles.pendingRow}>
                    <Ionicons name="time" size={14} color={COLORS.warning} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pendingType}>{m.type}</Text>
                      <Text style={styles.pendingAddr} numberOfLines={1}>{m.pickup.address}</Text>
                    </View>
                    <Badge type={m.priority} />
                  </View>
                ))}
              </>
            )}
          </ScrollView>
        )}
      </View>

      {/* Selected Ambulance Detail */}
      {selectedAmb && (
        <View style={[styles.ambDetail, { bottom: insets.bottom + (panelOpen ? 280 : 60) }]}>
          <TouchableOpacity onPress={() => setSelectedAmb(null)} style={styles.closeDetail}>
            <Ionicons name="close" size={16} color={COLORS.white} />
          </TouchableOpacity>
          <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.ambDetailGrad}>
            <Text style={styles.ambDetailCode}>{selectedAmb.code}</Text>
            <Text style={styles.ambDetailDriver}>{selectedAmb.driver}</Text>
            <View style={styles.ambDetailRow}>
              <Badge type={selectedAmb.status} size="md" />
              <Text style={styles.ambDetailUpdate}>{t.updated}: {selectedAmb.lastUpdate}</Text>
            </View>
          </LinearGradient>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { flex: 1 },
  topBar: {
    position: 'absolute',
    left: SIZES.md,
    right: SIZES.md,
  },
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
    padding: SIZES.sm,
    marginBottom: SIZES.sm,
    ...SHADOWS.medium,
  },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.alert },
  liveText: { fontSize: 11, fontWeight: '800', color: COLORS.alert, letterSpacing: 1 },
  topTime: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  topStatsRow: { flexDirection: 'row', gap: SIZES.sm },
  topStat: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
    padding: SIZES.sm,
    ...SHADOWS.small,
  },
  topStatIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  topStatValue: { fontSize: 16, fontWeight: '800' },
  topStatLabel: { fontSize: 10, color: COLORS.textLight },
  sidePanel: {
    position: 'absolute',
    left: SIZES.sm,
    right: SIZES.sm,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.lg,
    maxHeight: 300,
    ...SHADOWS.large,
  },
  panelToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SIZES.sm,
    padding: SIZES.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  panelToggleText: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  panelScroll: { padding: SIZES.sm, maxHeight: 240 },
  panelSectionTitle: { fontSize: 11, color: COLORS.textLight, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 },
  ambRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  ambRowSelected: { backgroundColor: '#E3F2FD', borderRadius: SIZES.radius.sm, paddingHorizontal: 4 },
  ambDot: { width: 10, height: 10, borderRadius: 5 },
  ambCode: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  ambDriver: { fontSize: 11, color: COLORS.textSecondary },
  alertRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5 },
  alertDot: { width: 8, height: 8, borderRadius: 4 },
  alertMsg: { fontSize: 12, color: COLORS.textSecondary, flex: 1 },
  pendingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 5 },
  pendingType: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  pendingAddr: { fontSize: 11, color: COLORS.textSecondary },
  ambDetail: {
    position: 'absolute',
    right: SIZES.md,
    borderRadius: SIZES.radius.md,
    overflow: 'hidden',
    ...SHADOWS.large,
    width: 180,
  },
  closeDetail: { position: 'absolute', top: 6, right: 6, zIndex: 1, width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  ambDetailGrad: { padding: SIZES.sm },
  ambDetailCode: { fontSize: 16, fontWeight: '800', color: COLORS.white },
  ambDetailDriver: { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2, marginBottom: SIZES.sm },
  ambDetailRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ambDetailUpdate: { fontSize: 10, color: 'rgba(255,255,255,0.7)' },
});
