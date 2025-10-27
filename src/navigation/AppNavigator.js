import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import DashboardScreen from '../screens/DashboardScreen';
import StrategiesScreen from '../screens/StrategiesScreen';
import SchedulerScreen from '../screens/SchedulerScreen';
import PerformanceScreen from '../screens/PerformanceScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: true }}>
      {!isAuthenticated ? (
        // Auth screens
        <>
          <Stack.Screen 
            name="Login" 
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Register" 
            component={RegisterScreen}
            options={{ title: 'Create Account' }}
          />
        </>
      ) : (
        // App screens
        <>
          <Stack.Screen 
            name="Dashboard" 
            component={DashboardScreen}
            options={{ title: 'Trading Dashboard' }}
          />
          <Stack.Screen 
            name="Strategies" 
            component={StrategiesScreen}
            options={{ title: 'Trading Strategies' }}
          />
          <Stack.Screen 
            name="Scheduler" 
            component={SchedulerScreen}
            options={{ title: 'Job Scheduler' }}
          />
          <Stack.Screen 
            name="Performance" 
            component={PerformanceScreen}
            options={{ title: 'Performance Analytics' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;