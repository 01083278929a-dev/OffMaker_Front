import React, { memo, useCallback, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type RegisterTermsScreenProps = {
  onPressBack?: () => void;
  onPressNext?: (agree: TermsAgree) => void;
};

type TermKey = 'service' | 'privacy' | 'marketing';

export type TermsAgree = {
  SERVICE_TERMS_YN: 'Y' | 'N';
  PRIVACY_POLICY_YN: 'Y' | 'N';
  MARKETING_RECV_YN: 'Y' | 'N';
};

const TERMS_CONTENT: Record<TermKey, { title: string; preview: string; body: string }> = {
  service: {
    title: '서비스 이용약관 동의',
    preview:
      '제1조 (목적) 본 약관은 OffMaker(이하 "서비스")가 제공하는 의료 인력 교대 근무 관리 시스템 및 관련 부가 서비스의 이용과 관련하여, 회사와 회원 간의 권리, 의무 및 책임 사항을 규정함을 목적으로 합니다.',
    body:
      '제1조 (목적)\n본 약관은 OffMaker(이하 "서비스")가 제공하는 의료 인력 교대 근무 관리 시스템 및 관련 부가 서비스의 이용과 관련하여, 회사와 회원 간의 권리, 의무 및 책임 사항을 규정함을 목적으로 합니다.\n\n제2조 (용어의 정의)\n서비스: 회사가 제공하는 교대 근무 일정 작성, 공유, 그룹 관리 등의 기능을 포함한 모바일/웹 플랫폼을 말합니다.\n\n회원: 본 약관에 동의하고 서비스 이용 계정을 생성한 간호사 및 의료 종사자를 말합니다.\n\n그룹: 병동, 유닛 단위로 근무표를 공유하기 위해 형성된 서비스 내 커뮤니티를 말합니다.\n\n제3조 (서비스의 제공 및 변경)\n회사는 회원에게 다음과 같은 서비스를 제공합니다.\n\n- 개인 및 그룹 교대 근무 스케줄(Duty) 생성 및 관리\n- 오프(Off) 신청 및 근무 조정 지원 도구\n- 그룹 내 구성원 간 근무표 공유 및 알림 서비스\n\n회사는 기술적 사양의 변경이나 서비스 운영 정책에 따라 서비스 내용을 변경할 수 있으며, 이 경우 최소 7일 전에 공지합니다.\n\n제4조 (회원의 의무)\n회원은 타인의 명의(성명, 면허번호 등)를 도용하여 가입해서는 안 됩니다.\n\n회원은 본인의 근무지 보안 규정을 준수해야 하며, 서비스 내에 병원 보안 지침에 위배되는 민감 정보(환자 개인정보 등)를 직접 입력하거나 노출해서는 안 됩니다.\n\n서비스 이용 중 발견된 시스템 오류나 버그를 악용하여 공정한 근무 배정을 방해해서는 안 됩니다.\n\n제5조 (데이터의 보존 및 활용)\n회사는 회원이 입력한 근무 스케줄 데이터를 서비스 제공 목적으로만 활용하며, 회원의 명시적 동의 없이 제3자에게 제공하지 않습니다.\n\n회원은 탈퇴 시 본인이 작성한 데이터의 백업 책임이 있으며, 탈퇴 완료 후에는 그룹 관리 및 시스템 운영을 위해 필요한 최소한의 데이터를 제외하고는 즉시 파기됩니다.\n\n제6조 (서비스 이용의 제한)\n회사는 다음 각호에 해당하는 경우 서비스 이용을 제한하거나 정지할 수 있습니다.\n\n- 타인에게 불쾌감을 주는 닉네임 사용 또는 커뮤니티 내 부정행위\n- 서비스의 정상적인 운영을 방해하는 해킹이나 매크로 사용\n- 허위 정보를 입력하여 그룹의 근무 관리에 혼선을 초래하는 경우\n\n제7조 (면책 조항)\n회사는 천재지변, 기간통신사업자의 서비스 중단 등 불가항력적인 사유로 서비스를 제공할 수 없는 경우 책임을 지지 않습니다.\n\n회사는 사용자 간의 근무 교대 합의나 실제 병동 내 근무표 확정 여부에 대해서는 법적 책임을 지지 않으며, 본 서비스는 관리를 돕는 보조 도구임을 명시합니다.',
  },
  privacy: {
    title: '개인정보 처리방침 동의',
    preview:
      '서비스 제공을 위해 아래와 같은 정보를 수집합니다. 필수 항목: 이름(실명), 휴대전화 번호, 연동된 소셜 계정 정보(ID, 이메일), 소속 의료기관명, 소속 병동명.',
    body:
      '1. 수집하는 개인정보 항목\n서비스 제공을 위해 아래와 같은 정보를 수집합니다.\n\n필수 항목: 이름(실명), 휴대전화 번호, 연동된 소셜 계정 정보(ID, 이메일), 소속 의료기관명, 소속 병동명.\n\n본인 인증 시: 생년월일, 성별, CI/DI(본인 확인값), 면허번호(전문가 인증 시).\n\n서비스 이용 과정: 근무 스케줄(Duty), 그룹 가입 이력, 기기 정보(OS 버전, 모델명), 접속 로그.\n\n2. 개인정보의 수집 및 이용 목적\n수집된 정보는 다음의 목적으로만 이용됩니다.\n\n회원 관리: 회원 가입 의사 확인, 본인 식별, 가입 횟수 제한, 부정 이용 방지.\n\n서비스 제공: 간호사 맞춤형 듀티 생성, 그룹 내 동료 간 근무표 공유, 오프 신청 알림 송신.\n\n소통: 공지사항 전달, 근무 관련 긴급 알림, 고객 문의 응대.\n\n3. 개인정보의 보유 및 이용 기간\n원칙: 회원 탈퇴 시 즉시 파기를 원칙으로 합니다.\n\n예외: 법령에 따라 보존할 필요가 있는 경우 해당 기간까지 보존합니다. (예: 소비자의 불만 또는 분쟁 처리에 관한 기록: 3년)\n\n장기 미이용자: 1년 동안 서비스를 이용하지 않은 회원의 정보는 별도 분리 보관 또는 파기합니다.\n\n4. 개인정보의 제3자 제공 및 위탁\n제3자 제공: 원칙적으로 사용자의 동의 없이 외부에 정보를 제공하지 않습니다. (단, 법령에 따른 요구가 있을 경우 제외)\n\n업무 위탁: 서비스 원활화를 위해 아래와 같이 위탁할 수 있습니다.\n\n- 본인인증: [업체명] (본인 확인)\n- 클라우드 서버: [Oracle Cloud / AWS 등] (데이터 보관)\n- 알림 발송: [알림톡/푸시 업체명]\n\n5. 개인정보의 파기 절차 및 방법\n전자적 파일 형태: 복구 및 재생이 불가능한 기술적 방법을 사용하여 안전하게 삭제합니다.\n\n종이 출력물: 분쇄기로 분쇄하거나 소각합니다.\n\n6. 이용자의 권리와 행사 방법\n사용자는 언제든지 본인의 개인정보를 조회하거나 수정할 수 있으며, 가입 해지(동의 철회)를 요청할 수 있습니다.\n\n만 14세 미만 아동의 가입은 제한될 수 있습니다. (서비스 성격상 성인 간호사 대상이므로 명시 필요)\n\n7. 개인정보 보호를 위한 기술적/관리적 대책\n암호화: 비밀번호 및 주요 정보는 암호화되어 저장됩니다.\n\n보안 시스템: 해킹 등 외부 침입을 막기 위해 24시간 모니터링 및 방화벽을 운영합니다.',
  },
  marketing: {
    title: '마케팅 정보 수신 동의',
    preview:
      '교대 근무자를 위한 숙면/건강 팁, 맞춤 웰니스 정보와 이벤트·제휴 혜택 알림을 받아보세요. (동의 거부 시에도 핵심 서비스 이용은 제한되지 않습니다.)',
    body:
      "마케팅 정보 수신 동의 (상세)\n1. 수집 및 이용 목적\nOffMaker가 제공하는 맞춤형 정보 전달 및 혜택 안내를 위해 데이터를 활용합니다.\n\n맞춤형 콘텐츠 제공: 교대 근무자를 위한 건강 관리 팁, 숙면 가이드, 웰니스 정보 발송.\n\n이벤트 및 혜택 안내: 서비스 관련 프로모션, 신규 기능 업데이트 소식, 제휴 이벤트(병원 용품, 제휴 할인 등) 안내.\n\n서비스 개선: 신규 서비스 개발을 위한 설문조사 및 통계 분석.\n\n2. 수집 항목\n이메일, 휴대전화 번호, 앱 푸시 알림 수신 여부, 서비스 이용 기록.\n\n3. 보유 및 이용 기간\n동의 철회 시 또는 회원 탈퇴 시까지 이용합니다.\n\n단, 관련 법령에 의해 보존이 필요한 경우 해당 기간까지 보존합니다.\n\n4. 수신 거부 권리 및 불이익 안내\n귀하는 마케팅 정보 수신 동의를 거부할 권리가 있습니다.\n\n거부 시에도 OffMaker의 핵심 서비스(근무표 관리, 그룹 공유 등) 이용에는 아무런 제한이 없습니다. 다만, 이벤트 참여 기회나 맞춤형 웰니스 정보 알림이 제한될 수 있습니다.",
  },
};

function CheckboxIcon({ checked }: { checked: boolean }) {
  return (
    <View
      className={`h-6 w-6 items-center justify-center rounded-lg border ${
        checked ? 'border-primary bg-primary' : 'border-outline-variant bg-surface'
      }`}
    >
      <Text className={`text-sm font-black ${checked ? 'text-on-primary' : 'text-transparent'}`}>
        ✓
      </Text>
    </View>
  );
}

export const RegisterTermsScreen = memo(function RegisterTermsScreen({
  onPressBack,
  onPressNext,
}: RegisterTermsScreenProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const [checkedService, setCheckedService] = useState(false);
  const [checkedPrivacy, setCheckedPrivacy] = useState(false);
  const [checkedMarketing, setCheckedMarketing] = useState(false);

  const [detailKey, setDetailKey] = useState<TermKey | null>(null);

  const allChecked = checkedService && checkedPrivacy && checkedMarketing;
  const requiredChecked = checkedService && checkedPrivacy;

  const onToggleAll = useCallback(() => {
    const next = !(checkedService && checkedPrivacy && checkedMarketing);
    setCheckedService(next);
    setCheckedPrivacy(next);
    setCheckedMarketing(next);
  }, [checkedService, checkedPrivacy, checkedMarketing]);

  const onPressNextButton = useCallback(() => {
    if (!requiredChecked) return;
    onPressNext?.({
      SERVICE_TERMS_YN: checkedService ? 'Y' : 'N',
      PRIVACY_POLICY_YN: checkedPrivacy ? 'Y' : 'N',
      MARKETING_RECV_YN: checkedMarketing ? 'Y' : 'N',
    });
  }, [checkedMarketing, checkedPrivacy, checkedService, onPressNext, requiredChecked]);

  const detail = useMemo(() => {
    if (!detailKey) return null;
    return TERMS_CONTENT[detailKey];
  }, [detailKey]);

  return (
    <View className="flex-1 bg-surface">
      {/* TopAppBar */}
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
          <View>
            <Text className="font-headline text-2xl font-extrabold tracking-tighter text-primary">
              OffMaker
            </Text>
          </View>
        </View>
        <View className="h-10 w-10 items-center justify-center rounded-full border-2 border-primary-container bg-surface-container-high">
          <Text className="text-base">👩‍⚕️</Text>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 220 + Math.max(insets.bottom, 0),
          minHeight: windowHeight,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View className="mb-10">
          <Text className="font-label text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Registration Step 01
          </Text>
          <Text className="mt-2 font-headline text-[40px] font-extrabold leading-tight tracking-tight text-on-surface">
            서비스{'\n'}
            <Text className="text-primary-dim">이용약관 동의</Text>
          </Text>
          <View className="mt-4 h-1 w-12 rounded-full bg-primary-container" />
        </View>

        <View className="gap-4">
          {/* All agree */}
          <Pressable
            onPress={onToggleAll}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: allChecked }}
            className="rounded-[32px] border-2 border-transparent bg-surface-container-high p-6 active:opacity-95"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-4">
                <View className="h-8 w-8 items-center justify-center rounded-xl bg-primary">
                  <Text className="text-lg font-black text-on-primary">✓</Text>
                </View>
                <View>
                  <Text className="font-headline text-lg font-bold text-on-surface">
                    전체 동의하기
                  </Text>
                  <Text className="mt-0.5 text-xs text-on-surface-variant">
                    선택 항목 포함 모든 약관에 동의합니다.
                  </Text>
                </View>
              </View>
              <CheckboxIcon checked={allChecked} />
            </View>
          </Pressable>

          {/* Terms cards */}
          <View className="gap-3">
            {/* Mandatory 1 */}
            <View className="gap-4 rounded-2xl bg-surface-container-low p-5">
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => setCheckedService((v) => !v)}
                  className="flex-row items-center gap-3"
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: checkedService }}
                >
                  <CheckboxIcon checked={checkedService} />
                  <Text className="text-sm font-bold text-on-surface">
                    서비스 이용약관 동의 <Text className="text-primary">(필수)</Text>
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDetailKey('service')}
                  hitSlop={10}
                  accessibilityRole="button"
                  className="active:opacity-80"
                >
                  <Text className="text-2xl text-primary-dim/60">›</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => setDetailKey('service')}
                className="max-h-24 rounded-xl bg-surface-container-highest/40 p-3 active:opacity-95"
              >
                <Text className="text-[11px] font-medium leading-relaxed text-on-surface-variant">
                  {TERMS_CONTENT.service.preview}
                </Text>
              </Pressable>
            </View>

            {/* Mandatory 2 */}
            <View className="gap-4 rounded-2xl bg-surface-container-low p-5">
              <View className="flex-row items-center justify-between">
                <Pressable
                  onPress={() => setCheckedPrivacy((v) => !v)}
                  className="flex-row items-center gap-3"
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: checkedPrivacy }}
                >
                  <CheckboxIcon checked={checkedPrivacy} />
                  <Text className="text-sm font-bold text-on-surface">
                    개인정보 처리방침 동의 <Text className="text-primary">(필수)</Text>
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setDetailKey('privacy')}
                  hitSlop={10}
                  accessibilityRole="button"
                  className="active:opacity-80"
                >
                  <Text className="text-2xl text-primary-dim/60">›</Text>
                </Pressable>
              </View>

              <Pressable
                onPress={() => setDetailKey('privacy')}
                className="max-h-24 rounded-xl bg-surface-container-highest/40 p-3 active:opacity-95"
              >
                <Text className="text-[11px] font-medium leading-relaxed text-on-surface-variant">
                  {TERMS_CONTENT.privacy.preview}
                </Text>
              </Pressable>
            </View>

            {/* Optional */}
            <View className="flex-row items-center justify-between rounded-2xl border border-surface-container-high bg-surface-container-lowest p-5">
              <Pressable
                onPress={() => setCheckedMarketing((v) => !v)}
                className="flex-row items-center gap-3"
                accessibilityRole="checkbox"
                accessibilityState={{ checked: checkedMarketing }}
              >
                <CheckboxIcon checked={checkedMarketing} />
                <View className="gap-0.5">
                  <Text className="text-sm font-bold text-on-surface">
                    마케팅 정보 수신 동의{' '}
                    <Text className="font-normal text-outline-variant">(선택)</Text>
                  </Text>
                  <Text className="text-[10px] text-on-surface-variant">
                    교대 근무 팁 및 웰니스 정보를 받아보세요.
                  </Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => setDetailKey('marketing')}
                hitSlop={10}
                accessibilityRole="button"
                className="active:opacity-80"
              >
                <Text className="text-2xl text-primary-dim/60">›</Text>
              </Pressable>
            </View>
          </View>

          {/* Safety message */}
          <View className="mt-10 overflow-hidden rounded-[40px] border border-white/40 bg-primary-container/20 p-7">
            <View className="gap-3">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/60">
                <Text className="text-2xl text-primary">✓</Text>
              </View>
              <View>
                <Text className="font-headline text-sm font-extrabold text-primary-dim">
                  Your data is safe
                </Text>
                <Text className="mt-1 text-[11px] font-medium leading-relaxed text-on-surface-variant">
                  OffMaker는 의료진의 업무 효율과 개인정보 보호를 최우선으로 생각합니다.
                  귀하의 데이터는 안전하게 보호됩니다.
                </Text>
              </View>
            </View>
            <View className="absolute -right-4 -bottom-4 h-32 w-32 rounded-full bg-primary/10" />
            <View className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-secondary/5" />
          </View>
        </View>
      </ScrollView>

      {/* Bottom action area */}
      <View
        className="absolute bottom-0 left-0 w-full rounded-t-[40px] bg-surface/90 px-6 pt-6"
        style={{
          paddingBottom: 24 + Math.max(insets.bottom, 0),
          shadowColor: 'rgba(35,44,81,1)',
          shadowOpacity: 0.06,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: -12 },
          elevation: 10,
        }}
      >
        <Pressable
          onPress={onPressNextButton}
          accessibilityRole="button"
          disabled={!requiredChecked}
          className={`w-full rounded-2xl py-5 ${
            requiredChecked ? 'bg-primary' : 'bg-surface-container-highest'
          } active:opacity-95`}
        >
          <Text
            className={`text-center font-headline text-lg font-bold tracking-tight ${
              requiredChecked ? 'text-on-primary' : 'text-on-surface-variant'
            }`}
          >
            다음 단계로
          </Text>
        </Pressable>

        <View className="mt-4 items-center">
          <View className="flex-row gap-2">
            <View className="h-2 w-2 rounded-full bg-primary" />
            <View className="h-2 w-2 rounded-full bg-surface-container-highest" />
            <View className="h-2 w-2 rounded-full bg-surface-container-highest" />
          </View>
        </View>
      </View>

      {/* Detail modal */}
      <Modal visible={detailKey !== null} transparent animationType="fade" onRequestClose={() => setDetailKey(null)}>
        <View className="flex-1 items-center justify-center bg-black/40 px-6">
          <View className="w-full max-w-md rounded-3xl bg-surface-container-lowest p-6">
            <View className="flex-row items-center justify-between">
              <Text className="font-headline text-base font-extrabold text-on-surface">
                {detail?.title ?? ''}
              </Text>
              <Pressable onPress={() => setDetailKey(null)} hitSlop={10} accessibilityRole="button">
                <Text className="text-2xl text-on-surface-variant">×</Text>
              </Pressable>
            </View>
            <View className="mt-4 max-h-80 rounded-2xl bg-surface-container-high p-4">
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text className="text-[12px] font-medium leading-relaxed text-on-surface-variant">
                  {detail?.body ?? ''}
                </Text>
              </ScrollView>
            </View>
            <Pressable
              onPress={() => setDetailKey(null)}
              className="mt-5 w-full rounded-2xl bg-primary py-4 active:opacity-95"
              accessibilityRole="button"
            >
              <Text className="text-center font-headline text-base font-bold text-on-primary">
                확인
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
});

