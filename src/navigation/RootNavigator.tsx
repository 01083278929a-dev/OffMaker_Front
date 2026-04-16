import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { SplashScreen } from '../screens/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';

type RouteName = 'Splash' | 'Login';

export function RootNavigator() {
  const [routeName, setRouteName] = useState<RouteName>('Splash');

  useEffect(() => {
    if (routeName !== 'Splash') return;

    const timeoutId = setTimeout(() => {
      setRouteName('Login');
    }, 1400);

    return () => clearTimeout(timeoutId);
  }, [routeName]);

  const content = useMemo(() => {
    if (routeName === 'Splash') return <SplashScreen />;
    return <LoginScreen />;
  }, [routeName]);

  return <View style={{ flex: 1 }}>{content}</View>;
}

