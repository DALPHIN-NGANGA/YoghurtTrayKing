import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  Alert, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import dayjs from 'dayjs';
import { Ionicons } from '@expo/vector-icons';
import uuid from 'react-native-uuid';

export default function AddCollectionScreen({ navigation }) {
  const [trayTypes, setTrayTypes] = useState([]);
  const [form, setForm] = useState({
    supplierName: '', supplierPhone: '', newSupplier: false,
    trayTypeId: '1', quantity: '', weight: '', unit: 'pieces', // pieces or kg
    pricePerUnit: '', totalPaid: '', paymentMethod: 'Cash', notes: '', photo: null, date: dayjs().format('YYYY-MM-DD')
  });

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem('trayTypes');
      setTrayTypes(JSON.parse(t || '[]'));
    })();
  }, []);
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission required');

    let result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7, allowsEditing: true, aspect: [4, 3]
    });

    if (!result.canceled) {
      setForm({ ...form, photo: result.assets[0].uri });
    }
  };

  const calculateTotal = () => {
    const qty = form.unit === 'kg' ? parseFloat(form.weight || 0) : parseFloat(form.quantity || 0);
    const price = parseFloat(form.pricePerUnit || 0);
    if (qty > 0 && price > 0) {
      setForm({ ...form, totalPaid: (qty * price).toString() });
    }
  };

  const saveCollection = async () => {
    if (!form.supplierName || !form.pricePerUnit || (form.unit === 'pieces' ? !form.quantity : !form.weight)) {
      return Alert.alert('Fill all required fields');
    }

    const collection = {
      id: uuid.v4(),
      ...form,
      quantity: form.unit === 'pieces' ? parseFloat(form.quantity) : 0,
      weight: form.unit === 'kg' ? parseFloat(form.weight) : 0,
      totalPaid: parseFloat(form.totalPaid),
      timestamp: Date.now()
    };

    const existing = JSON.parse(await AsyncStorage.getItem('collections') || '[]');
    existing.push(collection);
    await AsyncStorage.setItem('collections', JSON.stringify(existing));

    // Save new supplier if added
    if (form.newSupplier && form.supplierName) {
      const newSupp = {
        id: uuid.v4(),
        name: form.supplierName,
        phone: form.supplierPhone,
        defaultPrice: form.pricePerUnit,
        trayTypeId: form.trayTypeId
      };
      const suppList = JSON.parse(await AsyncStorage.getItem('suppliers') || '[]');
      suppList.push(newSupp);
      await AsyncStorage.setItem('suppliers', JSON.stringify(suppList));
    }

    Alert.alert('Success!', 'Collection saved', [{ text: 'OK', onPress: () => navigation.goBack() }]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.label}>Date</Text>
        <Text style={styles.value}>{form.date}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Supplier / Place *</Text>
        <TextInput style={styles.input} placeholder="e.g. Mama Put, Shoprite" value={form.supplierName}
          onChangeText={t => setForm({ ...form, supplierName: t })} />
        <TextInput style={styles.input} placeholder="Phone (optional)" value={form.supplierPhone}
          onChangeText={t => setForm({ ...form, supplierPhone: t })} keyboardType="phone-pad" />
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Tray Type</Text>
        {trayTypes.map(t => (
          <TouchableOpacity key={t.id} style={[styles.chip, form.trayTypeId === t.id && styles.chipActive]}
            onPress={() => setForm({ ...form, trayTypeId: t.id, pricePerUnit: t.buyPrice.toString() })}>
            <Text style={form.trayTypeId === t.id ? styles.chipTextActive : styles.chipText}>{t.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.row}>
        <Text style={styles.label}>Unit</Text>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity style={[styles.toggle, form.unit === 'pieces' && styles.toggleActive]}
            onPress={() => setForm({ ...form, unit: 'pieces' })}>
            <Text style={form.unit === 'pieces' ? styles.toggleTextActive : {}}>Pieces</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.toggle, form.unit === 'kg' && styles.toggleActive]}
            onPress={() => setForm({ ...form, unit: 'kg' })}>
            <Text style={form.unit === 'kg' ? styles.toggleTextActive : {}}>Kg</Text>
          </TouchableOpacity>
        </View>
      </View>

      {form.unit === 'pieces' ? (
        <TextInput style={styles.input} placeholder="Quantity (pieces)" keyboardType="numeric"
          value={form.quantity} onChangeText={t => { setForm({ ...form, quantity: t }); calculateTotal(); }} />
      ) : (
        <TextInput style={styles.input} placeholder="Weight (kg)" keyboardType="decimal-pad"
          value={form.weight} onChangeText={t => { setForm({ ...form, weight: t }); calculateTotal(); }} />
      )}

      <TextInput style={styles.input} placeholder="Price per unit/kg" keyboardType="numeric"
        value={form.pricePerUnit} onChangeText={t => { setForm({ ...form, pricePerUnit: t }); calculateTotal(); }} />

      <TextInput style={styles.input} placeholder="Total Paid" value={form.totalPaid} editable={false} />

      <TextInput style={[styles.input, { height: 80 }]} placeholder="Notes (optional)" multiline
        value={form.notes} onChangeText={t => setForm({ ...form, notes: t })} />

      <TouchableOpacity style={styles.photoBtn} onPress={pickImage}>
        <Ionicons name="camera" size={24} color="#fff" />
        <Text style={{ color: '#fff', marginLeft: 10 }}>Add Photo Proof {form.photo ? '✓' : ''}</Text>
      </TouchableOpacity>
      {form.photo && <Image source={{ uri: form.photo }} style={{ width: '100%', height: 200, borderRadius: 10, marginVertical: 10 }} />}

      <TouchableOpacity style={styles.saveBtn} onPress={saveCollection}>
        <Text style={styles.saveText}>SAVE COLLECTION</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111', padding: 15 },
  section: { marginBottom: 20 },
  label: { color: '#00d4aa', fontWeight: 'bold', marginBottom: 5 },
  value: { color: '#fff', fontSize: 16 },
  input: { backgroundColor: '#222', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  chip: { paddingHorizontal: 15, paddingVertical: 8, backgroundColor: '#333', borderRadius: 20, marginLeft: 5 },
  chipActive: { backgroundColor: '#00d4aa' },
  chipText: { color: '#fff' }, chipTextActive: { color: '#000', fontWeight: 'bold' },
  toggle: { padding: 10, backgroundColor: '#333', borderRadius: 8, marginLeft: 10 },
  toggleActive: { backgroundColor: '#00d4aa' },
  toggleTextActive: { color: '#000', fontWeight: 'bold' },
  photoBtn: { flexDirection: 'row', backgroundColor: '#0066ff', padding: 15, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  saveBtn: { backgroundColor: '#00d4aa', padding: 20, borderRadius: 15, alignItems: 'center', marginVertical: 20 },
  saveText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});