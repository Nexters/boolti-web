/** 결제·방문자 목록 조회 옵션. 열람 기간이 지나면 끄고, 해제 오류는 화면이 직접 처리한다. */
export interface PersonalInfoQueryOptions {
  /** true 면 전체 번호를 요청한다. 30분 안 해제 기록이 없으면 서버가 403 을 준다 */
  unmasked?: boolean;
  enabled?: boolean;
  useErrorBoundary?: boolean | ((error: unknown) => boolean);
}
