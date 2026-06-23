import React from 'react';
import { Text, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import DashboardScreen from '../screens/admin/DashboardScreen';
import UsersScreen from '../screens/admin/UsersScreen';
import AmbulancesScreen from '../screens/admin/AmbulancesScreen';
import HospitalsScreen from '../screens/admin/HospitalsScreen';
import ReportsScreen from '../screens/admin/ReportsScreen';
import AlertesScreen from '../screens/ambulancier/AlertesScreen';
import { useAuthStore } from '../store';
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
const Stack = createNativeStackNavigator();

function DashStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Utilisateurs" component={UsersScreen} />
      <Stack.Screen name="Ambulances" component={AmbulancesScreen} />
      <Stack.Screen name="Hopitaux" component={HospitalsScreen} />
      <Stack.Screen name="Rapports" component={ReportsScreen} />
      <Stack.Screen name="AlertesAdmin" component={AlertesScreen} />
    </Stack.Navigator>
  );
}

export default function AdminNavigator() {
  const t = useT();

  const TAB_ICONS = {
    Dashboard: ['bar-chart', 'bar-chart-outline'],
    Users: ['people', 'people-outline'],
    Ambulances: ['car-sport', 'car-sport-outline'],
    Hospitals: ['medical', 'medical-outline'],
    Reports: ['document-text', 'document-text-outline'],
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textLight,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused, color }) => {
          const [active, inactive] = TAB_ICONS[route.name] || ['ellipse', 'ellipse-outline'];
          return <Ionicons name={focused ? active : inactive} size={22} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashStack} options={{ title: t.dashboard }} />
      <Tab.Screen name="Users" component={UsersScreen} options={{ title: t.users }} />
      <Tab.Screen name="Ambulances" component={AmbulancesScreen} options={{ title: t.ambulances }} />
      <Tab.Screen name="Hospitals" component={HospitalsScreen} options={{ title: t.hospitals }} />
      <Tab.Screen name="Reports" component={ReportsScreen} options={{ title: t.reports }} />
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
  tabLabel: { fontSize: 10, fontWeight: '600' },
  logoutTab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 2,
  },
  logoutLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.alert,
    marginTop: 2,
  },
});
