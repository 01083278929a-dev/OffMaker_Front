import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BACKGROUND_IMAGE_URI =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDZAR_Bhadz8rPmjcmFef3m_ozM6r78VepGU6VlAee7OAIsSIcrog5DzlhNdgz_i41LAL_YlITuvpmdDl0r8_OjDsHNnaDcH9GgOntUE0DD25nK2BQMwECUiEjEHijeBHUiafFJ1lC04o291BxDckGLuwEoNUvGzc2lICgrDm_5DNEc1on9fGrCyLg1C4pnu8Yr-WmR6YR8ZsOptnKGYzdsfGDZV7cU-WCubYMkwmKElqi03b8XZNtroFzkP8qp7yT4P-n0Isnl4Qw';
const LOGO_URI =
  'https://lh3.googleusercontent.com/aida/ADBb0uhUFAdT9zZ85saKg3ouIkFns_vu963FdD4uGulERa6szHGaeSPu84K2NY-_1fT1D8e80jLQaeBXTn_-QtKiP0L2uv4aacqqbx5Jsy091p5DKpoVzZalvrGeKgJaf4mTq-M5vDGwfIlyUk3zM5jLM_hjC06i1xoDK9Ik7zqj8v3fqg9-Ow4Al_afrPWpMAAanP6ajzCGRjCI6BN5nsIPTAmEnmX5ZMimXEJBeGWojK9xux19P-XY9zR0IGJpwEkEhGSYOYH9djZN';

/** HTML `bg-gradient-to-r from-[#8168ff] to-[#ff9473]` 에 맞춘 2색 선형 보간 */
const LOGIN_BUTTON_STRIP_COLORS = BuildTwoStopStripColors('#8168ff', '#ff9473', 56);

