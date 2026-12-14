export type AccessReason = 'ENTRANCE_CHECK' | 'SHOW_NOTICE' | 'ETC';

export const ACCESS_REASON_OPTIONS: Array<{ value: AccessReason; label: string }> = [
  { value: 'ENTRANCE_CHECK', label: '방문자 입장 확인' },
  { value: 'SHOW_NOTICE', label: '공연 관련 안내' },
  { value: 'ETC', label: '기타' },
];

/** '기타' 사유를 직접 입력할 때 필요한 최소 글자 수. 피그마 프레임 이름 「사유 6자 이상 입력」 기준 */
export const ETC_REASON_MIN_LENGTH = 6;

/** 마스킹 해제가 유지되는 시간 */
export const UNMASK_DURATION_MS = 30 * 60 * 1000;

export interface AccessReasonValue {
  reason: AccessReason | null;
  reasonDetail: string;
}

export const isAccessReasonValid = ({ reason, reasonDetail }: AccessReasonValue) => {
  if (reason === null) return false;
  if (reason !== 'ETC') return true;
  return reasonDetail.trim().length >= ETC_REASON_MIN_LENGTH;
};
