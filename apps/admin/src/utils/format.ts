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
 * 연락처의 가운데 자리를 가린다. 010-1234-5678 은 010-****-5678 이 된다.
 * 가운데 자리가 없는 대표번호(1588-1234)는 그대로 둔다.
 * 형식을 알 수 없는 번호는 적어도 앞쪽 4자리를 가리고 끝의 최대 4자리만 남긴다. 모양을 모를 때 번호가 드러나지 않게 하기 위해서다.
 */
export const maskPhoneNumber = (phoneNumber: string) => {
  const digits = phoneNumber.replace(/\D/g, '');

  if (digits === '') {
    return phoneNumber.trim();
  }

  const parts = formatPhoneNumber(digits).split('-');

  if (parts.length >= 3) {
    const middleIndex = parts.length - 2;
    parts[middleIndex] = '*'.repeat(parts[middleIndex].length);
    return parts.join('-');
  }

  if (/^1\d{3}\d{4}$/.test(digits)) {
    return parts.join('-');
  }

  const visibleLength = Math.min(4, Math.max(digits.length - 4, 0));
  return '*'.repeat(digits.length - visibleLength) + digits.slice(digits.length - visibleLength);
};
