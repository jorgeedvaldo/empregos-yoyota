import React, { useCallback, useState } from 'react';
import 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import AnimatedSplash from './src/components/AnimatedSplash';
import { SavedJobsProvider } from './src/context/SavedJobsContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  return (
    <SafeAreaProvider>
      <SavedJobsProvider>
        <AppNavigator />
      </SavedJobsProvider>
      {showSplash && <AnimatedSplash onFinish={hideSplash} />}
    </SafeAreaProvider>
  );
}
