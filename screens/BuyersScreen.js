import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function BuyersScreen() {
  const [Buyers, setBuyers] = useState([]);

  useEffect(() => {
    (async () => {
      const data = JSON.parse(await AsyncStorage.getItem('suppliers') || '[]');
      setBuyers(data);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <FlatList data={Buyers} keyExtractor={i => (i.id !== undefined ? String(i.id) : String(i.name))}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.info}>☎ {item.phone || 'No phone'}</Text>
            <Text style={styles.info}>Default ₦{item.defaultPrice} per unit</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: '#aaa', textAlign: 'center', marginTop: 50 }}>No Buyers added yet</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111', padding: 10 },
  card: { backgroundColor: '#222', padding: 15, margin: 8, borderRadius: 10 },
  name: { color: '#ff0066', fontSize: 18, fontWeight: 'bold' },
  info: { color: '#ccc', marginTop: 5 }
});