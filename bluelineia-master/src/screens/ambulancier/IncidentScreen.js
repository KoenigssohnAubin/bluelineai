import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import { useAlertStore } from '../../store';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

const INCIDENT_TYPES = [
  { id: 'accident', label: 'Road Accident', icon: 'car', color: COLORS.alert },
  { id: 'route_bloquee', label: 'Road Blocked', icon: 'close-circle', color: COLORS.warning },
  { id: 'embouteillage', label: 'Traffic Jam', icon: 'car', color: COLORS.info },
  { id: 'travaux', label: 'Roadworks', icon: 'construct', color: '#FF8F00' },
  { id: 'meteo', label: 'Weather Conditions', icon: 'cloud', color: '#546E7A' },
  { id: 'autre', label: 'Other Incident', icon: 'alert-circle', color: COLORS.textSecondary },
];

const SEVERITY_LEVELS = [
  { id: 'critique', label: 'Critical', color: COLORS.alert },
  { id: 'haute', label: 'High', color: COLORS.warning },
  { id: 'basse', label: 'Low', color: COLORS.success },
];

export default function IncidentScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { addAlert } = useAlertStore();
  const [selectedType, setSelectedType] = useState(null);
  const [selectedSeverity, setSelectedSeverity] = useState(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!selectedType) {
      Alert.alert('Type required', 'Please select the incident type.');
      return;
    }
    if (!selectedSeverity) {
      Alert.alert('Severity required', 'Please select the severity level.');
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const type = INCIDENT_TYPES.find((t) => t.id === selectedType);
      const newAlert = {
        id: `al_${Date.now()}`,
        type: selectedType,
        severity: selectedSeverity,
        message: description || `${type.label} reported by paramedic`,
        location: location || 'Automatic GPS location',
        time: new Date().toLocaleTimeString('en-GB'),
        active: true,
      };
      addAlert(newAlert);
      setSubmitting(false);
      Alert.alert(
        'Incident Reported',
        'The alert has been sent to the control centre and all nearby crews.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }, 1000);
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      <StatusBar barStyle="light-content" />

      <LinearGradient
        colors={[COLORS.alert, '#C62828']}
        style={[styles.header, { paddingTop: insets.top + SIZES.sm }]}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Report an Incident</Text>
            <Text style={styles.headerSub}>Alert transmitted in real time</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={{ padding: SIZES.md, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Type d'incident */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Incident Type *</Text>
          <View style={styles.typesGrid}>
            {INCIDENT_TYPES.map((type) => {
              const isSelected = selectedType === type.id;
              return (
                <TouchableOpacity
                  key={type.id}
                  onPress={() => setSelectedType(type.id)}
                  style={[
                    styles.typeCard,
                    isSelected && { borderColor: type.color, backgroundColor: `${type.color}10` },
                    SHADOWS.small,
                  ]}
                  activeOpacity={0.8}
                >
                  <Ionicons name={type.icon} size={24} color={isSelected ? type.color : COLORS.textLight} />
                  <Text style={[styles.typeLabel, isSelected && { color: type.color, fontWeight: '700' }]}>
                    {type.label}
                  </Text>
                  {isSelected && (
                    <View style={[styles.checkCircle, { backgroundColor: type.color }]}>
                      <Ionicons name="checkmark" size={10} color={COLORS.white} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Sévérité */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Severity Level *</Text>
          <View style={styles.severityRow}>
            {SEVERITY_LEVELS.map((level) => {
              const isSelected = selectedSeverity === level.id;
              return (
                <TouchableOpacity
                  key={level.id}
                  onPress={() => setSelectedSeverity(level.id)}
                  style={[
                    styles.severityCard,
                    { borderColor: isSelected ? level.color : COLORS.border },
                    isSelected && { backgroundColor: `${level.color}15` },
                    SHADOWS.small,
                  ]}
                  activeOpacity={0.8}
                >
                  <View style={[styles.severityDot, { backgroundColor: level.color }]} />
                  <Text style={[styles.severityLabel, isSelected && { color: level.color, fontWeight: '700' }]}>
                    {level.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Localisation */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location</Text>
          <Card>
            <View style={styles.locationRow}>
              <Ionicons name="location" size={20} color={COLORS.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.locationAuto}>GPS: 51.5074° N, 0.1278° W</Text>
                <Text style={styles.locationAutoSub}>Position detected automatically</Text>
              </View>
              <View style={[styles.gpsDot, { backgroundColor: COLORS.success }]} />
            </View>
            <View style={styles.locationDivider} />
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="Or enter the address manually..."
              placeholderTextColor={COLORS.textLight}
              style={styles.locationInput}
              multiline
            />
          </Card>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Card padding={false}>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Describe the incident in detail: number of vehicles involved, blocked lanes, casualties, etc."
              placeholderTextColor={COLORS.textLight}
              style={styles.descInput}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </Card>
        </View>

        {/* Info box */}
        <Card variant="info" style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="radio" size={18} color={COLORS.info} />
            <Text style={styles.infoText}>
              The report will be sent in real time to the Control Centre and all paramedics within a 5 km radius.
            </Text>
          </View>
        </Card>
      </ScrollView>

      <View style={[styles.bottomActions, { paddingBottom: insets.bottom + SIZES.sm }]}>
        <Button
          title="Send Alert"
          onPress={handleSubmit}
          variant="danger"
          size="lg"
          loading={submitting}
          icon={<Ionicons name="warning" size={18} color={COLORS.white} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: SIZES.md, paddingBottom: SIZES.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  section: { marginBottom: SIZES.md },
  sectionTitle: { ...TYPOGRAPHY.h4, marginBottom: SIZES.sm },
  typesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SIZES.sm },
  typeCard: {
    width: '30%',
    flex: 1,
    minWidth: 100,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
    padding: SIZES.sm,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    position: 'relative',
  },
  typeLabel: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
  checkCircle: { position: 'absolute', top: 6, right: 6, width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  severityRow: { flexDirection: 'row', gap: SIZES.sm },
  severityCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.md,
    padding: SIZES.md,
    alignItems: 'center',
    borderWidth: 2,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  severityDot: { width: 10, height: 10, borderRadius: 5 },
  severityLabel: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: SIZES.sm },
  locationAuto: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  locationAutoSub: { fontSize: 11, color: COLORS.textLight, marginTop: 1 },
  gpsDot: { width: 8, height: 8, borderRadius: 4 },
  locationDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: SIZES.sm },
  locationInput: { fontSize: 14, color: COLORS.textPrimary, minHeight: 40 },
  descInput: {
    padding: SIZES.md,
    fontSize: 14,
    color: COLORS.textPrimary,
    minHeight: 100,
    lineHeight: 22,
  },
  infoCard: { marginBottom: SIZES.md },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SIZES.sm },
  infoText: { fontSize: 13, color: COLORS.info, flex: 1, lineHeight: 20 },
  bottomActions: { backgroundColor: COLORS.white, padding: SIZES.md, borderTopWidth: 1, borderTopColor: COLORS.border, ...SHADOWS.large },
});
