/**
 * 개인정보 조회 API 의 403 오류 종류. 서버는 오류 본문의 type 으로 구분한다.
 * PERSONAL_INFO_UNMASK_REQUIRED: 해제 기록 없이 unmasked=true 로 조회하거나 연장했다(30분이 지났다).
 * ACCESS_PERIOD_EXPIRED: 공연일 +30일이 지나 결제·방문자 정보를 볼 수 없다.
 * SHOW_HOST_ACCESS_DENIED: 도우미처럼 이 기능을 쓸 권한이 없다.
 */
export const PERSONAL_INFO_ERROR_TYPE = {
  UNMASK_REQUIRED: 'PERSONAL_INFO_UNMASK_REQUIRED',
  ACCESS_PERIOD_EXPIRED: 'ACCESS_PERIOD_EXPIRED',
  HOST_ACCESS_DENIED: 'SHOW_HOST_ACCESS_DENIED',
} as const;
