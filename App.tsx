import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import VoiceInput from './src/components/VoiceInput';
import React from 'react';

export default function App() {
  const [voiceText, setVoiceText] = React.useState("");
  return (
    <View style={styles.container}>
      <View>
        <Text>EAS Proof of Concept</Text>
        <VoiceInput label="Test Voice Input" onResult={setVoiceText}/>
        <Text>Recognized Text: {voiceText}</Text>
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
