import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <Text style={{color:'#aaa'}}>PIN Lock, Backup & Currency coming soon 🔥</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#111', justifyContent:'center', alignItems:'center' },
  title: { fontSize:30, color:'#00d4aa', marginBottom:20 }
});