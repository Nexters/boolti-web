import { mq_lg } from '@boolti/ui';
import styled from '@emotion/styled';

const Container = styled.div`
  padding: 0 20px;
  margin: 20px 0 68px;

  ${mq_lg} {
    margin: 40px 0 68px;
  }
`;

const EmptyContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 0;

  ${mq_lg} {
    padding: 100px 0;
  }
`;

const EmptyTitle = styled.p`
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.grey.g60};
  margin-top: 16px;
  text-align: center;
  width: 200px;
  white-space: pre-wrap;

  ${mq_lg} {
    width: auto;
    ${({ theme }) => theme.typo.b4};
  }
`;

const QuestionTextButton = styled.button`
  ${({ theme }) => theme.typo.b1};
  color: ${({ theme }) => theme.palette.grey.g60};
  text-decoration-line: underline;
  cursor: pointer;
  white-space: nowrap;
  ${mq_lg} {
    ${({ theme }) => theme.typo.b2};
  }
`;

const SummaryContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 32px;
  ${mq_lg} {
    gap: 12px;
    margin-bottom: 40px;
  }
`;

const Summary = styled.div<{ colorTheme: 'grey' | 'white' }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-radius: 8px;
  flex: 1 0 auto;
  height: 50px;
  width: 100%;
  ${({ colorTheme, theme }) => {
    switch (colorTheme) {
      case 'grey':
        return `
          border: 1px solid ${theme.palette.grey.g00};
          background-color: ${theme.palette.grey.g00};
          color: ${theme.palette.grey.g60};
          & > b {
            color: ${theme.palette.grey.g90};
          }
        `;
      case 'white':
        return `
          border: 1px solid ${theme.palette.grey.g20};
          background-color: ${theme.palette.grey.w};
          color: ${theme.palette.grey.g90};
        `;
    }
  }}
  ${mq_lg} {
    flex: 1 0 0;
    min-width: 230px;
    align-items: center;
  }
`;

const SumamryLabel = styled.span<{ bold?: boolean }>`
  ${({ theme }) => theme.typo.b1};
  font-weight: ${({ bold }) => (bold ? 600 : 400)};
  white-space: nowrap;
  ${mq_lg} {
    ${({ theme }) => theme.typo.b2};
    font-weight: ${({ bold }) => (bold ? 600 : 400)};
  }
`;

const SumamryValue = styled.b`
  ${({ theme }) => theme.typo.sh2};
`;

const EnteranceSummaryContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: start;
  flex-direction: column;
  flex-wrap: wrap;
  gap: 12px;
  width: 100%;
  ${mq_lg} {
    width: auto;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
`;

const FilterContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  ${mq_lg} {
    width: auto;
  }
`;

const SummaryButtonContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
`;

const EnteranceSummaryButton = styled.button<{ isSelected?: boolean }>`
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: ${({ isSelected }) => (isSelected ? 'unset' : 'pointer')};
  ${({ theme, isSelected }) => (isSelected ? theme.typo.sh1 : theme.typo.b3)};
  color: ${({ theme, isSelected }) =>
    isSelected ? theme.palette.grey.g90 : theme.palette.grey.g70};
  margin-right: 16px;
  padding: 8px 4px;

  &:first-of-type {
    padding-left: 0;
  }

  &:last-of-type {
    margin-right: auto;
  }

  & > span {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    padding: 0 6px;
    border-radius: 30px;
    margin-left: 4px;
    ${({ theme }) => theme.typo.c1};
    color: ${({ theme }) => theme.palette.grey.w};
    background-color: ${({ theme, isSelected }) =>
      isSelected ? theme.palette.grey.g90 : theme.palette.grey.g50};
  }
`;

const InputContainer = styled.div`
  position: relative;
  flex-shrink: 1;
`;

const Input = styled.input`
  display: flex;
  width: 180px;
  max-width: 262px;
  padding: 8px 32px 8px 16px;
  justify-content: space-between;
  align-items: center;
  border-radius: 100px;
  margin-left: 8px;
  border: 1px solid ${({ theme }) => theme.palette.grey.g20};
  background-color: ${({ theme }) => theme.palette.grey.w};
  ${({ theme }) => theme.typo.b2};
  color: ${({ theme }) => theme.palette.grey.g90};
  transition: border-color 0.2s ease-in-out;
  &:focus {
    border-color: ${({ theme }) => theme.palette.primary.o1};
  }
  &:placeholder-shown {
    color: ${({ theme }) => theme.palette.grey.g30};
  }

  ${mq_lg} {
    width: 100%;
    padding: 8px 72px 8px 16px;
  }
`;

const ButtonContainer = styled.div`
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  top: 50%;
  right: 12px;
  transform: translateY(-50%);
`;

const InputButton = styled.button`
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
`;

const TableContainer = styled.div`
  display: none;
  ${mq_lg} {
    display: block;
    width: 100%;
    margin-top: 16px;
    height: 567px;
    overflow-x: scroll;
    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

/** 페이지 번호(왼쪽)와 연락처 마스킹 해제·다운로드 버튼(오른쪽) */
const Footer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;

  ${mq_lg} {
    margin-top: 12px;
  }
`;

const PreQuestionToggle = styled.div`
  ${({ theme }) => theme.typo.b2};
  display: flex;
  align-items: center;
  gap: 8px;
  margin-right: 20px;
  color: ${({ theme }) => theme.palette.grey.g90};
  white-space: nowrap;
`;

/** 사전 질문 관리 화면의 토글과 같은 모양을 조금 작게 쓴다. */
const PreQuestionToggleSwitch = styled.button<{ isOn: boolean }>`
  position: relative;
  flex-shrink: 0;
  width: 36px;
  height: 20px;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  background-color: ${({ theme, isOn }) =>
    isOn ? theme.palette.primary.o1 : theme.palette.grey.g20};
  transition: background-color 0.2s ease;

  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: ${({ isOn }) => (isOn ? '18px' : '2px')};
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background-color: ${({ theme }) => theme.palette.grey.w};
    transition: left 0.2s ease;
  }
`;

export default {
  PreQuestionToggle,
  PreQuestionToggleSwitch,
  Footer,
  Container,
  QuestionTextButton,
  SummaryContainer,
  Summary,
  SumamryLabel,
  SumamryValue,
  EnteranceSummaryContainer,
  EnteranceSummaryButton,
  InputContainer,
  Input,
  InputButton,
  ButtonContainer,
  FilterContainer,
  SummaryButtonContainer,
  EmptyContainer,
  EmptyTitle,
  TableContainer,
};
