import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { SplashScreen } from '../screens/SplashScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterTermsScreen, type TermsAgree } from '../screens/RegisterTermsScreen';
import { RegisterInfoScreen } from '../screens/RegisterInfoScreen';
import { RegisterSuccessScreen } from '../screens/RegisterSuccessScreen';

type RouteName = 'Splash' | 'Login' | 'RegisterTerms' | 'RegisterInfo' | 'RegisterSuccess';

export function RootNavigator() {
  const [routeName, setRouteName] = useState<RouteName>('Splash');
  const [termsAgree, setTermsAgree] = useState<TermsAgree>({
    SERVICE_TERMS_YN: 'N',
    PRIVACY_POLICY_YN: 'N',
    MARKETING_RECV_YN: 'N',
  });
  const [registeredLoginId, setRegisteredLoginId] = useState<string>('');

  useEffect(() => {
    if (routeName !== 'Splash') return;

    const timeoutId = setTimeout(() => {
      setRouteName('Login');
    }, 1400);

    return () => clearTimeout(timeoutId);
  }, [routeName]);

  const content = useMemo(() => {
    if (routeName === 'Splash') return <SplashScreen />;
    if (routeName === 'RegisterTerms') {
      return (
        <RegisterTermsScreen
          onPressBack={() => setRouteName('Login')}
          onPressNext={(agree) => {
            setTermsAgree(agree);
            setRouteName('RegisterInfo');
          }}
        />
      );
    }
    if (routeName === 'RegisterInfo') {
      return (
        <RegisterInfoScreen
          onPressBack={() => setRouteName('RegisterTerms')}
          termsAgree={termsAgree}
          onRegistered={(loginId) => {
            setRegisteredLoginId(loginId);
            setRouteName('RegisterSuccess');
          }}
        />
      );
    }
    if (routeName === 'RegisterSuccess') {
      return (
        <RegisterSuccessScreen
          loginId={registeredLoginId}
          onPressConfirm={() => setRouteName('Login')}
        />
      );
    }
    return <LoginScreen onPressSignUp={() => setRouteName('RegisterTerms')} />;
  }, [registeredLoginId, routeName, termsAgree]);

  return <View style={{ flex: 1 }}>{content}</View>;
}

