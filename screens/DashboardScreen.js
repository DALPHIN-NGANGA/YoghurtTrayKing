import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen({ navigation }) {
  const [stats, setStats] = useState({
    todayCollections: 0,
    todayTrays: 0,
    todaySpent: 0,
    monthTrays: 0,
    monthSpent: 0,
    monthEarned: 0,
    totalStock: 0,
    profit: 0,
  });

  const loadStats = async () => {
    const collections = JSON.parse(await AsyncStorage.getItem('collections') || '[]');
    const sales = JSON.parse(await AsyncStorage.getItem('sales') || '[]');
    const expenses = JSON.parse(await AsyncStorage.getItem('expenses') || '[]');

    const today = dayjs().format('YYYY-MM-DD');
    const thisMonth = dayjs().format('YYYY-MM');

    let todayTrays = 0, todaySpent = 0, monthTrays = 0, monthSpent = 0, monthEarned = 0, totalCost = 0, totalSold = 0;

    collections.forEach(c => {
      if (c.date.startsWith(today)) {
        const qty = c.unit === 'kg' ? c.weight : c.quantity;
        todayTrays += qty;
        todaySpent += c.totalPaid;
      }
      if (c.date.startsWith(thisMonth)) {
        const qty = c.unit === 'kg' ? c.weight : c.quantity;
        monthTrays += qty;
        monthSpent += c.totalPaid;
        totalCost += c.totalPaid;
      }
    });

    sales.forEach(s => {
      if (s.date.startsWith(thisMonth)) {
        monthEarned += s.totalReceived;
        totalSold += s.totalReceived;
      }
    });

    const currentStock = monthTrays - sales.reduce((a, s) => a + (s.unit === 'kg' ? s.weight : s.quantity), 0);

    setStats({
      todayCollections: collections.filter(c => c.date.startsWith(today)).length,
      todayTrays, todaySpent, monthTrays, monthSpent, monthEarned,
      totalStock: currentStock,
      profit: totalSold - totalCost - expenses.reduce((a, e) => a + e.amount, 0),
    });
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadStats);
    loadStats();
    return unsubscribe;
  }, [navigation]);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Yoghurt Tray King</Text>

      <View style={styles.grid}>
        <View style={styles.card}>
          <Ionicons name="basket" size={30} color="#00d4aa" />
          <Text style={styles.cardValue}>{stats.totalStock}</Text>
          <Text style={styles.cardLabel}>Trays in Stock</Text>
        </View>

        <View style={styles.card}>
          <Ionicons name="download" size={30} color="#0066ff" />
          <Text style={styles.cardValue}>{stats.todayTrays}</Text>
          <Text style={styles.cardLabel}>Today Collected</Text>
        </View>

        <View style={styles.card}>
          <Ionicons name="wallet" size={30} color="#ff0066" />
          <Text style={styles.cardValue}>₦{stats.todaySpent.toLocaleString()}</Text>
          <Text style={styles.cardLabel}>Today Spent</Text>
        </View>

        <View style={styles.card}>
          <Ionicons name="trending-up" size={30} color="#00d4aa" />
          <Text style={styles.cardValue}>₦{stats.profit.toLocaleString()}</Text>
          <Text style={styles.cardLabel}>Total Profit</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.bigButton}
        onPress={() => navigation.navigate('AddCollection')}
      >
        <Ionicons name="add-circle" size={30} color="#fff" />
        <Text style={styles.bigButtonText}>New Collection</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.bigButton, { backgroundColor: '#ff0066' }]}
        onPress={() => navigation.navigate('AddSale')}
      >
        <Ionicons name="cash" size={30} color="#fff" />
        <Text style={styles.bigButtonText}>Record Sale</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#00d4aa', textAlign: 'center', marginTop: 50 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', padding: 20 },
  card: { backgroundColor: '#222', padding: 20, borderRadius: 15, width: '45%', marginBottom: 15, alignItems: 'center' },
  cardValue: { color: '#fff', fontSize: 24, fontWeight: 'bold', marginTop: 10 },
  cardLabel: { color: '#aaa', marginTop: 5 },
  bigButton: { flexDirection: 'row', backgroundColor: '#00d4aa', margin: 20, padding: 20, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  bigButtonText: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginLeft: 10 },
});