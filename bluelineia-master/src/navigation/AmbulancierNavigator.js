import React from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/ambulancier/HomeScreen';
import MapScreen from '../screens/ambulancier/MapScreen';
import MissionScreen from '../screens/ambulancier/MissionScreen';
import HistoryScreen from '../screens/ambulancier/HistoryScreen';
import IncidentScreen from '../screens/ambulancier/IncidentScreen';
import HospitalsScreen from '../screens/admin/HospitalsScreen';
import AlertesScreen from '../screens/ambulancier/AlertesScreen';
import { useAlertStore, useAuthStore } from '../store';
import { useT } from '../i18n';
import { COLORS, SIZES } from '../theme';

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
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Accueil" component={HomeScreen} />
      <Stack.Screen name="MissionActive" component={MissionScreen} />
      <Stack.Screen name="MapNav" component={MapScreen} />
      <Stack.Screen name="Signaler" component={IncidentScreen} />
      <Stack.Screen name="Historique" component={HistoryScreen} />
      <Stack.Screen name="Hopitaux" component={HospitalsScreen} />
      <Stack.Screen name="Alertes" component={AlertesScreen} />
    </Stack.Navigator>
  );
}

export default function AmbulancierNavigator() {
  const { unreadCount } = useAlertStore();
  const t = useT();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color }) => {
          const icons = {
            Home: focused ? 'home' : 'home-outline',
            Navigate: focused ? 'navigate' : 'navigate-outline',
            Mission: focused ? 'medical' : 'medical-outline',
            History: focused ? 'time' : 'time-outline',
            Report: focused ? 'warning' : 'warning-outline',
          };
          return <Ionicons name={icons[route.name] || 'ellipse'} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} options={{ title: t.home }} />
      <Tab.Screen
        name="Navigate"
        component={MapScreen}
        options={{
          title: t.navigate,
          tabBarIcon: ({ focused, color }) => <Ionicons name={focused ? 'navigate' : 'navigate-outline'} size={22} color={color} />,
        }}
      />
      <Tab.Screen
        name="Mission"
        component={MissionScreen}
        options={{
          title: t.mission,
          tabBarIcon: () => (
            <View style={styles.centerTab}>
              <Ionicons name="medical" size={24} color={COLORS.white} />
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ title: t.history }}
      />
      <Tab.Screen
        name="Report"
        component={IncidentScreen}
        options={{
          title: t.report,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons name={focused ? 'warning' : 'warning-outline'} size={22} color={focused ? COLORS.alert : color} />
          ),
          tabBarActiveTintColor: COLORS.alert,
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
  centerTab: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});
