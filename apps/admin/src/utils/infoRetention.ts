/** 공연일로부터 결제자와 방문자 정보를 조회할 수 있는 일수 */
export const INFO_RETENTION_DAYS = 30;

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 공연일 +30일째 되는 날의 23:59:59.999(한국 시간). 이 시각까지 정보를 조회할 수 있다.
 * PRD 기준이라 사용자의 브라우저 시간대와 관계없이 한국 날짜로 자른다.
 * 예: 공연일이 12월 1일이면 12월 31일 23:59:59 까지.
 */
export const getInfoRetentionEndDate = (showDate: string | Date) => {
  const showTime = new Date(showDate).getTime();
  const kstDayStart = Math.floor((showTime + KST_OFFSET_MS) / DAY_MS) * DAY_MS - KST_OFFSET_MS;
  return new Date(kstDayStart + (INFO_RETENTION_DAYS + 1) * DAY_MS - 1);
};

/** 공연일을 읽을 수 없으면 만료로 본다. 개인정보를 잘못 보여주는 쪽보다 숨기는 쪽이 안전하다. */
export const isInfoRetentionExpired = (showDate: string | Date, now: Date = new Date()) => {
  const endDate = getInfoRetentionEndDate(showDate);
  if (Number.isNaN(endDate.getTime())) return true;
  return now > endDate;
};
