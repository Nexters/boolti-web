import { addDays, endOfDay } from 'date-fns';

/** 공연일로부터 결제자와 방문자 정보를 조회할 수 있는 일수 */
export const INFO_RETENTION_DAYS = 30;

/** 공연일 +30일이 끝나는 시각. 이 시각까지 정보를 조회할 수 있다. */
export const getInfoRetentionEndDate = (showDate: string | Date) =>
  endOfDay(addDays(new Date(showDate), INFO_RETENTION_DAYS));

/** 공연일을 읽을 수 없으면 만료로 본다. 개인정보를 잘못 보여주는 쪽보다 숨기는 쪽이 안전하다. */
export const isInfoRetentionExpired = (showDate: string | Date, now: Date = new Date()) => {
  const endDate = getInfoRetentionEndDate(showDate);
  if (Number.isNaN(endDate.getTime())) return true;
  return now > endDate;
};
