import React, { useCallback, useState } from 'react';
import 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import AnimatedSplash from './src/components/AnimatedSplash';
import { PreferencesProvider } from './src/context/PreferencesContext';
import { SavedJobsProvider } from './src/context/SavedJobsContext';
import { setUpPushNotifications } from './src/services/notifications';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const hideSplash = useCallback(() => {
    setShowSplash(false);
    // Só depois da abertura, para o pedido de autorização não tapar a animação.
    setUpPushNotifications();
  }, []);

  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <SavedJobsProvider>
          <AppNavigator />
        </SavedJobsProvider>
      </PreferencesProvider>
      {showSplash && <AnimatedSplash onFinish={hideSplash} />}
    </SafeAreaProvider>
  );
}
