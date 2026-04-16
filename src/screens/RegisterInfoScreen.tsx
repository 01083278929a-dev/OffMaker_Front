import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TermsAgree } from './RegisterTermsScreen';

type RegisterInfoScreenProps = {
  onPressBack?: () => void;
  termsAgree: TermsAgree;
  onRegistered?: (loginId: string) => void;
};

type RegisterInfoForm = {
  // TB_USER_INFO
  USER_NM: string;
  PHONE_NUM: string;
  BIRTH_DATE: string; // YYYY-MM-DD
  GENDER: 'M' | 'F' | ''; // TB_USER_INFO.GENDER (M/F)
  USER_CI: string;
  USER_DI: string;
  // TB_USER_ACCOUNT
  LOGIN_ID: string;
  LOGIN_PW: string;

  // TB_AUTH_HISTORY
  AUTH_SEQ: number | null;

  // UI only (주민번호 입력값; DB 컬럼에는 없음)
  RESIDENT_FRONT6: string; // YYMMDD
  RESIDENT_BACK1: string; // 1 digit
};

function OnlyDigits(text: string) {
  return text.replace(/[^\d]/g, '');
}

function FormatPhone(phoneNum: string) {
  const d = OnlyDigits(phoneNum).slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)}-${d.slice(3)}`;
  return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
}

function InferBirthDateAndGender(
  front6: string,
  back1: string
): Pick<RegisterInfoForm, 'BIRTH_DATE' | 'GENDER'> {
  const f = OnlyDigits(front6);
  const b = OnlyDigits(back1);
  if (f.length !== 6 || b.length !== 1) return { BIRTH_DATE: '', GENDER: '' };

  const yy = parseInt(f.slice(0, 2), 10);
  const mm = parseInt(f.slice(2, 4), 10);
  const dd = parseInt(f.slice(4, 6), 10);

  const genderDigit = parseInt(b, 10);
  const isMale = genderDigit === 1 || genderDigit === 3;
  const isFemale = genderDigit === 2 || genderDigit === 4;
  if (!isMale && !isFemale) return { BIRTH_DATE: '', GENDER: '' };

  const century = genderDigit === 1 || genderDigit === 2 ? 1900 : 2000;
  const year = century + yy;
  const birth = `${year.toString().padStart(4, '0')}-${mm.toString().padStart(2, '0')}-${dd
    .toString()
    .padStart(2, '0')}`;

  return { BIRTH_DATE: birth, GENDER: isMale ? 'M' : 'F' };
}

export const RegisterInfoScreen = memo(function RegisterInfoScreen({
  onPressBack,
  termsAgree,
  onRegistered,
}: RegisterInfoScreenProps) {
  const insets = useSafeAreaInsets();
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const nameRef = useRef<TextInput>(null);
  const residentFrontRef = useRef<TextInput>(null);
  const residentBackRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [form, setForm] = useState<RegisterInfoForm>({
    USER_NM: '',
    PHONE_NUM: '',
    BIRTH_DATE: '',
    GENDER: '',
    USER_CI: '',
    USER_DI: '',
    LOGIN_ID: '',
    LOGIN_PW: '',
    AUTH_SEQ: null,
    RESIDENT_FRONT6: '',
    RESIDENT_BACK1: '',
  });

  const SetField = useCallback(
    <K extends keyof RegisterInfoForm>(key: K, value: RegisterInfoForm[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const onChangeResidentFront6 = useCallback(
    (text: string) => {
      const v = OnlyDigits(text).slice(0, 6);
      setForm((prev) => {
        const next = { ...prev, RESIDENT_FRONT6: v };
        const inferred = InferBirthDateAndGender(next.RESIDENT_FRONT6, next.RESIDENT_BACK1);
        return { ...next, ...inferred };
      });
    },
    []
  );

  const onChangeResidentBack1 = useCallback(
    (text: string) => {
      const v = OnlyDigits(text).slice(0, 1);
      setForm((prev) => {
        const next = { ...prev, RESIDENT_BACK1: v };
        const inferred = InferBirthDateAndGender(next.RESIDENT_FRONT6, next.RESIDENT_BACK1);
        return { ...next, ...inferred };
      });
    },
    []
  );

  const onChangePhone = useCallback(
    (text: string) => {
      const formatted = FormatPhone(text);
      const digits = OnlyDigits(formatted);
      SetField('PHONE_NUM', formatted);
      SetField('LOGIN_ID', digits); // TB_USER_ACCOUNT.LOGIN_ID: "휴대폰 번호 등"
    },
    [SetField]
  );

  const API_BASE_URL = useMemo(() => {
    // Android 에뮬레이터는 host loopback이 10.0.2.2
    return Platform.select({
      android: 'http://10.0.2.2:8080',
      ios: 'http://localhost:8080',
      default: 'http://localhost:8080',
    });
  }, []);

  const onPressAuth = useCallback(async () => {
    setErrorMessage('');
    const userNm = form.USER_NM.trim();
    const phoneNum = form.PHONE_NUM.trim();
    if (!userNm) {
      setErrorMessage('성명을 입력해주세요.');
      nameRef.current?.focus();
      return;
    }
    if (OnlyDigits(phoneNum).length < 10) {
      setErrorMessage('휴대폰 번호를 입력해주세요.');
      phoneRef.current?.focus();
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/api/auth/identity`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ USER_NM: userNm, PHONE_NUM: phoneNum }),
      });
      const text = await res.text();
      if (!res.ok) {
        try {
          const err = JSON.parse(text) as { message?: string };
          setErrorMessage(err.message || '본인인증 요청에 실패했습니다.');
        } catch {
          setErrorMessage('본인인증 요청에 실패했습니다.');
        }
        return;
      }
      const json = JSON.parse(text) as {
        AUTH_SEQ: number;
        USER_CI?: string;
        USER_DI?: string;
      };
      SetField('AUTH_SEQ', json.AUTH_SEQ);
      if (json.USER_CI) SetField('USER_CI', json.USER_CI);
      if (json.USER_DI) SetField('USER_DI', json.USER_DI);
    } finally {
      setIsSubmitting(false);
    }
  }, [API_BASE_URL, SetField, form.PHONE_NUM, form.USER_NM]);

  const ValidateRequiredAndFocus = useCallback(() => {
    const name = form.USER_NM.trim();
    if (!name) {
      setErrorMessage('성명을 입력해주세요.');
      nameRef.current?.focus();
      return false;
    }

    if (OnlyDigits(form.RESIDENT_FRONT6).length < 6) {
      setErrorMessage('주민등록번호 앞 6자리를 입력해주세요.');
      residentFrontRef.current?.focus();
      return false;
    }

    if (OnlyDigits(form.RESIDENT_BACK1).length < 1) {
      setErrorMessage('주민등록번호 뒷자리 1자리를 입력해주세요.');
      residentBackRef.current?.focus();
      return false;
    }

    if (OnlyDigits(form.PHONE_NUM).length < 10) {
      setErrorMessage('휴대폰 번호를 입력해주세요.');
      phoneRef.current?.focus();
      return false;
    }

    if (!form.LOGIN_PW) {
      setErrorMessage('비밀번호를 입력해주세요.');
      passwordRef.current?.focus();
      return false;
    }

    if (form.LOGIN_PW.length < 8) {
      setErrorMessage('비밀번호는 8자 이상으로 입력해주세요.');
      passwordRef.current?.focus();
      return false;
    }

    if (!form.AUTH_SEQ) {
      setErrorMessage('본인인증을 진행해주세요.');
      return false;
    }

    // 주민번호 기반 추론값이 비어있으면 안내
    if (!form.BIRTH_DATE || !form.GENDER) {
      setErrorMessage('주민등록번호를 다시 확인해주세요.');
      residentFrontRef.current?.focus();
      return false;
    }

    return true;
  }, [form]);

  const onPressSubmit = useCallback(() => {
    setErrorMessage('');
    const ok = ValidateRequiredAndFocus();
    if (!ok) return;

    (async () => {
      setErrorMessage('');
      setIsSubmitting(true);
      const payload = {
        AUTH_SEQ: form.AUTH_SEQ,
        USER_NM: form.USER_NM.trim(),
        PHONE_NUM: form.PHONE_NUM.trim(),
        BIRTH_DATE: form.BIRTH_DATE,
        GENDER: form.GENDER,
        USER_CI: form.USER_CI || null,
        USER_DI: form.USER_DI || null,
        LOGIN_ID: form.LOGIN_ID,
        LOGIN_PW: form.LOGIN_PW,
        ...termsAgree,
      };
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const text = await res.text();
        if (!res.ok) {
          try {
            const err = JSON.parse(text) as { message?: string };
            setErrorMessage(err.message || '회원가입에 실패했습니다.');
          } catch {
            setErrorMessage('회원가입에 실패했습니다.');
          }
          return;
        }
        onRegistered?.(payload.LOGIN_ID);
      } finally {
        setIsSubmitting(false);
      }
    })();
  }, [API_BASE_URL, ValidateRequiredAndFocus, form, onRegistered, termsAgree]);

  return (
    <View className="flex-1 bg-surface">
      {/* Top */}
      <View
        className="w-full flex-row items-center justify-between bg-surface px-6 py-4"
        style={{ paddingTop: Math.max(insets.top, 12) }}
      >
        <View className="flex-row items-center gap-3">
          <Pressable
            onPress={onPressBack}
            hitSlop={10}
            accessibilityRole="button"
            className="h-10 w-10 items-center justify-center rounded-full bg-surface-container-low active:opacity-80"
          >
            <Text className="text-xl text-primary">‹</Text>
          </Pressable>
          <Text className="font-headline text-2xl font-extrabold tracking-tighter text-primary">
            OffMaker
          </Text>
        </View>
        <View className="h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-surface-container-high">
          <Text className="text-base">👤</Text>
        </View>
      </View>

      {/* Content */}
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        className="flex-1 px-6"
        style={{ paddingBottom: Math.max(insets.bottom, 16) }}
      >
        <View className="mx-auto w-full max-w-md pt-10">
          <View className="mb-10 w-full">
            <Text className="text-[28px] font-bold leading-tight tracking-tight text-on-surface">
              정보 입력
            </Text>
            <Text className="mt-2 text-sm font-medium text-on-surface-variant">
              안전한 근무 관리를 위해 필수 정보를 입력해주세요.
            </Text>
          </View>

          <View className="w-full gap-6">
            {!!errorMessage && (
              <View className="rounded-xl border border-error/20 bg-error/10 px-4 py-3">
                <Text className="text-[12px] font-semibold text-error">{errorMessage}</Text>
              </View>
            )}
            {/* USER_NM */}
            <FieldLabel label="성명" />
            <InputBox
              placeholder="성명을 입력하세요"
              value={form.USER_NM}
              onChangeText={(t) => SetField('USER_NM', t)}
              autoComplete="off"
              inputRef={nameRef}
            />

            {/* 주민등록번호 -> BIRTH_DATE/GENDER */}
            <FieldLabel label="주민등록번호" />
            <View className="flex-row items-center gap-3">
              <View className="flex-1">
                <InputBox
                  placeholder="앞 6자리"
                  value={form.RESIDENT_FRONT6}
                  onChangeText={onChangeResidentFront6}
                  keyboardType="number-pad"
                  maxLength={6}
                  inputRef={residentFrontRef}
                />
              </View>
              <Text className="text-lg font-bold text-on-surface-variant">-</Text>
              <View className="flex-1 flex-row items-center gap-2">
                <View className="w-12">
                  <InputBox
                    placeholder="●"
                    value={form.RESIDENT_BACK1}
                    onChangeText={onChangeResidentBack1}
                    keyboardType="number-pad"
                    maxLength={1}
                    textAlign="center"
                    fontBold
                    inputRef={residentBackRef}
                  />
                </View>
                <View className="ml-1 flex-row gap-1.5">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <View key={idx} className="h-2 w-2 rounded-full bg-outline-variant" />
                  ))}
                </View>
              </View>
            </View>

            {/* PHONE_NUM + auth */}
            <FieldLabel label="휴대폰 번호" />
            <View className="flex-row gap-2">
              <View className="flex-[2]">
                <InputBox
                  placeholder="010-0000-0000"
                  value={form.PHONE_NUM}
                  onChangeText={onChangePhone}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  inputRef={phoneRef}
                />
              </View>
              <Pressable
                onPress={onPressAuth}
                disabled={isSubmitting}
                className="flex-1 items-center justify-center rounded-md bg-surface-container-highest px-4 py-3.5 active:opacity-90"
                accessibilityRole="button"
              >
                <Text className="text-sm font-bold text-primary">본인인증</Text>
              </Pressable>
            </View>
            <View className="mt-2 flex-row items-start gap-2 px-1">
              <Text className="mt-0.5 text-[12px] font-black text-primary">i</Text>
              <Text className="flex-1 text-[11px] leading-relaxed text-on-surface-variant">
                입력하신 휴대폰 번호는 로그인 시 <Text className="font-bold text-primary">ID</Text>로
                사용됩니다.
              </Text>
            </View>

            {/* LOGIN_PW */}
            <FieldLabel label="비밀번호" />
            <InputBox
              placeholder="비밀번호를 입력하세요"
              value={form.LOGIN_PW}
              onChangeText={(t) => SetField('LOGIN_PW', t)}
              secureTextEntry
              autoComplete="password"
              inputRef={passwordRef}
            />
            <Text className="px-1 text-[11px] text-on-surface-variant">
              영문, 숫자, 특수문자 조합 8-16자
            </Text>
          </View>

          <View className="mb-8 mt-12 w-full">
            <Pressable
              onPress={onPressSubmit}
              disabled={isSubmitting}
              accessibilityRole="button"
              className={`w-full rounded-xl py-4 active:opacity-95 ${
                !isSubmitting ? 'bg-primary' : 'bg-surface-container-highest'
              }`}
            >
              <Text
                className={`text-center text-base font-bold ${
                  !isSubmitting ? 'text-on-primary' : 'text-on-surface-variant'
                }`}
              >
                {isSubmitting ? '처리 중...' : '확인'}
              </Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <View className="pointer-events-none absolute -right-32 -top-32 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
      <View className="pointer-events-none absolute -left-48 -bottom-48 h-96 w-96 rounded-full bg-tertiary-container/5 blur-3xl" />
    </View>
  );
});

