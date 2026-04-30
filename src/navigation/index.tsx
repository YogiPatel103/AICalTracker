import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Platform, Pressable, View } from 'react-native';

import { RootStackParamList, MainTabParamList } from './types';
import { Colors, Typography } from '../theme';

import HomeScreen from '../screens/HomeScreen';
import HistoryScreen from '../screens/HistoryScreen';
import InsightsScreen from '../screens/InsightsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ScanPhotoScreen from '../screens/ScanPhotoScreen';
import ScanBarcodeScreen from '../screens/ScanBarcodeScreen';
import FoodResultScreen from '../screens/FoodResultScreen';
import AddToLogScreen from '../screens/AddToLogScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          paddingBottom: Platform.OS === 'ios' ? 4 : 6,
          paddingTop: 6,
          height: Platform.OS === 'ios' ? 82 : 64,
        },
        tabBarLabelStyle: {
          fontSize: Typography.xs,
          fontWeight: Typography.medium,
        },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Home: 'home',
            History: 'list',
            Insights: 'bar-chart',
            Settings: 'settings',
          };
          return <Ionicons name={icons[route.name] ?? 'circle'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'Log' }} />
      <Tab.Screen name="Insights" component={InsightsScreen} options={{ title: 'Insights' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

export default function Navigation() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: Colors.surface },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: Typography.semiBold, fontSize: Typography.md },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="ScanPhoto"
          component={ScanPhotoScreen}
          options={{ title: 'Scan Food Photo', presentation: 'modal' }}
        />
        <Stack.Screen
          name="ScanBarcode"
          component={ScanBarcodeScreen}
          options={{ title: 'Scan Barcode', presentation: 'modal' }}
        />
        <Stack.Screen
          name="FoodResult"
          component={FoodResultScreen}
          options={{ title: 'Food Details' }}
        />
        <Stack.Screen
          name="AddToLog"
          component={AddToLogScreen}
          options={{ title: 'Add to Log' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
