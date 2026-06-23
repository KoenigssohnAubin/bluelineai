import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuthStore } from '../../store';
import { useT } from '../../i18n';
import { COLORS, SIZES, TYPOGRAPHY, SHADOWS } from '../../theme';

export default function LoginScreen() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading, error, clearError } = useAuthStore();
  const t = useT();
  const insets = useSafeAreaInsets();

  const ROLES = [
    {
      id: 'ambulancier',
      label: t.paramedic,
      icon: 'car-sport',
      description: t.gpsNavMissions,
      gradient: [COLORS.primary, COLORS.primaryDark],
      demo: { user: 'ambulancier', pass: 'demo123' },
    },
    {
      id: 'admin',
      label: t.administrator,
      icon: 'settings',
      description: t.managementConfig,
      gradient: ['#1565C0', '#0D47A1'],
      demo: { user: 'admin', pass: 'admin123' },
    },
    {
      id: 'control',
      label: t.controlCentre,
      icon: 'radio',
      description: t.monitoringDispatch,
      gradient: ['#00838F', '#006064'],
      demo: { user: 'control', pass: 'control123' },
    },
  ];

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setUsername(role.demo.user);
    setPassword(role.demo.pass);
    clearError();
  };

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert(t.requiredFields, t.enterCredentials);
      return;
    }
    try {
      await login(username.trim(), password);
    } catch {
      // error is set in store
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />
      <LinearGradient
        colors={[COLORS.primaryDark, '#0041A8', COLORS.primary]}
        style={[styles.hero, { paddingTop: insets.top + SIZES.md }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Logo */}
        <View style={styles.logoWrapper}>
          <View style={styles.logoCircle}>
            <Ionicons name="medical" size={32} color={COLORS.white} />
          </View>
          <View style={styles.logoTextBlock}>
            <Text style={styles.logoTitle}>BLUE LINE</Text>
            <View style={styles.logoLine} />
            <Text style={styles.logoSub}>AI Emergency Route Assistant</Text>
          </View>
        </View>
        <Text style={styles.slogan}>"Saving Lives Through Intelligent Routing"</Text>
      </LinearGradient>

      <ScrollView
        style={styles.formArea}
        contentContainerStyle={[styles.formContent, { paddingBottom: insets.bottom + SIZES.xl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Role Selection */}
        <Text style={styles.sectionTitle}>{t.selectRole}</Text>
        <View style={styles.rolesRow}>
          {ROLES.map((role) => {
            const isSelected = selectedRole?.id === role.id;
            return (
              <TouchableOpacity
                key={role.id}
                onPress={() => handleRoleSelect(role)}
                activeOpacity={0.85}
                style={[styles.roleCard, isSelected && styles.roleCardSelected, SHADOWS.medium]}
              >
                {isSelected ? (
                  <LinearGradient colors={role.gradient} style={styles.roleCardInner}>
                    <Ionicons name={role.icon} size={26} color={COLORS.white} />
                    <Text style={styles.roleLabelWhite}>{role.label}</Text>
                    <Text style={styles.roleDescWhite}>{role.description}</Text>
                    <View style={styles.checkBadge}>
                      <Ionicons name="checkmark" size={12} color={COLORS.white} />
                    </View>
                  </LinearGradient>
                ) : (
                  <View style={styles.roleCardInner}>
                    <Ionicons name={role.icon} size={26} color={COLORS.textLight} />
                    <Text style={styles.roleLabel}>{role.label}</Text>
                    <Text style={styles.roleDesc}>{role.description}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Input
            label={t.username}
            value={username}
            onChangeText={setUsername}
            placeholder={t.usernamePlaceholder}
            icon="person-outline"
            autoCapitalize="none"
          />
          <Input
            label={t.password}
            value={password}
            onChangeText={setPassword}
            placeholder={t.passwordPlaceholder}
            icon="lock-closed-outline"
            secureTextEntry
          />

          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={COLORS.alert} />
              <Text style={styles.errorText}>{t[error] || error}</Text>
            </View>
          )}

          <Button
            title={t.signIn}
            onPress={handleLogin}
            variant="gradient"
            size="lg"
            loading={isLoading}
            style={styles.loginBtn}
          />
        </View>

        {/* Demo Info */}
        <View style={styles.demoBox}>
          <Ionicons name="information-circle-outline" size={16} color={COLORS.info} />
          <Text style={styles.demoText}>{t.demoHint}</Text>
        </View>

        {/* Version */}
        <Text style={styles.version}>UWTSD Student project : Emerging Trends — Birmingham</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: SIZES.xl,
    paddingBottom: SIZES.xl,
    alignItems: 'center',
  },
  logoWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  logoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SIZES.md,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  logoTextBlock: { alignItems: 'flex-start' },
  logoTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 3,
  },
  logoLine: {
    height: 2,
    width: 80,
    backgroundColor: COLORS.alert,
    marginVertical: 4,
  },
  logoSub: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  slogan: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.65)',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: SIZES.xs,
  },
  formArea: { flex: 1, backgroundColor: COLORS.background },
  formContent: { padding: SIZES.md },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    marginBottom: SIZES.sm,
    marginTop: SIZES.xs,
  },
  rolesRow: {
    flexDirection: 'row',
    gap: SIZES.sm,
    marginBottom: SIZES.lg,
  },
  roleCard: {
    flex: 1,
    borderRadius: SIZES.radius.md,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  roleCardSelected: { borderColor: 'transparent' },
  roleCardInner: {
    padding: SIZES.sm,
    alignItems: 'center',
    minHeight: 100,
    justifyContent: 'center',
  },
  roleLabel: {
    ...TYPOGRAPHY.caption,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 6,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  roleLabelWhite: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.white,
    textAlign: 'center',
    marginTop: 6,
  },
  roleDesc: {
    fontSize: 10,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 2,
  },
  roleDescWhite: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: 2,
  },
  checkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  form: { marginBottom: SIZES.md },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFEBEE',
    borderRadius: SIZES.radius.sm,
    padding: SIZES.sm,
    marginBottom: SIZES.sm,
    gap: 8,
  },
  errorText: { color: COLORS.alert, fontSize: 13, fontWeight: '500', flex: 1 },
  loginBtn: { marginTop: SIZES.xs },
  demoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#E3F2FD',
    borderRadius: SIZES.radius.sm,
    padding: SIZES.sm,
    gap: 8,
    marginBottom: SIZES.md,
  },
  demoText: { fontSize: 12, color: COLORS.info, flex: 1, lineHeight: 18 },
  version: { textAlign: 'center', ...TYPOGRAPHY.caption, fontSize: 11 },
});
