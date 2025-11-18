import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { View, Text } from 'react-native';

// ================== ALL SCREENS IMPORTS ==================
import DashboardScreen from './screens/DashboardScreen';
import AddCollectionScreen from './screens/AddCollectionScreen';
import CollectionsScreen from './screens/CollectionsScreen';
import AddSaleScreen from './screens/AddSaleScreen';
import SalesScreen from './screens/SalesScreen';
import SuppliersScreen from './screens/SuppliersScreen';
import BuyersScreen from './screens/BuyersScreen';
import ExpensesScreen from './screens/ExpensesScreen';
import ReportsScreen from './screens/ReportsScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ================== BOTTOM TABS ==================
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName = 'help';
          if (route.name === 'Dashboard') iconName = 'home';
          else if (route.name === 'Collections') iconName = 'download-outline';
          else if (route.name === 'Sales') iconName = 'cash-outline';
          else if (route.name === 'More') iconName = 'menu';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#00d4aa',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { backgroundColor: '#111' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Collections" component={CollectionsScreen} />
      <Tab.Screen name="Sales" component={SalesScreen} />
      <Tab.Screen name="More" component={MoreStack} />
    </Tab.Navigator>
  );
}

// ================== MORE STACK (Reports, Suppliers, etc.) ==================
function MoreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#00d4aa' }, headerTintColor: '#fff' }}>
      <Stack.Screen name="ReportsHome" component={ReportsScreen} options={{ title: 'Reports & More' }} />
      <Stack.Screen name="Suppliers" component={SuppliersScreen} options={{ title: 'Suppliers' }} />
      <Stack.Screen name="Buyers" component={BuyersScreen} options={{ title: 'Buyers' }} />
      <Stack.Screen name="Expenses" component={ExpensesScreen} options={{ title: 'Expenses' }} />
      <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Stack.Navigator>
  );
}

// ================== MAIN APP ==================
export default function App() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initStorage = async () => {
      const keys = [
        'collections', 'sales', 'suppliers', 'buyers',
        'expenses', 'trayTypes', 'settings'
      ];

      for (let key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value === null) {
          if (key === 'trayTypes') {
            await AsyncStorage.setItem(key, JSON.stringify([
              { id: '1', name: '500g White', buyPrice: 50, sellPrice: 80 },
              { id: '2', name: '1kg White', buyPrice: 100, sellPrice: 150 },
              { id: '3', name: 'Colored', buyPrice: 30, sellPrice: 60 },
            ]));
          } else if (key === 'settings') {
            await AsyncStorage.setItem(key, JSON.stringify({ currency: 'NGN', pin: '' }));
          } else {
            await AsyncStorage.setItem(key, JSON.stringify([]));
          }
        }
      }
      setIsLoading(false);
    };
    initStorage();
  }, []);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#00d4aa', fontSize: 22, fontWeight: 'bold' }}>
          Yoghurt Tray King Loading...
        </Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#00d4aa' }, headerTintColor: '#fff' }}>
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="AddCollection" component={AddCollectionScreen} options={{ title: 'New Collection' }} />
        <Stack.Screen name="AddSale" component={AddSaleScreen} options={{ title: 'New Sale' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}