import React from 'react';
import { Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import LiveMapScreen from '../screens/control/LiveMapScreen';
import DispatchScreen from '../screens/control/DispatchScreen';
import StatsScreen from '../screens/control/StatsScreen';
import { useMissionStore, useAuthStore } from '../store';
import { useT } from '../i18n';
import { COLORS } from '../theme';

function LogoutTabButton() {
  const { logout } = useAuthStore();
  const t = useT();
  const handlePress = () => {
    Alert.alert(
      t.signOutTitle,
      t.signOutMessage,
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.confirmSignOut, style: 'destructive', onPress: logout },
      ]
    );
  };
  return (
    <TouchableOpacity style={styles.logoutTab} onPress={handlePress} activeOpacity={0.7}>
      <Ionicons name="log-out-outline" size={22} color={COLORS.alert} />
      <Text style={styles.logoutLabel}>{t.signOut}</Text>
    </TouchableOpacity>
  );
}

const LogoutPlaceholder = () => null;

const Tab = createBottomTabNavigator();

export default function ControlNavigator() {
  const { missions } = useMissionStore();
  const t = useT();
  const pendingCount = missions.filter((m) => m.status === 'en_attente').length;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#00838F',
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="LiveMap"
        component={LiveMapScreen}
        options={{
          title: t.liveMap,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'map' : 'map-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Dispatch"
        component={DispatchScreen}
        options={{
          title: t.dispatch,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'send' : 'send-outline'} size={22} color={color} />
          ),
          tabBarBadge: pendingCount > 0 ? pendingCount : undefined,
          tabBarBadgeStyle: { backgroundColor: COLORS.alert, color: COLORS.white, fontSize: 10 },
        }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatsScreen}
        options={{
          title: t.statistics,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'stats-chart' : 'stats-chart-outline'} size={22} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SignOut"
        component={LogoutPlaceholder}
        options={{ tabBarButton: () => <LogoutTabButton /> }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: 60,
    paddingBottom: 6,
    paddingTop: 6,
  },
  tabLabel: { fontSize: 11, fontWeight: '600' },
  logoutTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 2,
  },
  logoutLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.alert,
    marginTop: 2,
  },
});
