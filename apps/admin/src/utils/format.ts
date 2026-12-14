export const formatPhoneNumber = (phoneNumber: string) => {
  const joinPhoneParts = (...parts: Array<string | undefined>) => parts.filter(Boolean).join('-');

  if (phoneNumber.indexOf('82') == 0) {
    // +82
    const match = phoneNumber.match(/(^82)(2|\d{2})(\d+)?(\d{4})$/);

    if (!match) {
      return phoneNumber;
    }

    return `+${joinPhoneParts(match[1], match[2], match[3], match[4])}`;
  } else if (phoneNumber.indexOf('1') == 0) {
    // 1588, 1566, 1677, ...
    const match = phoneNumber.match(/(^1\d{3})(\d{4})$/);

    if (!match) {
      return phoneNumber;
    }

    return joinPhoneParts(match[1], match[2]);
  }
  // 02/0504/0505/010/011/031
  const match = phoneNumber.match(/(^02|^0504|^0505|^0\d{2})(\d+)?(\d{4})$/);

  if (!match) {
    return phoneNumber;
  }

  return joinPhoneParts(match[1], match[2], match[3]);
};

/**
 * 연락처를 가린다. 규칙은 결제·방문자 정보 다운로드 PRD 와 같다.
 * - 11자리 010 번호는 가운데 4자리를 가린다. 01012345678 은 010-****-5678 이 된다.
 * - 그 밖의 번호(해외 번호, 자릿수가 다른 번호)는 끝 4자리만 남기고 나머지 숫자를 모두 가린다.
 */
export const maskPhoneNumber = (phoneNumber: string) => {
  // 전각 숫자(０-９) 같은 입력도 숫자로 읽도록 먼저 정규화한다.
  const normalized = phoneNumber.normalize('NFKC').trim();
  const digits = normalized.replace(/\D/g, '');

  if (digits === '') {
    // 숫자로 읽을 수 없는 값은 모양을 모르므로 전부 가린다.
    return normalized.replace(/\S/g, '*');
  }

  if (/^010\d{8}$/.test(digits)) {
    return `010-****-${digits.slice(7)}`;
  }

  const formatted = formatPhoneNumber(digits);
  let digitsToKeep = Math.min(4, digits.length);
  let digitsToMask = digits.length - digitsToKeep;

  return formatted.replace(/\d/g, (digit) => {
    if (digitsToMask > 0) {
      digitsToMask -= 1;
      return '*';
    }
    digitsToKeep -= 1;
    return digit;
  });
};
