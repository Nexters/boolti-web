import type {
  PaymentExportReason,
  PaymentExportRequest,
  VisitorExportReason,
  VisitorExportRequest,
} from '@boolti/api';

export type PersonalInfoKind = 'visitors' | 'payments';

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

/** '기타' 사유의 최소 글자 수. 피그마 프레임 이름 「사유 6자 이상 입력」 기준 */
export const ETC_REASON_MIN_LENGTH = 6;

/** '기타' 사유의 최대 글자 수. 다운로드 PRD 의 reasonText 제한과 같다 */
export const ETC_REASON_MAX_LENGTH = 100;

/** 마스킹 해제가 유지되는 시간 */
export const UNMASK_DURATION_MS = 30 * 60 * 1000;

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
 * 사유 값과 동의 문구 버전은 PRD 의 서버 API 계약을 따르되,
 * 피그마에만 있는 사유(공연 관련 안내)는 서버 값이 정해지지 않아 임시 값이다.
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
 * 연락처 마스킹 해제 확인창 설정. 문구는 피그마 기준이다.
 * 해제 기록 API 가 아직 없어서 사유 값은 임시다. API 가 정해지면 맞춘다.
 */
export const UNMASK_CONFIG: Record<
  PersonalInfoKind,
  { reasons: ReasonOption[]; agreement: string }
> = {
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
