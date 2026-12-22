import { mq_lg } from '@boolti/ui';
import styled from '@emotion/styled';

// 사전 질문 관리의 모바일 응답 상세 시트와 같은 모양이다(피그마 방문자·결제자 정보 바텀시트).
const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  align-items: flex-end;
  background-color: rgba(0, 0, 0, 0.25);

  ${mq_lg} {
    display: none;
  }
`;

const Sheet = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 85vh;
  overflow: hidden;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  background-color: ${({ theme }) => theme.palette.grey.w};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-shrink: 0;
  padding: 16px 20px;
`;

const Title = styled.h3`
  ${({ theme }) => theme.typo.sh1};
  color: ${({ theme }) => theme.palette.grey.g90};
`;

const CloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;

  svg {
    width: 24px;
    height: 24px;
    color: ${({ theme }) => theme.palette.grey.g70};
  }
`;

const Body = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 4px 20px 32px;
`;

const Section = styled.dl`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 16px 0;

  & + & {
    border-top: 1px solid ${({ theme }) => theme.palette.grey.g10};
  }

  &:first-of-type {
    padding-top: 0;
  }
`;

const Row = styled.div`
  display: flex;
  gap: 12px;
`;

const Label = styled.dt`
  ${({ theme }) => theme.typo.b1};
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
  width: 104px;
  white-space: nowrap;
  color: ${({ theme }) => theme.palette.grey.g50};
`;

const Value = styled.dd`
  ${({ theme }) => theme.typo.b1};
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  margin: 0;
  color: ${({ theme }) => theme.palette.grey.g90};
  word-break: break-all;
`;

const DisabledText = styled.span`
  color: ${({ theme }) => theme.palette.grey.g40};
`;

const HelpButton = styled.button`
  display: inline-flex;
  padding: 0;
  border: none;
  background: none;
  color: ${({ theme }) => theme.palette.grey.g50};
  cursor: pointer;

  svg {
    width: 14px;
    height: 14px;
  }
`;

const Tooltip = styled.span`
  ${({ theme }) => theme.typo.c1};
  position: absolute;
  bottom: calc(100% + 6px);
  left: 0;
  z-index: 1;
  padding: 4px 8px;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.palette.grey.g90};
  color: ${({ theme }) => theme.palette.grey.w};
  white-space: nowrap;
`;

const AnswerSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.palette.grey.g10};
`;

const AnswerSectionTitle = styled.h4`
  ${({ theme }) => theme.typo.b1};
  color: ${({ theme }) => theme.palette.grey.g50};
`;

export default {
  Overlay,
  Sheet,
  Header,
  Title,
  CloseButton,
  Body,
  Section,
  Row,
  Label,
  Value,
  DisabledText,
  HelpButton,
  Tooltip,
  AnswerSection,
  AnswerSectionTitle,
};
