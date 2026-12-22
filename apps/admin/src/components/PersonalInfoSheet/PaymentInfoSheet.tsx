import { ReservationWithTicketsResponse, TicketStatus } from '@boolti/api';
import { format } from 'date-fns';

import PersonalInfoSheet, { InfoRow, PhoneRow } from './PersonalInfoSheet';
import Styled from './PersonalInfoSheet.styles';

const TICKET_TYPE_LABEL = { SALE: '일반 티켓', INVITE: '초청 티켓' } as const;

interface Props {
  reservation: ReservationWithTicketsResponse;
  status: TicketStatus;
  onClose: () => void;
}

/** 모바일 결제 관리의 결제 정보 바텀시트. 표시 규칙은 PC 결제 표(ReservationTable)와 같다. */
const PaymentInfoSheet = ({ reservation, status, onClose }: Props) => {
  const { paymentInfo, reservationHolderDetail, salesTicketType, tickets, cancelInfo, gift } =
    reservation;
  const isCanceled = status === 'CANCEL';
  const amount = (salesTicketType?.price ?? 0) * tickets.length;

  const dateValue = (() => {
    if (isCanceled && cancelInfo) return format(cancelInfo.canceledAt, 'yyyy.MM.dd HH:mm');
    if (gift && !gift.done) {
      return <Styled.DisabledText>아직 선물이 등록되지 않았습니다.</Styled.DisabledText>;
    }
    return format(reservation.createdAt, 'yyyy.MM.dd HH:mm');
  })();

  return (
    <PersonalInfoSheet title="결제 정보" onClose={onClose}>
      <Styled.Section>
        <InfoRow label="결제자명">{paymentInfo?.payerName || '-'}</InfoRow>
        <PhoneRow label="결제자 연락처" phoneNumber={paymentInfo?.payerPhoneNumber} />
      </Styled.Section>
      {/* 취소된 결제는 방문자 정보를 보여 주지 않는다(피그마) */}
      {!isCanceled && (
        <Styled.Section>
          <InfoRow label="방문자명">{reservationHolderDetail?.name || '-'}</InfoRow>
          <PhoneRow label="방문자 연락처" phoneNumber={reservationHolderDetail?.phoneNumber} />
        </Styled.Section>
      )}
      <Styled.Section>
        <InfoRow label="주문 번호">{reservation.csReservationId}</InfoRow>
        <InfoRow label="티켓 종류">
          {salesTicketType ? TICKET_TYPE_LABEL[salesTicketType.ticketType] : '-'}
        </InfoRow>
        <InfoRow label="티켓명">{salesTicketType?.ticketName ?? '-'}</InfoRow>
        <InfoRow label="티켓 매수">{tickets.length}매</InfoRow>
        {status === 'COMPLETE' && (
          <InfoRow label="티켓 번호">
            {tickets.map(({ ticketId, csTicketId }) => (
              <span key={ticketId}>{csTicketId}</span>
            ))}
          </InfoRow>
        )}
        <InfoRow label={isCanceled ? '취소 금액' : '결제 금액'}>
          {amount.toLocaleString()}원
        </InfoRow>
        <InfoRow label={isCanceled ? '취소 일시' : '결제 일시'}>{dateValue}</InfoRow>
      </Styled.Section>
    </PersonalInfoSheet>
  );
};

export default PaymentInfoSheet;