function ParseHex(hex: string) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function MixHex(a: string, b: string, t: number) {
  const A = ParseHex(a);
  const B = ParseHex(b);
  const r = Math.round(A.r + (B.r - A.r) * t);
  const g = Math.round(A.g + (B.g - A.g) * t);
  const bl = Math.round(A.b + (B.b - A.b) * t);
  return `#${[r, g, bl].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function BuildTwoStopStripColors(from: string, to: string, stripCount: number) {
  const n = Math.max(2, Math.floor(stripCount));
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    out.push(MixHex(from, to, t));
  }
  return out;
}

export const LoginScreen = memo(function LoginScreen() {
  const insets = useSafeAreaInsets();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');

  const isValid = useMemo(() => {
    const digits = phoneNumber.replace(/[^\d]/g, '');
    return digits.length >= 10 && password.length >= 4;
  }, [phoneNumber, password]);

  const onPressLogin = useCallback(() => {
    if (!isValid) {
      return;
    }
    // TODO: 서버 연동 시 여기서 로그인 API 호출로 대체
  }, [isValid]);

  return (
    <View className="m-0 flex-1 overflow-hidden bg-surface p-0 font-body">
      <View className="absolute inset-0 z-0">
        <ImageBackground
          source={{ uri: BACKGROUND_IMAGE_URI }}
          className="h-full w-full"
          resizeMode="cover"
          imageStyle={{ opacity: 0.6 }}
        />
        {/* HTML: from-white/20 via-white/40 to-white/60 — RN에서는 단일 반투명 화이트 레이어로 근사 */}
        <View className="absolute inset-0 bg-white/45" />
      </View>

      <View className="pointer-events-none absolute -right-[10%] -top-[10%] z-0 h-96 w-96 rounded-full bg-primary-container/30" />
      <View className="pointer-events-none absolute -bottom-[5%] -left-[5%] z-0 h-80 w-80 rounded-full bg-tertiary-fixed/30" />

      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        className="relative z-10 min-h-screen w-full max-w-md flex-1 flex-col self-center px-8 py-12"
        style={{ paddingTop: Math.max(insets.top, 12) }}
      >
        <View className="mb-20 mt-12 items-center">
          <View className="mb-4">
            <Image
              source={{ uri: LOGO_URI }}
              className="h-28 w-28"
              resizeMode="contain"
              accessibilityLabel="OffMaker Logo"
            />
          </View>
          <Text className="font-headline text-3xl font-extrabold tracking-tight text-[#232c51]">
            OffMaker
          </Text>
        </View>

        <View className="flex-1 flex-col justify-center">
          <View className="gap-8">
            <Field
              label="휴대폰 번호"
              placeholder="휴대폰 번호를 입력하세요"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              autoComplete="tel"
            />
            <Field
              label="비밀번호"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />

            <GradientButton title="휴대폰 번호 로그인" onPress={onPressLogin} />
          </View>

          <View className="mt-12 items-center">
            <Text className="mb-6 font-bold text-[10px] uppercase tracking-widest text-on-surface/50">
              또는 SNS 계정으로 로그인
            </Text>
            <View className="flex-row gap-4">
              <SnsCircle
                bg="#FEE500"
                accessibilityLabel="카카오 로그인"
                content={<Text className="text-lg text-black">💬</Text>}
              />
              <SnsCircle
                bg="#03C75A"
                accessibilityLabel="네이버 로그인"
                content={
                  <Text className="text-xl font-black text-white">N</Text>
                }
              />
              <SnsCircle
                bg="#1877F2"
                accessibilityLabel="소셜 로그인"
                content={<Text className="text-lg font-black text-white">★</Text>}
              />
              <SnsCircle
                bg="#FFFFFF"
                border
                accessibilityLabel="Apple 로그인"
                content={<Text className="text-xs font-bold text-black">iOS</Text>}
              />
            </View>
          </View>
        </View>

        <View className="mb-4 mt-auto">
          <View className="flex-row items-center justify-center gap-6 font-label">
            <Pressable hitSlop={10} accessibilityRole="link">
              <Text className="text-xs tracking-tight text-on-surface/60 active:text-on-surface">
                회원가입
              </Text>
            </Pressable>
            <View className="h-3 w-px bg-on-surface/20" />
            <Pressable hitSlop={10} accessibilityRole="link">
              <Text className="text-xs tracking-tight text-on-surface/60 active:text-on-surface">
                비밀번호 찾기
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
});

type FieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'phone-pad' | 'number-pad' | 'email-address';
  autoComplete?: 'tel' | 'password' | 'off';
};

const Field = memo(function Field({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  autoComplete,
}: FieldProps) {
  return (
    <View className="relative">
      <Text className="mb-1 ml-1 text-[10px] font-bold uppercase tracking-widest text-on-surface/70">
        {label}
      </Text>
      <TextInput
        className="w-full border-0 border-b border-on-surface/30 bg-transparent py-3 text-lg font-light text-on-surface"
        placeholder={placeholder}
        placeholderTextColor="rgba(35, 44, 81, 0.5)"
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoComplete={autoComplete}
        autoCorrect={false}
      />
    </View>
  );
});

type GradientButtonProps = {
  title: string;
  onPress: () => void;
};

const GradientButton = memo(function GradientButton({
  title,
  onPress,
}: GradientButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className="mt-8 w-full flex-row items-center justify-center gap-2 overflow-hidden rounded-xl py-4 shadow-xl active:opacity-95"
    >
      <View className="absolute inset-0 flex-row" pointerEvents="none">
        {LOGIN_BUTTON_STRIP_COLORS.map((color, idx) => (
          <View key={idx} className="flex-1" style={{ backgroundColor: color }} />
        ))}
      </View>
      <Text className="font-headline text-base font-bold text-white">{title}</Text>
    </Pressable>
  );
});

type SnsCircleProps = {
  bg: string;
  border?: boolean;
  accessibilityLabel: string;
  content: React.ReactNode;
};

const SnsCircle = memo(function SnsCircle({
  bg,
  border,
  accessibilityLabel,
  content,
}: SnsCircleProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      className={`h-12 w-12 items-center justify-center rounded-full shadow-sm shadow-black/10 active:opacity-90 ${
        border ? 'border border-on-surface/10' : ''
      }`}
      style={{ backgroundColor: bg }}
    >
      {content}
    </Pressable>
  );
});
