import { describe, expect, it } from 'vitest';

import { getInfoRetentionEndDate, isInfoRetentionExpired } from './infoRetention';

describe('getInfoRetentionEndDate', () => {
  it('공연일 +30일의 하루 끝을 돌려준다', () => {
    const end = getInfoRetentionEndDate(new Date(2026, 0, 1, 19, 0));
    expect(end).toEqual(new Date(2026, 0, 31, 23, 59, 59, 999));
  });
});

describe('isInfoRetentionExpired', () => {
  const showDate = new Date(2026, 0, 1, 19, 0);

  it('공연일 +30일 당일까지는 만료되지 않는다', () => {
    expect(isInfoRetentionExpired(showDate, new Date(2026, 0, 31, 23, 59))).toBe(false);
  });

  it('공연일 +31일부터 만료된다', () => {
    expect(isInfoRetentionExpired(showDate, new Date(2026, 1, 1, 0, 0))).toBe(true);
  });

  it('공연 전에는 만료되지 않는다', () => {
    expect(isInfoRetentionExpired(showDate, new Date(2025, 11, 1))).toBe(false);
  });

  it('공연일을 읽을 수 없으면 만료로 본다', () => {
    expect(isInfoRetentionExpired('invalid-date')).toBe(true);
  });
});
