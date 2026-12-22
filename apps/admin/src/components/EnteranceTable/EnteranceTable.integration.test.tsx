// @vitest-environment jsdom
// 통합 테스트 목적:
// 1) EnteranceTable에서 연락처가 formatPhoneNumber 결과로 렌더링되는지 검증
// 2) 검색어가 boldText를 통해 <strong> 하이라이트로 렌더링되는지 검증
// 3) 사전 질문을 넘기면 방문 일시 대신 질문별 답변 열이 붙고, 답이 없으면 '-' 인지 검증
import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import EnteranceTable from './index';

type EnteranceRow = React.ComponentProps<typeof EnteranceTable>['data'][number];

vi.mock('@boolti/ui', () => ({
  Button: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
    <button type={props.type ?? 'button'} {...props} />
  ),
}));

vi.mock('./EnteranceTable.styles', () => ({
  default: {
    Container: (props: React.HTMLAttributes<HTMLTableElement>) => <table {...props} />,
    HeaderRow: (props: React.HTMLAttributes<HTMLTableRowElement>) => <tr {...props} />,
    HeaderItem: (props: React.ThHTMLAttributes<HTMLTableCellElement>) => <th {...props} />,
    Row: (props: React.HTMLAttributes<HTMLTableRowElement>) => <tr {...props} />,
    Item: (props: React.TdHTMLAttributes<HTMLTableCellElement>) => <td {...props} />,
    Empty: (props: React.HTMLAttributes<HTMLTableCellElement>) => <td {...props} />,
    ResetButton: (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button type={props.type ?? 'button'} {...props} />
    ),
    DisabledText: (props: React.HTMLAttributes<HTMLSpanElement>) => <span {...props} />,
    SearchResult: (props: React.HTMLAttributes<HTMLSpanElement>) => <span {...props} />,
    EllipsisText: (props: React.HTMLAttributes<HTMLSpanElement>) => <span {...props} />,
  },
}));

const baseRow: EnteranceRow = {
  id: 1,
  csTicketId: 'T-100',
  reservation: {
    id: 10,
    csReservationId: 22,
    reservationHolder: { name: '홍길동', phoneNumber: '010-****-5678' },
  },
  salesTicketType: { id: 7, ticketType: 'SALE', ticketName: '일반석', price: 10000 },
  createdAt: '2026-05-01T10:00:00',
  usedAt: '2026-05-01T11:00:00',
};

const preQuestions = [
  { id: 31, question: '바라는 점이 있나요?', isRequired: true, sequence: 1 },
  { id: 32, question: '어떻게 알게 되셨나요?', isRequired: false, sequence: 2 },
];

describe('EnteranceTable 사전 질문 열', () => {
  it('질문 순서대로 답변 열을 붙이고 방문 일시 열은 뺀다', () => {
    const row = {
      ...baseRow,
      preQuestionAnswers: [
        { preQuestionId: 32, answer: '친구 추천' },
        { preQuestionId: 31, answer: '포토존' },
      ],
    };
    const { container } = render(
      <EnteranceTable data={[row]} searchText="" preQuestions={preQuestions} />,
    );

    const headers = [...container.querySelectorAll('th')].map((th) => th.textContent);
    expect(headers.slice(-2)).toEqual(['바라는 점이 있나요?', '어떻게 알게 되셨나요?']);
    expect(headers).not.toContain('방문 일시');
    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells.slice(-2)).toEqual(['포토존', '친구 추천']);
  });

  it('답이 없거나 답변 목록이 오지 않으면 - 로 보여 준다', () => {
    const { container } = render(
      <EnteranceTable
        data={[{ ...baseRow, preQuestionAnswers: [] }, baseRow]}
        searchText=""
        preQuestions={preQuestions}
      />,
    );

    const cells = [...container.querySelectorAll('tbody td')].map((td) => td.textContent);
    expect(cells.filter((text) => text === '-')).toHaveLength(4);
  });

  it('사전 질문을 넘기지 않으면 방문 일시 열을 보여 준다', () => {
    const { container } = render(<EnteranceTable data={[baseRow]} searchText="" />);

    const headers = [...container.querySelectorAll('th')].map((th) => th.textContent);
    expect(headers[headers.length - 1]).toBe('방문 일시');
  });
});

describe('EnteranceTable integration', () => {
  it('연락처를 포맷하고 검색어를 하이라이트한다', () => {
    const row: EnteranceRow = {
      id: 1,
      csTicketId: 'T-100',
      reservation: {
        id: 10,
        csReservationId: 22,
        reservationHolder: {
          name: '홍길동',
          phoneNumber: '01012345678',
        },
      },
      salesTicketType: {
        id: 7,
        ticketType: 'SALE',
        ticketName: '일반석',
        price: 10000,
      },
      createdAt: '2026-05-01T10:00:00',
      usedAt: '2026-05-01T11:00:00',
    };

    const { container } = render(
      <EnteranceTable data={[row]} searchText="1234" isEnteredTicket={false} />,
    );

    expect(container.querySelector('tbody')?.textContent).toContain('010-1234-5678');
    expect(container.querySelector('strong')?.textContent).toBe('1234');
  });
});
