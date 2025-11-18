import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';

export default function CollectionsScreen() {
  const [collections, setCollections] = useState([]);

  const loadCollections = async () => {
    const data = JSON.parse(await AsyncStorage.getItem('collections') || '[]');
    setCollections(data.sort((a, b) => b.timestamp - a.timestamp));
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadCollections);
    loadCollections();
    return unsubscribe;
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.name}>{item.supplierName}</Text>
        <Text style={styles.date}>{dayjs(item.date).format('DD MMM YYYY')}</Text>
      </View>
      <Text style={styles.detail}>
        {item.unit === 'kg' ? `${item.weight}kg` : `${item.quantity} pieces`} × ₦{item.pricePerUnit} = ₦{item.totalPaid.toLocaleString()}
      </Text>
      {item.photo && <Image source={{ uri: item.photo }} style={styles.thumb} />}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList data={collections} renderItem={renderItem} keyExtractor={i => i.id}
        ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 50 }}>No collections yet</Text>} />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddCollection')}>
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111' },
  card: { backgroundColor: '#222', margin: 10, padding: 15, borderRadius: 10 },
  name: { color: '#00d4aa', fontWeight: 'bold', fontSize: 16 },
  date: { color: '#aaa' },
  detail: { color: '#fff', marginTop: 5 },
  thumb: { width: '100%', height: 150, borderRadius: 8, marginTop: 10 },
  fab: { position: 'absolute', right: 20, bottom: 20, backgroundColor: '#00d4aa', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center' }
});