import { describe, expect, it } from 'vitest';

import { formatPhoneNumber, maskPhoneNumber } from './format';

describe('formatPhoneNumber', () => {
  it('+82 국제번호 형식을 포맷한다', () => {
    expect(formatPhoneNumber('821012341234')).toBe('+82-10-1234-1234');
    expect(formatPhoneNumber('82212345678')).toBe('+82-2-1234-5678');
  });

  it('대표번호(15xx) 형식을 포맷한다', () => {
    expect(formatPhoneNumber('15881234')).toBe('1588-1234');
  });

  it('국내 전화번호 형식을 포맷한다', () => {
    expect(formatPhoneNumber('0212345678')).toBe('02-1234-5678');
    expect(formatPhoneNumber('01012341234')).toBe('010-1234-1234');
    expect(formatPhoneNumber('0311234567')).toBe('031-123-4567');
  });

  it('0504, 0505 번호를 포맷한다', () => {
    expect(formatPhoneNumber('050512341234')).toBe('0505-1234-1234');
    expect(formatPhoneNumber('050412345678')).toBe('0504-1234-5678');
  });

  it('이미 하이픈이 포함된 값은 원본 문자열을 유지한다', () => {
    expect(formatPhoneNumber('010-1234-5678')).toBe('010-1234-5678');
  });

  it('짧은 입력도 가능한 형태로 안전하게 포맷한다', () => {
    expect(formatPhoneNumber('0101234')).toBe('010-1234');
  });
});

describe('maskPhoneNumber', () => {
  it('휴대폰 번호의 가운데 자리를 가린다', () => {
    expect(maskPhoneNumber('01012345678')).toBe('010-****-5678');
    expect(maskPhoneNumber('0311234567')).toBe('031-***-4567');
  });

  it('050 안심번호의 가운데 자리를 가린다', () => {
    expect(maskPhoneNumber('050412345678')).toBe('0504-****-5678');
  });

  it('국제번호는 마지막 앞자리만 가린다', () => {
    expect(maskPhoneNumber('821012345678')).toBe('+82-10-****-5678');
  });

  it('가운데 자리가 없는 대표번호는 그대로 둔다', () => {
    expect(maskPhoneNumber('15881234')).toBe('1588-1234');
  });

  it('하이픈, 공백, + 가 섞여 있어도 숫자만 보고 가린다', () => {
    expect(maskPhoneNumber('010-1234-5678')).toBe('010-****-5678');
    expect(maskPhoneNumber('01012345678 ')).toBe('010-****-5678');
    expect(maskPhoneNumber('+821012345678')).toBe('+82-10-****-5678');
  });

  it('형식을 알 수 없는 번호는 앞쪽 4자리 이상을 가린다', () => {
    expect(maskPhoneNumber('0101234')).toBe('****234');
    expect(maskPhoneNumber('010123')).toBe('****23');
    expect(maskPhoneNumber('1234')).toBe('****');
  });

  it('빈 값은 빈 값으로 둔다', () => {
    expect(maskPhoneNumber('')).toBe('');
  });
});
