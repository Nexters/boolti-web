import { parseKstDateTime } from '@boolti/api';

export interface PersonalInfoAccess {
  /** 열람 기간이 지나 결제·방문자 정보를 보여 주지 않는다 */
  isExpired: boolean;
  /** 배너에 쓰는 마감 날짜(한국 날짜, yyyy.MM.dd). 마감이 없으면 null */
  untilLabel: string | null;
}

/**
 * 서버가 내려준 열람 마감 시각(personalInfoAccessibleUntil)으로 열람 가능 여부를 정한다.
 * 값이 없으면(공연일 없음) 서버도 막지 않으므로 배너와 차단을 모두 뺀다.
 * 값을 읽을 수 없으면 개인정보를 잘못 보여주는 쪽보다 숨기는 쪽이 안전해서 만료로 본다.
 */
export const getPersonalInfoAccess = (
  accessibleUntil: string | null | undefined,
  now: Date = new Date(),
): PersonalInfoAccess => {
  if (!accessibleUntil) return { isExpired: false, untilLabel: null };

  const untilDate = parseKstDateTime(accessibleUntil);
  if (!untilDate) return { isExpired: true, untilLabel: null };

  // 서버 값이 이미 한국 시간이라 날짜 부분을 그대로 쓴다. 브라우저 시간대로 다시 바꾸면 날짜가 밀린다.
  const untilLabel = accessibleUntil.slice(0, 10).replace(/-/g, '.');
  return { isExpired: now.getTime() > untilDate.getTime(), untilLabel };
};
