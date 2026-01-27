import React from 'react';
import { StatusBar, StyleSheet } from 'react-native';
// Use the community version, NOT the core 'react-native' one
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import ShoppingListScreen from './src/screens/ShoppingListScreen';

const App = () => {
  return (
    /* SafeAreaProvider is essential for the New Architecture 
       to calculate layout insets correctly */
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <SafeAreaView style={styles.container}>
        <ShoppingListScreen />
      </SafeAreaView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff', // Explicitly set background
  },
});

export default App;