function FieldLabel({ label }: { label: string }) {
  return (
    <Text className="ml-1 text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
      {label}
    </Text>
  );
}

type InputBoxProps = {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  keyboardType?: 'default' | 'number-pad' | 'phone-pad';
  secureTextEntry?: boolean;
  autoComplete?: 'off' | 'tel' | 'password';
  maxLength?: number;
  textAlign?: 'left' | 'center' | 'right';
  fontBold?: boolean;
  inputRef?: React.RefObject<TextInput | null>;
};

function InputBox({
  placeholder,
  value,
  onChangeText,
  keyboardType,
  secureTextEntry,
  autoComplete,
  maxLength,
  textAlign,
  fontBold,
  inputRef,
}: InputBoxProps) {
  return (
    <View className="overflow-hidden rounded-md bg-surface-container-high">
      <TextInput
        ref={inputRef}
        className={`px-4 py-3.5 text-[15px] text-on-surface placeholder:text-outline ${
          fontBold ? 'font-bold' : 'font-normal'
        }`}
        placeholder={placeholder}
        placeholderTextColor="#6c759e"
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoComplete={autoComplete}
        maxLength={maxLength}
        textAlign={textAlign}
        autoCorrect={false}
      />
      <View className="absolute inset-0 rounded-md border-2 border-primary opacity-0" pointerEvents="none" />
    </View>
  );
}

