import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  StatusBar,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMissionStore, useHospitalStore, useAlertStore } from '../../store';
import { COLORS, SIZES, SHADOWS } from '../../theme';

function buildMapHTML(hospitals, activeAlerts, activeMission) {
  const hospitalsJson = JSON.stringify(
    hospitals.map((h) => ({ lat: h.lat, lng: h.lng, name: h.name, status: h.status, eta: h.eta }))
  );
  const alertsJson = JSON.stringify(
    activeAlerts.slice(0, 2).map((_, i) => ({ lat: 51.507 + i * 0.01, lng: -0.128 + i * 0.015 }))
  );
  const missionJson = activeMission
    ? JSON.stringify({
        pickup: activeMission.pickup,
        destination: activeMission.destination,
        route: activeMission.aiRoute || [],
      })
    : 'null';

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
    .amb { background:#1565C0; border-radius:50%; border:3px solid #fff; width:36px; height:36px; display:flex; align-items:center; justify-content:center; font-size:18px; box-shadow:0 2px 6px rgba(0,0,0,.4); }
    .hosp { background:#2E7D32; border-radius:50%; border:2px solid #fff; width:28px; height:28px; display:flex; align-items:center; justify-content:center; font-size:13px; }
    .hosp.full { background:#C62828; }
    .pick { background:#F57C00; border-radius:50%; border:2px solid #fff; width:28px; height:28px; display:flex; align-items:center; justify-content:center; font-size:13px; }
    .dest { background:#C62828; border-radius:50%; border:2px solid #fff; width:32px; height:32px; display:flex; align-items:center; justify-content:center; font-size:16px; }
    .leaflet-control-attribution { font-size:9px; }
  </style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl:false }).setView([51.5074, -0.1278], 13);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors', maxZoom: 19
  }).addTo(map);

  function icon(cls) {
    return L.divIcon({ className:'', html:'<div class="'+cls+'">🚑</div>', iconSize:[36,36], iconAnchor:[18,18] });
  }

  // Ambulance
  L.marker([51.5074,-0.1278], { icon: L.divIcon({ className:'', html:'<div class="amb">🚑</div>', iconSize:[36,36], iconAnchor:[18,18] }) })
    .bindPopup('Your position').addTo(map);

  // Hospitals
  var hospitals = ${hospitalsJson};
  hospitals.forEach(function(h) {
    var cls = 'hosp' + (h.status==='saturation' ? ' full' : '');
    var ic = L.divIcon({ className:'', html:'<div class="'+cls+'">🏥</div>', iconSize:[28,28], iconAnchor:[14,14] });
    L.marker([h.lat,h.lng], { icon:ic }).bindPopup('<b>'+h.name+'</b><br>ETA: '+h.eta).addTo(map);
  });

  // Alert zones
  var alerts = ${alertsJson};
  alerts.forEach(function(a) {
    L.circle([a.lat,a.lng], { radius:300, color:'#E53935', fillColor:'#E53935', fillOpacity:0.12, weight:2 }).addTo(map);
  });

  // Mission
  var mission = ${missionJson};
  if (mission) {
    var pickIc = L.divIcon({ className:'', html:'<div class="pick">👤</div>', iconSize:[28,28], iconAnchor:[14,14] });
    L.marker([mission.pickup.lat, mission.pickup.lng], { icon:pickIc }).bindPopup('Pickup location').addTo(map);
    var destIc = L.divIcon({ className:'', html:'<div class="dest">🏥</div>', iconSize:[32,32], iconAnchor:[16,16] });
    L.marker([mission.destination.lat, mission.destination.lng], { icon:destIc }).bindPopup(mission.destination.hospital).addTo(map);
    if (mission.route && mission.route.length > 0) {
      L.polyline(mission.route.map(function(p){ return [p.lat,p.lng]; }), { color:'#1565C0', weight:5 }).addTo(map);
    }
  }

  // Recenter command from React Native
  document.addEventListener('message', function(e) {
    try { var d=JSON.parse(e.data); if(d.action==='recenter') map.setView([51.5074,-0.1278],13); } catch(e){}
  });
  window.addEventListener('message', function(e) {
    try { var d=JSON.parse(e.data); if(d.action==='recenter') map.setView([51.5074,-0.1278],13); } catch(e){}
  });
</script>
</body>
</html>`;
}

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { activeMission } = useMissionStore();
  const { hospitals } = useHospitalStore();
  const { alerts } = useAlertStore();
  const webViewRef = useRef(null);
  const [mapType, setMapType] = useState('standard');
  const [showHospitals, setShowHospitals] = useState(true);
  const [eta, setEta] = useState(activeMission?.eta || '-- min');
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (!activeMission) return;
    const interval = setInterval(() => {
      setEta((prev) => {
        const n = parseInt(prev);
        if (isNaN(n) || n <= 1) return prev;
        return `${n - 1} min`;
      });
    }, 30000);
    return () => clearInterval(interval);
  }, [activeMission]);

  const centerOnUser = () => {
    webViewRef.current?.injectJavaScript(`map.setView([51.5074,-0.1278],13); true;`);
  };

  const activeAlerts = alerts.filter((a) => a.active);
  const visibleHospitals = showHospitals ? hospitals : [];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <WebView
        ref={webViewRef}
        source={{ html: buildMapHTML(visibleHospitals, activeAlerts, activeMission) }}
        style={styles.map}
        javaScriptEnabled
        domStorageEnabled
        originWhitelist={['*']}
        mixedContentMode="always"
        startInLoadingState={false}
      />

      {/* Top Bar */}
      <View style={[styles.topBar, { top: insets.top + SIZES.sm }]}>
        <TouchableOpacity style={styles.mapBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <View style={[styles.etaChip, SHADOWS.medium]}>
          <Ionicons name="navigate" size={14} color={COLORS.primary} />
          <Text style={styles.etaChipText}>ETA : {eta}</Text>
        </View>

        <TouchableOpacity
          style={styles.mapBtn}
          onPress={() => setMapType((t) => (t === 'standard' ? 'satellite' : 'standard'))}
        >
          <Ionicons name={mapType === 'standard' ? 'layers' : 'map'} size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Side Controls */}
      <View style={[styles.sideControls, { top: insets.top + 80 }]}>
        <TouchableOpacity style={styles.sideBtn} onPress={centerOnUser}>
          <Ionicons name="locate" size={20} color={COLORS.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sideBtn, showHospitals && styles.sideBtnActive]}
          onPress={() => setShowHospitals(!showHospitals)}
        >
          <Ionicons name="hospital" size={20} color={showHospitals ? COLORS.white : COLORS.success} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.sideBtn}>
          <Ionicons name="warning" size={20} color={COLORS.warning} />
        </TouchableOpacity>
      </View>

      {/* Bottom Panel */}
      {activeMission ? (
        <View style={[styles.bottomPanel, { paddingBottom: insets.bottom + SIZES.sm }]}>
          {activeMission.alerts?.length > 0 && (
            <View style={styles.alertBanner}>
              <Ionicons name="warning" size={14} color={COLORS.warning} />
              <Text style={styles.alertBannerText} numberOfLines={1}>
                {activeMission.alerts[0]}
              </Text>
            </View>
          )}

          <View style={styles.navCard}>
            <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.navCardLeft}>
              <Ionicons name="navigate" size={28} color={COLORS.white} />
              <Text style={styles.navCardDir}>Straight on</Text>
              <Text style={styles.navCardDist}>500 m</Text>
            </LinearGradient>

            <View style={styles.navCardRight}>
              <Text style={styles.navDestLabel}>Destination</Text>
              <Text style={styles.navDestName} numberOfLines={1}>
                {activeMission.destination.hospital}
              </Text>
              <Text style={styles.navDestAddr} numberOfLines={1}>
                {activeMission.destination.address}
              </Text>
              <View style={styles.navStats}>
                <View style={styles.navStat}>
                  <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.navStatValue}>{eta}</Text>
                </View>
                <View style={styles.navStat}>
                  <Ionicons name="map-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.navStatValue}>{activeMission.distance}</Text>
                </View>
                <View style={styles.navStat}>
                  <Ionicons name="speedometer-outline" size={14} color={COLORS.primary} />
                  <Text style={styles.navStatValue}>30 mph</Text>
                </View>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.arriveBtn}
            onPress={() =>
              Alert.alert('Confirm Arrival', 'Confirm arrival at destination?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Confirm', style: 'destructive', onPress: () => navigation.goBack() },
              ])
            }
          >
            <LinearGradient colors={[COLORS.success, '#2E7D32']} style={styles.arriveBtnGrad}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
              <Text style={styles.arriveBtnText}>Confirm Arrival</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.noMissionPanel, { paddingBottom: insets.bottom + SIZES.sm }]}>
          <Text style={styles.noMissionPanelText}>No active mission — Free navigation</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  topBar: {
    position: 'absolute',
    left: SIZES.md,
    right: SIZES.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mapBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.medium,
  },
  etaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.white,
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: SIZES.radius.full,
  },
  etaChipText: { fontSize: 14, fontWeight: '700', color: COLORS.primary },
  sideControls: { position: 'absolute', right: SIZES.md, gap: SIZES.sm },
  sideBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.medium,
  },
  sideBtnActive: { backgroundColor: COLORS.success },
  bottomPanel: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.radius.lg,
    borderTopRightRadius: SIZES.radius.lg,
    padding: SIZES.md,
    ...SHADOWS.large,
  },
  alertBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#FFF8E1',
    borderRadius: SIZES.radius.sm,
    padding: SIZES.sm, marginBottom: SIZES.sm,
  },
  alertBannerText: { fontSize: 12, color: COLORS.warning, fontWeight: '500', flex: 1 },
  navCard: {
    flexDirection: 'row', borderRadius: SIZES.radius.md,
    overflow: 'hidden', backgroundColor: COLORS.background,
    marginBottom: SIZES.sm, ...SHADOWS.small,
  },
  navCardLeft: { width: 80, alignItems: 'center', justifyContent: 'center', padding: SIZES.sm },
  navCardDir: { color: COLORS.white, fontSize: 11, fontWeight: '600', marginTop: 4, textAlign: 'center' },
  navCardDist: { color: 'rgba(255,255,255,0.8)', fontSize: 10, textAlign: 'center' },
  navCardRight: { flex: 1, padding: SIZES.sm },
  navDestLabel: { fontSize: 10, color: COLORS.textLight, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  navDestName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginTop: 2 },
  navDestAddr: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  navStats: { flexDirection: 'row', gap: SIZES.sm, marginTop: SIZES.sm },
  navStat: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  navStatValue: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  arriveBtn: { borderRadius: SIZES.radius.md, overflow: 'hidden' },
  arriveBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
  arriveBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  noMissionPanel: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.radius.lg,
    borderTopRightRadius: SIZES.radius.lg,
    padding: SIZES.lg, alignItems: 'center',
    ...SHADOWS.large,
  },
  noMissionPanelText: { color: COLORS.textSecondary, fontSize: 14 },
});
