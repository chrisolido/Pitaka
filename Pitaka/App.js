import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import DashboardScreen from './src/screens/DashboardScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import ReceiptScannerScreen from './src/screens/ReceiptScannerScreen';
import BudgetScreen from './src/screens/BudgetScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SavingsScreen from './src/screens/SavingsScreen';
import { COLORS } from './src/constants/categories';

const Tab = createBottomTabNavigator();

const tabIcon = (emoji) => ({ focused }) => (
  <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{emoji}</Text>
);

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: COLORS.accent,
          tabBarInactiveTintColor: COLORS.subtext,
          tabBarStyle: {
            backgroundColor: COLORS.white,
            borderTopColor: '#ebedef',
            paddingBottom: 8,
            paddingTop: 4,
            height: 64,
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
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
          name="Scanner"
          component={ReceiptScannerScreen}
          options={{ tabBarIcon: tabIcon('📷'), tabBarLabel: 'Scan' }}
        />
        <Tab.Screen
          name="History"
          component={HistoryScreen}
          options={{ tabBarIcon: tabIcon('📅') }}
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
