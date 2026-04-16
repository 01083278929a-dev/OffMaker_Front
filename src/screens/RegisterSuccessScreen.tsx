import React, { memo } from 'react';
import { ImageBackground, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HERO_IMAGE_URI =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBZeroopYi4W4IFiUKqXcvXkuN1b9BINGlGEGFvohs_mnZNOqSOUSmMmCleOoNUOpHB40tviRKyci1Bopd3V2h2rWfQZUUX_cekKPYctK1kHyG0N4suThJfcCX8vmU31mcsb0fJUKoIUHfeV3k5l8ZLz4iepS5x8_OVbfnKTRnYfgJGZQk-LWyHgXKfYidDfcrdZsuHD5gQdc9Y-GskFkRJBqT4M0HLcqWg4QqPHsuHmKly9XJk4OYhOi8msW-28MX5VG7JV162D78';

type RegisterSuccessScreenProps = {
  loginId: string;
  onPressConfirm?: () => void;
};

export const RegisterSuccessScreen = memo(function RegisterSuccessScreen({
  loginId,
  onPressConfirm,
}: RegisterSuccessScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <View className="flex-1 items-center justify-center bg-surface px-6" style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      {/* Decorative blobs */}
      <View className="pointer-events-none absolute inset-0">
        <View className="absolute -right-8 -top-20 h-96 w-96 rounded-full bg-primary-container/20 blur-3xl" />
        <View className="absolute -left-8 -bottom-20 h-96 w-96 rounded-full bg-secondary-container/20 blur-3xl" />
      </View>

      <View className="w-full max-w-lg">
        <View className="items-center rounded-[40px] bg-surface-container-lowest/80 p-10 shadow-[0px_24px_64px_rgba(35,44,81,0.08)]">
          {/* Success icon */}
          <View className="relative mb-10">
            <View className="h-24 w-24 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/20">
              <Text className="text-5xl font-black text-white">✓</Text>
            </View>
            <View className="absolute -right-2 -top-2 rounded-full bg-secondary px-3 py-1">
              <Text className="text-[10px] font-bold uppercase tracking-widest text-on-secondary">
                Success
              </Text>
            </View>
          </View>

          <Text className="mb-6 text-center font-headline text-3xl font-extrabold leading-tight tracking-tighter text-on-background">
            회원가입이 완료되었습니다!
          </Text>

          <View className="mb-10 w-full rounded-2xl border border-primary/5 bg-surface-container-high p-6">
            <View className="flex-row items-start gap-4">
              <View className="mt-1 rounded-lg bg-primary/10 p-2">
                <Text className="text-xl text-primary">☎</Text>
              </View>
              <View className="flex-1">
                <Text className="mb-1 text-sm font-medium text-on-surface-variant">
                  매번 기억하기 힘든 아이디 대신
                </Text>
                <Text className="text-lg font-bold tracking-tight text-primary">
                  아이디는 입력하신 휴대폰 번호입니다
                </Text>
                {!!loginId && (
                  <Text className="mt-2 text-xs font-semibold text-on-surface-variant">
                    ID: {loginId}
                  </Text>
                )}
              </View>
            </View>
          </View>

          <View className="mb-12 w-full overflow-hidden rounded-2xl">
            <View className="aspect-[16/9] w-full overflow-hidden rounded-2xl">
              <ImageBackground source={{ uri: HERO_IMAGE_URI }} className="h-full w-full">
                <View className="absolute inset-0 bg-black/20" />
                <View className="absolute bottom-4 left-6">
                  <Text className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">
                    Welcome to OffMaker
                  </Text>
                  <Text className="text-sm font-semibold text-white">
                    당신의 편안한 휴식을 응원합니다.
                  </Text>
                </View>
              </ImageBackground>
            </View>
          </View>

          <View className="w-full gap-4">
            <Pressable
              onPress={onPressConfirm}
              accessibilityRole="button"
              className="w-full flex-row items-center justify-center gap-2 rounded-2xl bg-primary py-5 shadow-lg shadow-primary/20 active:opacity-95"
            >
              <Text className="font-headline text-lg font-bold text-on-primary">확인</Text>
              <Text className="text-xl font-black text-on-primary">→</Text>
            </Pressable>
            <Text className="text-center text-xs font-medium tracking-wide text-on-surface-variant">
              첫 로그인을 통해 근무 일정을 바로 관리해보세요.
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
});

