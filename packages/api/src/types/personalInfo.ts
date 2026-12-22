/** 결제 관리와 방문자 관리의 연락처 마스킹 해제 API. 값은 서버 스펙(2026-12-21, dev 반영)을 따른다. */
export type PersonalInfoTarget = 'PAYMENTS' | 'VISITORS';

export type PaymentUnmaskReason = 'SETTLEMENT' | 'REFUND' | 'ETC';

export type VisitorUnmaskReason = 'ENTRY_CHECK' | 'SHOW_NOTICE' | 'ETC';

export interface PersonalInfoUnmaskRequest {
  target: PersonalInfoTarget;
  reason: PaymentUnmaskReason | VisitorUnmaskReason;
  /** reason 이 ETC 일 때만 보낸다. 6~100자 */
  reasonText: string | null;
  /** 동의 체크박스. 확인창이 체크해야만 보내므로 항상 true 다 */
  agreed: true;
}

export interface PersonalInfoUnmaskResponse {
  /** 한국 시간 yyyy-MM-ddTHH:mm:ss (오프셋 없음). 이 시각부터 서버가 전체 번호를 주지 않는다 */
  expiresAt: string;
}

/** 방문자 목록 각 행의 사전 질문 답변. 답이 없으면 빈 배열이다 */
export interface PreQuestionAnswerValue {
  preQuestionId: number;
  answer: string;
}
