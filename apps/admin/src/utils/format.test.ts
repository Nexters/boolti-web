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
  it('11자리 010 번호는 가운데 4자리를 가린다', () => {
    expect(maskPhoneNumber('01012345678')).toBe('010-****-5678');
  });

  it('하이픈, 공백, + 가 섞여 있어도 숫자만 보고 가린다', () => {
    expect(maskPhoneNumber('010-1234-5678')).toBe('010-****-5678');
    expect(maskPhoneNumber('01012345678 ')).toBe('010-****-5678');
  });

  it('010 이 아닌 번호는 끝 4자리만 남기고 숫자를 모두 가린다', () => {
    expect(maskPhoneNumber('0311234567')).toBe('***-***-4567');
    expect(maskPhoneNumber('050412345678')).toBe('****-****-5678');
    expect(maskPhoneNumber('+821012345678')).toBe('+**-**-****-5678');
    expect(maskPhoneNumber('15881234')).toBe('****-1234');
  });

  it('자릿수가 맞지 않는 번호도 끝 4자리만 남기고, 4자리 이하는 모두 가린다', () => {
    expect(maskPhoneNumber('0101234')).toBe('***-1234');
    expect(maskPhoneNumber('1234')).toBe('****');
  });

  it('빈 값은 빈 값으로 둔다', () => {
    expect(maskPhoneNumber('')).toBe('');
  });

  it('전각 숫자도 숫자로 읽어 가린다', () => {
    expect(maskPhoneNumber('０１０１２３４５６７８')).toBe('010-****-5678');
  });

  it('숫자로 읽을 수 없는 값은 전부 가린다', () => {
    expect(maskPhoneNumber('abc')).toBe('***');
    expect(maskPhoneNumber('١٢٣٤٥٦٧٨٩٠١')).toBe('***********');
  });
});
