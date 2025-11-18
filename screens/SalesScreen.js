import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';

export default function SalesScreen({ navigation }) {
  const [sales, setSales] = useState([]);

  const loadSales = async () => {
    const data = JSON.parse(await AsyncStorage.getItem('sales') || '[]');
    setSales(data.sort((a, b) => b.timestamp - a.timestamp));
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadSales);
    loadSales();
    return unsubscribe;
  }, [navigation]);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.name}>{item.buyerName}</Text>
        <Text style={styles.date}>{dayjs(item.date).format('DD MMM YYYY')}</Text>
      </View>
      <Text style={styles.detail}>
        {item.unit === 'kg' ? `${item.weight}kg` : `${item.quantity} pieces`} × ₦{item.pricePerUnit} = ₦{item.totalReceived.toLocaleString()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList data={sales} renderItem={renderItem} keyExtractor={i => i.id}
        ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 50 }}>No sales yet</Text>} />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddSale')}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  card: { backgroundColor: '#222', margin: 10, padding: 15, borderRadius: 10 },
  name: { color: '#ff0066', fontWeight: 'bold', fontSize: 16 },
  date: { color: '#aaa' },
  detail: { color: '#fff', marginTop: 5 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#ff0066', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' }
});