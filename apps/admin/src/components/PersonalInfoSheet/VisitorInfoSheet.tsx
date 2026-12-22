import type { PreQuestionItem } from '@boolti/api';
import { TicketWithReservationResponse } from '@boolti/api/src/types/adminTicket';
import { format } from 'date-fns';

import AnswerStyled from '~/components/ShowPreQuestion/ResponseTab/ResponseTab.styles';

import PersonalInfoSheet, { InfoRow, PhoneRow } from './PersonalInfoSheet';
import Styled from './PersonalInfoSheet.styles';

interface Props {
  ticket: TicketWithReservationResponse;
  /** 공연의 사전 질문(순서대로). 없으면 답변 영역을 그리지 않는다 */
  preQuestions: PreQuestionItem[];
  onClose: () => void;
}

/** 모바일 방문자 관리의 방문자 정보 바텀시트. 모바일은 사전 질문 답변을 항상 보여 준다(피그마). */
const VisitorInfoSheet = ({ ticket, preQuestions, onClose }: Props) => {
  const { reservationHolder } = ticket.reservation;

  return (
    <PersonalInfoSheet title="방문자 정보" onClose={onClose}>
      <Styled.Section>
        <InfoRow label="방문자명">{reservationHolder.name || '-'}</InfoRow>
        <PhoneRow label="연락처" phoneNumber={reservationHolder.phoneNumber} />
        <InfoRow label="티켓 번호">{ticket.csTicketId}</InfoRow>
        <InfoRow label="티켓 종류">
          {ticket.salesTicketType.ticketType === 'INVITE' ? '초청티켓' : '일반티켓'}
        </InfoRow>
        <InfoRow label="티켓명">{ticket.salesTicketType.ticketName}</InfoRow>
        <InfoRow label="방문 일시">
          {ticket.usedAt ? (
            format(ticket.usedAt, 'yyyy.MM.dd HH:mm')
          ) : (
            <Styled.DisabledText>아직 방문하지 않았습니다.</Styled.DisabledText>
          )}
        </InfoRow>
      </Styled.Section>
      {preQuestions.length > 0 && (
        <Styled.AnswerSection aria-label="사전 질문 답변">
          <Styled.AnswerSectionTitle>사전 질문 답변</Styled.AnswerSectionTitle>
          {preQuestions.map(({ id, question, description, isRequired }) => {
            const answer = ticket.preQuestionAnswers?.find(
              ({ preQuestionId }) => preQuestionId === id,
            )?.answer;
            return (
              <AnswerStyled.MobileAnswerCard key={id}>
                <AnswerStyled.MobileAnswerCardHeader>
                  <AnswerStyled.MobileAnswerCardTitle>
                    {question}
                    {isRequired && <AnswerStyled.RequiredMark>*</AnswerStyled.RequiredMark>}
                  </AnswerStyled.MobileAnswerCardTitle>
                  {description && (
                    <AnswerStyled.MobileAnswerCardDescription>
                      {description}
                    </AnswerStyled.MobileAnswerCardDescription>
                  )}
                </AnswerStyled.MobileAnswerCardHeader>
                <AnswerStyled.MobileAnswerCardContent isEmpty={!answer}>
                  {answer || '작성한 내용이 없어요'}
                </AnswerStyled.MobileAnswerCardContent>
              </AnswerStyled.MobileAnswerCard>
            );
          })}
        </Styled.AnswerSection>
      )}
    </PersonalInfoSheet>
  );
};

export default VisitorInfoSheet;
