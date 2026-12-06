import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import DashboardScreen from './src/screens/DashboardScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import BudgetScreen from './src/screens/BudgetScreen';
import SavingsScreen from './src/screens/SavingsScreen';
import { COLORS } from './src/constants/categories';

const Tab = createBottomTabNavigator();

// Simple emoji icons for the tab bar
const tabIcon = (emoji) => ({ focused }) => (
  <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
);

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false, // We build our own headers in each screen
          tabBarActiveTintColor: COLORS.accent,
          tabBarInactiveTintColor: COLORS.subtext,
          tabBarStyle: {
            backgroundColor: COLORS.white,
            borderTopColor: '#ebedef',
            paddingBottom: 8,
            paddingTop: 4,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tab.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ tabBarIcon: tabIcon('📊') }}
        />
        <Tab.Screen
          name="Transactions"
          component={TransactionsScreen}
          options={{ tabBarIcon: tabIcon('💳') }}
        />
        <Tab.Screen
          name="Budget"
          component={BudgetScreen}
          options={{ tabBarIcon: tabIcon('📋') }}
        />
        <Tab.Screen
          name="Savings"
          component={SavingsScreen}
          options={{ tabBarIcon: tabIcon('🐷') }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
