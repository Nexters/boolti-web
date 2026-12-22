/** 결제·방문자 정보 다운로드 요청. 값은 결제·방문자 정보 다운로드 PRD 의 서버 API 계약을 따른다. */
export type ShowExportFormat = 'xlsx' | 'csv';

export type ShowExportPhone = 'MASKED' | 'FULL';

/** 방문자 사유. 피그마 기준으로 QNA_CHECK 를 빼고 '공연 관련 안내'(SHOW_NOTICE)를 넣었다(기획·서버 확정). */
export type VisitorExportReason = 'ENTRY_CHECK' | 'SHOW_NOTICE' | 'ETC';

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
