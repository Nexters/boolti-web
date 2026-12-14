import { describe, expect, it } from 'vitest';

import { getInfoRetentionEndDate, isInfoRetentionExpired } from './infoRetention';

describe('getInfoRetentionEndDate', () => {
  it('공연일 +30일째의 한국 시간 23:59:59.999 를 돌려준다', () => {
    const end = getInfoRetentionEndDate('2026-12-01T19:00:00+09:00');
    expect(end.toISOString()).toBe('2026-12-31T14:59:59.999Z');
  });

  it('한국 시간으로 자정 직후인 공연도 한국 날짜를 기준으로 한다', () => {
    // UTC 로는 11월 30일이지만 한국 시간으로는 12월 1일 00:30 이다.
    const end = getInfoRetentionEndDate('2026-11-30T15:30:00Z');
    expect(end.toISOString()).toBe('2026-12-31T14:59:59.999Z');
  });
});

describe('isInfoRetentionExpired', () => {
  const showDate = '2026-12-01T19:00:00+09:00';

  it('공연일 +30일째 23:59:59(한국 시간)까지는 만료되지 않는다', () => {
    expect(isInfoRetentionExpired(showDate, new Date('2026-12-31T23:59:59+09:00'))).toBe(false);
  });

  it('그다음 날 0시(한국 시간)부터 만료된다', () => {
    expect(isInfoRetentionExpired(showDate, new Date('2027-01-01T00:00:00+09:00'))).toBe(true);
  });

  it('공연 전에는 만료되지 않는다', () => {
    expect(isInfoRetentionExpired(showDate, new Date('2026-11-01T00:00:00+09:00'))).toBe(false);
  });

  it('공연일을 읽을 수 없으면 만료로 본다', () => {
    expect(isInfoRetentionExpired('invalid-date')).toBe(true);
  });
});
