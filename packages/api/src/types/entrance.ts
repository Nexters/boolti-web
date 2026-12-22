import { PageResponse, TicketType } from './common';
import { PreQuestionAnswerValue } from './personalInfo';

export interface EntranceResponse {
  /** 티켓 ID */
  ticketId: number;
  /** 티켓 타입 */
  ticketType: TicketType;
  /** 티켓 이름 */
  ticketName: string;
  /** 방문자 이름 */
  reservationName: string;
  /** 방문자 연락처 */
  reservationPhoneNumber: string;
  /** 입장 여부 */
  entered: boolean;
  /** 입장 시각 */
  enteredAt: string;
  /** CS용(유저용) 티켓 ID */
  csTicketId: string;
  /** 사전 질문 답변. 답이 없으면 빈 배열 */
  preQuestionAnswers: PreQuestionAnswerValue[];
}

export type PageEntranceResponse = PageResponse<EntranceResponse>;

export interface EntranceSummaryResponse {
  notEnteredTicketCount: number;
  enteredTicketCount: number;
  totalTicketCount: number;
}

export interface EntranceInfoResponse {
  /** 관리자 입장 코드 */
  managerCode: string;
}
