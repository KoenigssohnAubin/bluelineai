import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuthStore } from '../store';
import AuthNavigator from './AuthNavigator';
import AmbulancierNavigator from './AmbulancierNavigator';
import AdminNavigator from './AdminNavigator';
import ControlNavigator from './ControlNavigator';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <AuthNavigator />;
  }

  if (user?.role === 'ambulancier') return <AmbulancierNavigator />;
  if (user?.role === 'admin') return <AdminNavigator />;
  if (user?.role === 'control') return <ControlNavigator />;

  return <AuthNavigator />;
}
