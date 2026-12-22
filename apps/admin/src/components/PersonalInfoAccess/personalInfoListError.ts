import { CustomHttpError, PERSONAL_INFO_ERROR_TYPE } from '@boolti/api';
import { useEffect } from 'react';

const HANDLED_ERROR_TYPES: string[] = [
  PERSONAL_INFO_ERROR_TYPE.UNMASK_REQUIRED,
  PERSONAL_INFO_ERROR_TYPE.ACCESS_PERIOD_EXPIRED,
];

/** 결제·방문자 목록이 화면에서 직접 처리하는 오류인지. 나머지는 오류 화면(에러 바운더리)으로 보낸다. */
export const isHandledPersonalInfoError = (error: unknown) =>
  error instanceof CustomHttpError &&
  error.type !== undefined &&
  HANDLED_ERROR_TYPES.includes(error.type);

interface Handlers {
  /** 30분이 지나 서버가 전체 번호를 거절했다 */
  onUnmaskRequired: () => void;
  /** 공연일 +30일이 지나 서버가 조회를 거절했다 */
  onAccessPeriodExpired: () => void;
}

/** 목록 조회 오류 중 해제 만료와 열람 기간 만료를 화면 상태로 바꾼다. */
export const usePersonalInfoListError = (
  error: unknown,
  { onUnmaskRequired, onAccessPeriodExpired }: Handlers,
) => {
  const type = error instanceof CustomHttpError ? error.type : undefined;

  useEffect(() => {
    if (type === PERSONAL_INFO_ERROR_TYPE.UNMASK_REQUIRED) onUnmaskRequired();
    if (type === PERSONAL_INFO_ERROR_TYPE.ACCESS_PERIOD_EXPIRED) onAccessPeriodExpired();
    // 같은 오류로 여러 번 부르지 않도록 오류 객체가 바뀔 때만 본다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);
};
