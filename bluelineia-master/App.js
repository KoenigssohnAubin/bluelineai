import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import AppNavigator from './src/navigation/AppNavigator';
import { COLORS } from './src/theme';

function SplashScreen() {
  return (
    <LinearGradient
      colors={[COLORS.primaryDark, '#0041A8', COLORS.primary]}
      style={styles.splash}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primaryDark} />
      <View style={styles.splashLogo}>
        <View style={styles.splashCircle}>
          <Text style={styles.splashPlus}>+</Text>
        </View>
      </View>
      <Text style={styles.splashTitle}>BLUE LINE</Text>
      <View style={styles.splashLine} />
      <Text style={styles.splashSub}>AI Emergency Route Assistant</Text>
      <ActivityIndicator color="rgba(255,255,255,0.7)" style={{ marginTop: 40 }} />
      <Text style={styles.splashSlogan}>Saving Lives Through Intelligent Routing</Text>
    </LinearGradient>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <SplashScreen />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <ExpoStatusBar style="auto" />
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  splashLogo: {
    marginBottom: 24,
  },
  splashCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  splashPlus: {
    fontSize: 40,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 48,
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: '900',
    color: COLORS.white,
    letterSpacing: 6,
    textAlign: 'center',
  },
  splashLine: {
    width: 60,
    height: 3,
    backgroundColor: COLORS.alert,
    marginVertical: 12,
    borderRadius: 2,
  },
  splashSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
    textAlign: 'center',
  },
  splashSlogan: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 16,
  },
});
