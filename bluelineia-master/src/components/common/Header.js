import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, TYPOGRAPHY } from '../../theme';

export default function Header({ title, subtitle, onBack, rightComponent, gradient = false }) {
  const insets = useSafeAreaInsets();

  const content = (
    <View style={[styles.container, { paddingTop: insets.top + SIZES.sm }]}>
      <View style={styles.row}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="arrow-back" size={22} color={gradient ? COLORS.white : COLORS.textPrimary} />
          </TouchableOpacity>
        )}
        <View style={[styles.titleContainer, !onBack && styles.noBack]}>
          <Text style={[styles.title, gradient && styles.titleWhite]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle && (
            <Text style={[styles.subtitle, gradient && styles.subtitleWhite]} numberOfLines={1}>
              {subtitle}
            </Text>
          )}
        </View>
        {rightComponent && <View style={styles.right}>{rightComponent}</View>}
      </View>
    </View>
  );

  if (gradient) {
    return (
      <LinearGradient colors={[COLORS.primaryDark, COLORS.primary]} style={styles.gradientWrapper}>
        {content}
      </LinearGradient>
    );
  }

  return <View style={[styles.gradientWrapper, { backgroundColor: COLORS.white }]}>{content}</View>;
}

const styles = StyleSheet.create({
  gradientWrapper: {},
  container: {
    paddingHorizontal: SIZES.md,
    paddingBottom: SIZES.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backBtn: {
    marginRight: SIZES.sm,
    padding: 4,
  },
  titleContainer: { flex: 1 },
  noBack: { marginLeft: 4 },
  title: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textPrimary,
  },
  titleWhite: { color: COLORS.white },
  subtitle: {
    ...TYPOGRAPHY.caption,
    marginTop: 1,
  },
  subtitleWhite: { color: 'rgba(255,255,255,0.75)' },
  right: { marginLeft: SIZES.sm },
});
