import type {
  PaymentExportReason,
  PaymentExportRequest,
  PaymentUnmaskReason,
  PersonalInfoTarget,
  VisitorExportReason,
  VisitorExportRequest,
  VisitorUnmaskReason,
} from '@boolti/api';

export type PersonalInfoKind = 'visitors' | 'payments';

/** 화면 쪽 이름과 서버 target 값의 대응 */
export const PERSONAL_INFO_TARGET: Record<PersonalInfoKind, PersonalInfoTarget> = {
  visitors: 'VISITORS',
  payments: 'PAYMENTS',
};

export interface ReasonOption<Reason extends string = string> {
  value: Reason;
  label: string;
}

export const ETC_REASON = 'ETC';

/** 확인창 제목. 다이얼로그를 여는 쪽(결제·방문자 페이지)이 같이 쓴다. */
export const DIALOG_TITLE = {
  unmask: '연락처 마스킹 해제',
  download: '명단 다운로드',
} as const;

/**
 * 해제·연장·만료·다운로드 토스트 문구. 피그마 캡처(해상도가 낮음)에서 읽은 값이다.
 * 실패 문구는 피그마에 없어 다운로드 PRD 의 실패 토스트와 같은 말투로 썼다.
 */
export const UNMASK_TOAST = {
  unmasked: '연락처 마스킹을 해제했습니다.',
  extended: '마스킹 해제 유효 시간을 연장했습니다.',
  expired: '마스킹 해제 유효 시간이 만료되었습니다.',
  unmaskFailed: '연락처 마스킹을 해제하지 못했어요. 잠시 후 다시 시도해 주세요.',
  extendFailed: '시간을 연장하지 못했어요. 잠시 후 다시 시도해 주세요.',
} as const;

export const DOWNLOAD_TOAST = {
  done: '명단을 다운로드했습니다.',
  failed: '파일을 만들지 못했어요. 잠시 후 다시 시도해 주세요.',
} as const;

/** '기타' 사유의 최소 글자 수. 피그마 프레임 이름 「사유 6자 이상 입력」 기준 */
export const ETC_REASON_MIN_LENGTH = 6;

/** '기타' 사유의 최대 글자 수. 다운로드 PRD 의 reasonText 제한과 같다 */
export const ETC_REASON_MAX_LENGTH = 100;

export interface AccessReasonValue<Reason extends string = string> {
  reason: Reason | null;
  reasonDetail: string;
}

export const isAccessReasonValid = ({ reason, reasonDetail }: AccessReasonValue) => {
  if (reason === null) return false;
  if (reason !== ETC_REASON) return true;
  const length = reasonDetail.trim().length;
  return length >= ETC_REASON_MIN_LENGTH && length <= ETC_REASON_MAX_LENGTH;
};

interface DownloadConfig<Reason extends string, ConsentVersion extends string> {
  reasons: ReasonOption<Reason>[];
  agreement: string;
  consentVersion: ConsentVersion;
}

/** 명단 다운로드 확인창 본문. 결제·방문자 모두 같다(피그마). */
export const DOWNLOAD_DESCRIPTION =
  '파일에 이름과 연락처 같은 개인정보가 포함됩니다. 공연 운영 목적으로만 사용하고, 공연이 끝나면 파일을 삭제해 주세요.';

/**
 * 명단 다운로드 확인창 설정. 문구는 피그마가 기준이다(기획 확인, 2026-12-15).
 * 사유 값과 동의 문구 버전은 서버 API 계약을 따른다. '공연 관련 안내'는 SHOW_NOTICE 로 확정했다.
 */
export const DOWNLOAD_CONFIG: {
  visitors: DownloadConfig<VisitorExportReason, VisitorExportRequest['consentVersion']>;
  payments: DownloadConfig<PaymentExportReason, PaymentExportRequest['consentVersion']>;
} = {
  visitors: {
    reasons: [
      { value: 'ENTRY_CHECK', label: '방문자 입장 확인' },
      { value: 'SHOW_NOTICE', label: '공연 관련 안내' },
      { value: 'ETC', label: '기타' },
    ],
    agreement:
      '방문자 정보를 공연 운영 목적 외에 사용하지 않고,\n공연 종료 30일 후에는 파일을 삭제할게요.',
    consentVersion: 'visitor-v1',
  },
  payments: {
    reasons: [
      { value: 'SETTLEMENT', label: '정산 확인' },
      { value: 'REFUND', label: '환불 대응' },
      { value: 'ETC', label: '기타' },
    ],
    agreement:
      '결제 정보를 공연 운영 목적 외에 사용하지 않고,\n공연 종료 30일 후에는 파일을 삭제할게요.',
    consentVersion: 'payment-v1',
  },
};

/**
 * 연락처 마스킹 해제 확인창 설정. 문구는 피그마, 사유 값은 서버 해제 API 를 따른다.
 */
export const UNMASK_CONFIG: {
  visitors: { reasons: ReasonOption<VisitorUnmaskReason>[]; agreement: string };
  payments: { reasons: ReasonOption<PaymentUnmaskReason>[]; agreement: string };
} = {
  visitors: {
    reasons: [
      { value: 'ENTRY_CHECK', label: '방문자 입장 확인' },
      { value: 'SHOW_NOTICE', label: '공연 관련 안내' },
      { value: 'ETC', label: '기타' },
    ],
    agreement: '방문자 정보를 공연 운영 목적 외에 사용하지 않을게요.',
  },
  payments: {
    reasons: [
      { value: 'SETTLEMENT', label: '정산 확인' },
      { value: 'REFUND', label: '환불 대응' },
      { value: 'ETC', label: '기타' },
    ],
    agreement: '결제 정보를 공연 운영 목적 외에 사용하지 않을게요.',
  },
};
