import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import uuid from 'react-native-uuid';

export default function AddSaleScreen({ navigation }) {
  const [form, setForm] = useState({
    buyerName: '', quantity: '', weight: '', unit: 'pieces', pricePerUnit: '', totalReceived: '', date: dayjs().format('YYYY-MM-DD')
  });

  const calculateTotal = () => {
    const qty = form.unit === 'kg' ? parseFloat(form.weight || 0) : parseFloat(form.quantity || 0);
    const price = parseFloat(form.pricePerUnit || 0);
    if (qty && price) setForm({ ...form, totalReceived: (qty * price).toString() });
  };

  const saveSale = async () => {
    if (!form.buyerName || !form.pricePerUnit || (form.unit === 'pieces' ? !form.quantity : !form.weight)) {
      return Alert.alert('Complete the form');
    }

    const sale = {
      id: uuid.v4(),
      ...form,
      quantity: form.unit === 'pieces' ? parseFloat(form.quantity) : 0,
      weight: form.unit === 'kg' ? parseFloat(form.weight) : 0,
      totalReceived: parseFloat(form.totalReceived),
      timestamp: Date.now()
    };

    const existing = JSON.parse(await AsyncStorage.getItem('sales') || '[]');
    existing.push(sale);
    await AsyncStorage.setItem('sales', JSON.stringify(existing));

    Alert.alert('Success', 'Sale recorded!', [{ text: 'OK', onPress: () => navigation.goBack() }]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Buyer Name</Text>
      <TextInput style={styles.input} placeholder="e.g. Recyclers Ltd" value={form.buyerName}
        onChangeText={t => setForm({ ...form, buyerName: t })} />

      <View style={styles.row}>
        <Text style={styles.label}>Unit</Text>
        <TouchableOpacity style={[styles.toggle, form.unit === 'pieces' && styles.toggleActive]}
          onPress={() => setForm({ ...form, unit: 'pieces' })}>
          <Text style={form.unit === 'pieces' ? { color: '#000', fontWeight: 'bold' } : { color: '#fff' }}>Pieces</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toggle, form.unit === 'kg' && styles.toggleActive]}
          onPress={() => setForm({ ...form, unit: 'kg' })}>
          <Text style={form.unit === 'kg' ? { color: '#000', fontWeight: 'bold' } : { color: '#fff' }}>Kg</Text>
        </TouchableOpacity>
      </View>

      {form.unit === 'pieces' ? (
        <TextInput style={styles.input} placeholder="Quantity sold" keyboardType="numeric"
          value={form.quantity} onChangeText={t => { setForm({ ...form, quantity: t }); calculateTotal(); }} />
      ) : (
        <TextInput style={styles.input} placeholder="Weight sold (kg)" keyboardType="decimal-pad"
          value={form.weight} onChangeText={t => { setForm({ ...form, weight: t }); calculateTotal(); }} />
      )}

      <TextInput style={styles.input} placeholder="Price per unit/kg" keyboardType="numeric"
        value={form.pricePerUnit} onChangeText={t => { setForm({ ...form, pricePerUnit: t }); calculateTotal(); }} />

      <TextInput style={styles.input} placeholder="Total Received" value={form.totalReceived} editable={false} />

      <TouchableOpacity style={styles.saveBtn} onPress={saveSale}>
        <Text style={styles.saveText}>RECORD SALE</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111', padding: 15 },
  label: { color: '#00d4aa', fontWeight: 'bold', marginVertical: 10 },
  input: { backgroundColor: '#222', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  toggle: { padding: 12, backgroundColor: '#333', borderRadius: 8, width: 100, alignItems: 'center' },
  toggleActive: { backgroundColor: '#00d4aa' },
  saveBtn: { backgroundColor: '#ff0066', padding: 20, borderRadius: 15, alignItems: 'center', marginTop: 30 },
  saveText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});