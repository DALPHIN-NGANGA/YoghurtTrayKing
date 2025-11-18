import { Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import { writeAsStringAsync, documentDirectory, cacheDirectory } from 'expo-file-system/legacy';

export default function ReportsScreen() {
  // removed unused report state

  const generateReport = async () => {
    try {
      const collections = JSON.parse(await AsyncStorage.getItem('collections') || '[]');
      const sales = JSON.parse(await AsyncStorage.getItem('sales') || '[]');
      const expenses = JSON.parse(await AsyncStorage.getItem('expenses') || '[]');

      let text = `YOGHURT TRAY KING REPORT - ${new Date().toLocaleDateString()}\n\n`;
      text += `Total Collections: ${collections.length}\n`;
      text += `Total Sales: ${sales.length}\n`;
      text += `Money Spent on Buying: ₦${collections.reduce((a,c)=>a+c.totalPaid,0).toLocaleString()}\n`;
      text += `Money from Sales: ₦${sales.reduce((a,s)=>a+s.totalReceived,0).toLocaleString()}\n`;
      text += `Expenses: ₦${expenses.reduce((a,e)=>a+e.amount,0).toLocaleString()}\n\n`;
      text += `NET PROFIT: ₦${(sales.reduce((a,s)=>a+s.totalReceived,0) - collections.reduce((a,c)=>a+c.totalPaid,0) - expenses.reduce((a,e)=>a+e.amount,0)).toLocaleString()}\n`;

      // use the imported documentDirectory/cacheDirectory (remove duplicate FileSystem usage)
      const fileDir = documentDirectory || cacheDirectory || null;
      if (!fileDir) {
        console.warn('No file directory available to write the report');
        return;
      }
      const fileUri = fileDir.endsWith('/') ? `${fileDir}YoghurtTrayReport.txt` : `${fileDir}/YoghurtTrayReport.txt`;
      // Using the legacy writeAsStringAsync export and omitting EncodingType (not present in current typings)
      await writeAsStringAsync(fileUri, text);

      const available = await Sharing.isAvailableAsync();
      if (available) {
        await Sharing.shareAsync(fileUri, { dialogTitle: 'Share Yoghurt Tray Report' });
      } else {
        console.log('Sharing is not available on this platform. Report saved to:', fileUri);
      }
    } catch (err) {
      console.warn('Error sharing report:', err);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Reports & Tools</Text>
      <TouchableOpacity style={styles.btn} onPress={generateReport}>
        <Text style={styles.btnText}>Generate & Share Report (WhatsApp, etc)</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:'#111', padding:20 },
  title: { fontSize:28, color:'#00d4aa', textAlign:'center', marginVertical:30 },
  btn: { backgroundColor:'#00d4aa', padding:20, borderRadius:15, alignItems:'center' },
  btnText: { color:'#fff', fontSize:18, fontWeight:'bold' }
});