import React from 'react';
import 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { SavedJobsProvider } from './src/context/SavedJobsContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  return (
    <SafeAreaProvider>
      <SavedJobsProvider>
        <AppNavigator />
      </SavedJobsProvider>
    </SafeAreaProvider>
  );
}
