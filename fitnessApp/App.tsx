import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, Button } from 'react-native';
import { useState } from 'react';

export default function App() {
  const [inRecord, setInRecord] = useState<number>(0);

  const addWater500 = () => {
    setInRecord(prev => prev + 500);
  };

  const addWater800 = () => {
    setInRecord(prev => prev + 800);
  };

  const handleInputChange = (value: string) => {
    const parsed = parseInt(value, 10);
    setInRecord(isNaN(parsed) ? 0 : parsed);
  };

  return (
    <View style={styles.container}>
      <Text>How much water you intake: {inRecord} cc</Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        placeholder="How many cc?"
        onChangeText={handleInputChange}
      />

      <View>
        <Button
          title="Add 500 cc"
          color="blue"
          onPress={addWater500}
        />
      </View>

      <View style={{margin: 20,}}>
        <Button
          title="Add 800 cc"
          color="blue"
          onPress={addWater800}
        />
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'lightblue',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    width: 200,
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
  },
});
