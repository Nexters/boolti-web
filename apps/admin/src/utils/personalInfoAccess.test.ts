// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';

import { getPersonalInfoAccess } from './personalInfoAccess';

describe('getPersonalInfoAccess', () => {
  const until = '2026-12-31T23:59:59';

  it('마감 시각 전에는 열람할 수 있고 배너 날짜를 한국 날짜로 준다', () => {
    expect(getPersonalInfoAccess(until, new Date('2026-12-31T23:59:58+09:00'))).toEqual({
      isExpired: false,
      untilLabel: '2026.12.31',
    });
  });

  it('마감 시각을 한국 시간으로 읽는다', () => {
    // 한국 시간 2027-01-01 00:00:00 은 UTC 2026-12-31 15:00:00 이다.
    expect(getPersonalInfoAccess(until, new Date('2026-12-31T15:00:00Z')).isExpired).toBe(true);
    expect(getPersonalInfoAccess(until, new Date('2026-12-31T14:59:58Z')).isExpired).toBe(false);
  });

  it('마감 값이 없으면 막지 않고 배너도 없다', () => {
    expect(getPersonalInfoAccess(null)).toEqual({ isExpired: false, untilLabel: null });
    expect(getPersonalInfoAccess(undefined)).toEqual({ isExpired: false, untilLabel: null });
  });

  it('읽을 수 없는 값이면 만료로 본다', () => {
    expect(getPersonalInfoAccess('not-a-date').isExpired).toBe(true);
  });
});
