import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import uuid from 'react-native-uuid';

export default function ExpensesScreen({ navigation }) {
  const [expenses, setExpenses] = useState([]);
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');

  const load = async () => {
    const data = JSON.parse(await AsyncStorage.getItem('expenses') || '[]');
    setExpenses(data.sort((a,b) => b.timestamp - a.timestamp));
  };

  useEffect(() => { const unsub = navigation.addListener('focus', load); load(); return unsub; }, [navigation]);

  const addExpense = async () => {
    if (!desc || !amount) return Alert.alert('Fill both fields');
    const newExp = { id: uuid.v4(), desc, amount: parseFloat(amount), date: dayjs().format('YYYY-MM-DD'), timestamp: Date.now() };
    const list = [...expenses, newExp];
    await AsyncStorage.setItem('expenses', JSON.stringify(list));
    setExpenses(list);
    setDesc(''); setAmount('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput style={styles.input} placeholder="Description (fuel, food..)" value={desc} onChangeText={setDesc} />
        <TextInput style={styles.input} placeholder="Amount" keyboardType="numeric" value={amount} onChangeText={setAmount} />
        <TouchableOpacity style={styles.addBtn} onPress={addExpense}><Text style={{color:'#fff',fontWeight:'bold'}}>+</Text></TouchableOpacity>
      </View>
      <FlatList data={expenses} keyExtractor={i=>i.id} renderItem={({item}) => (
        <View style={styles.card}>
          <Text style={{color:'#ff0066'}}>{item.desc}</Text>
          <Text style={{color:'#fff'}}>₦{item.amount.toLocaleString()} - {item.date}</Text>
        </View>
      )} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#111', padding:15 },
  inputRow: { flexDirection:'row', marginBottom:20 },
  input: { flex:1, backgroundColor:'#222', color:'#fff', padding:15, borderRadius:10, marginRight:10 },
  addBtn: { backgroundColor:'#ff0066', width:50, justifyContent:'center', alignItems:'center', borderRadius:10 },
  card: { backgroundColor:'#222', padding:15, marginVertical:5, borderRadius:10, flexDirection:'row', justifyContent:'space-between' }
});