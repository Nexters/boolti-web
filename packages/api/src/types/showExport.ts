/** 결제·방문자 정보 다운로드 요청. 값은 결제·방문자 정보 다운로드 PRD 의 서버 API 계약을 따른다. */
export type ShowExportFormat = 'xlsx' | 'csv';

export type ShowExportPhone = 'MASKED' | 'FULL';

/**
 * PRD 의 값은 ENTRY_CHECK, QNA_CHECK, ETC 다. 피그마(최신)의 '공연 관련 안내'에 맞는 서버 값이 없어
 * SHOW_NOTICE 를 임시로 둔다. 서버와 값을 맞춰야 한다.
 */
export type VisitorExportReason = 'ENTRY_CHECK' | 'SHOW_NOTICE' | 'QNA_CHECK' | 'ETC';

export type PaymentExportReason = 'SETTLEMENT' | 'REFUND' | 'ETC';

interface ShowExportRequestBase<Reason extends string, ConsentVersion extends string> {
  format: ShowExportFormat;
  reason: Reason;
  /** reason 이 ETC 일 때만 보낸다. 최대 100자 */
  reasonText: string | null;
  phone: ShowExportPhone;
  /** 동의 문구 버전. 서버 상수와 다르면 400 */
  consentVersion: ConsentVersion;
}

export type VisitorExportRequest = ShowExportRequestBase<VisitorExportReason, 'visitor-v1'>;

export type PaymentExportRequest = ShowExportRequestBase<PaymentExportReason, 'payment-v1'>;

export type ShowExportRequest =
  | ({ kind: 'visitors' } & VisitorExportRequest)
  | ({ kind: 'payments' } & PaymentExportRequest);

export interface ShowExportFile {
  blob: Blob;
  fileName: string;
}
