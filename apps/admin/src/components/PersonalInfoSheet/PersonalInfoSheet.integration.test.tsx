// @vitest-environment jsdom
// 모바일 결제·방문자 정보 바텀시트 검증(피그마)
// 1) 결제 시트: 완료는 티켓 번호와 결제 일시, 선물 미등록은 안내 문구, 취소는 방문자 정보를 빼고 취소 금액·일시
// 2) 방문자 시트: 미방문 문구, 사전 질문 순서대로 답변과 '작성한 내용이 없어요', 질문이 없으면 답변 영역 없음
// 3) 연락처 ⓘ 를 누르면 PC 안내 말풍선이 열린다
import { ThemeProvider } from '@emotion/react';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import breakpoint from '@boolti/ui/src/systems/breakpoint';
import palette from '@boolti/ui/src/systems/palette';
import typo from '@boolti/ui/src/systems/typo';
import type { ReservationWithTicketsResponse } from '@boolti/api';
import type { TicketWithReservationResponse } from '@boolti/api/src/types/adminTicket';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@boolti/ui', () => ({ mq_lg: '@media (min-width: 1024px)' }));

import PaymentInfoSheet from './PaymentInfoSheet';
import { PHONE_HELP_TEXT } from './PersonalInfoSheet';
import VisitorInfoSheet from './VisitorInfoSheet';

const renderWithTheme = (ui: React.ReactElement) =>
  render(<ThemeProvider theme={{ palette, typo, breakpoint }}>{ui}</ThemeProvider>);

const salesTicketType = {
  id: 1,
  ticketType: 'SALE' as const,
  ticketName: '일반 불티 티켓',
  price: 10000,
};

const reservation = (
  overrides: Partial<ReservationWithTicketsResponse> = {},
): ReservationWithTicketsResponse => ({
  reservationId: 1,
  csReservationId: 1001,
  paymentManagementStatus: 'COMPLETE',
  salesTicketType,
  tickets: [
    { ticketId: 1, csTicketId: 'T501', createdAt: '2026-11-10T10:00:00' },
    { ticketId: 2, csTicketId: 'T502', createdAt: '2026-11-10T10:00:00' },
  ],
  paymentInfo: { payerName: '김결제', payerPhoneNumber: '010-****-5678', means: 'CARD' },
  createdAt: '2026-11-10T10:00:00',
  modifiedAt: '2026-11-10T10:00:00',
  reservationHolderDetail: { name: '이방문', phoneNumber: '010-****-1234' },
  ...overrides,
});

const rowValue = (label: string) =>
  screen.getByText(label, { selector: 'dt' }).nextElementSibling?.textContent;

afterEach(cleanup);

describe('PaymentInfoSheet', () => {
  it('결제 완료는 결제자·방문자와 티켓 번호, 결제 금액·일시를 보여 준다', () => {
    renderWithTheme(
      <PaymentInfoSheet reservation={reservation()} status="COMPLETE" onClose={vi.fn()} />,
    );

    expect(rowValue('결제자 연락처')).toBe('010-****-5678');
    expect(rowValue('방문자명')).toBe('이방문');
    expect(rowValue('티켓 매수')).toBe('2매');
    expect(rowValue('티켓 번호')).toBe('T501T502');
    expect(rowValue('결제 금액')).toBe('20,000원');
    expect(rowValue('결제 일시')).toBe('2026.11.10 10:00');
  });

  it('선물이 등록되지 않은 대기 결제는 티켓 번호 없이 안내 문구를 보여 준다', () => {
    renderWithTheme(
      <PaymentInfoSheet
        reservation={reservation({
          gift: { id: 1, done: false, createdAt: '2026-11-10T10:00:00' },
        })}
        status="WAIT"
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByText('티켓 번호')).toBeNull();
    expect(rowValue('결제 일시')).toBe('아직 선물이 등록되지 않았습니다.');
  });

  it('취소 결제는 방문자 정보를 빼고 취소 금액과 취소 일시를 보여 준다', () => {
    renderWithTheme(
      <PaymentInfoSheet
        reservation={reservation({
          cancelInfo: {
            cancelReason: '단순 변심',
            cancelRequestAt: '2026-11-11T10:00:00',
            canceledAt: '2026-11-11T12:00:00',
          },
        })}
        status="CANCEL"
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByText('방문자명')).toBeNull();
    expect(rowValue('취소 금액')).toBe('20,000원');
    expect(rowValue('취소 일시')).toBe('2026.11.11 12:00');
  });

  it('닫기와 바깥을 누르면 닫는다', () => {
    const onClose = vi.fn();
    renderWithTheme(
      <PaymentInfoSheet reservation={reservation()} status="COMPLETE" onClose={onClose} />,
    );

    fireEvent.click(screen.getByRole('button', { name: '닫기' }));
    fireEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('연락처 ⓘ 를 누르면 PC 안내 말풍선이 열린다', () => {
    renderWithTheme(
      <PaymentInfoSheet reservation={reservation()} status="COMPLETE" onClose={vi.fn()} />,
    );

    expect(screen.queryByRole('tooltip')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '결제자 연락처 안내' }));
    expect(screen.getByRole('tooltip').textContent).toBe(PHONE_HELP_TEXT);
  });
});

describe('VisitorInfoSheet', () => {
  const ticket: TicketWithReservationResponse = {
    id: 7,
    csTicketId: 'T700',
    reservation: {
      id: 1,
      csReservationId: 1001,
      reservationHolder: { name: '이방문', phoneNumber: '010-****-1234' },
    },
    salesTicketType,
    createdAt: '2026-11-10T10:00:00',
    preQuestionAnswers: [{ preQuestionId: 32, answer: '친구 추천' }],
  };
  const preQuestions = [
    { id: 31, question: '바라는 점이 있나요?', isRequired: true, sequence: 1 },
    {
      id: 32,
      question: '어떻게 알게 되셨나요?',
      description: '자유롭게 적어 주세요',
      isRequired: false,
      sequence: 2,
    },
  ];

  it('미방문이면 안내 문구를, 사전 질문은 순서대로 답변을 보여 준다', () => {
    renderWithTheme(
      <VisitorInfoSheet ticket={ticket} preQuestions={preQuestions} onClose={vi.fn()} />,
    );

    expect(rowValue('방문 일시')).toBe('아직 방문하지 않았습니다.');
    const answers = within(screen.getByRole('region', { name: '사전 질문 답변' }));
    expect(answers.getByText('바라는 점이 있나요?').textContent).toBe('바라는 점이 있나요?*');
    expect(answers.getByText('작성한 내용이 없어요')).toBeTruthy();
    expect(answers.getByText('자유롭게 적어 주세요')).toBeTruthy();
    expect(answers.getByText('친구 추천')).toBeTruthy();
  });

  it('공연에 사전 질문이 없으면 답변 영역을 그리지 않는다', () => {
    renderWithTheme(
      <VisitorInfoSheet
        ticket={{ ...ticket, usedAt: '2026-12-01T18:30:00' }}
        preQuestions={[]}
        onClose={vi.fn()}
      />,
    );

    expect(rowValue('방문 일시')).toBe('2026.12.01 18:30');
    expect(screen.queryByText('사전 질문 답변')).toBeNull();
  });
});
