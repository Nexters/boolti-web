import { mq_lg } from '@boolti/ui';
import styled from '@emotion/styled';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 32px;
  margin: 16px 0;

  ${mq_lg} {
    margin: 0;
  }
`;

const Contents = styled.div`
  display: flex;
  flex-direction: column;
  gap: 28px;
`;

const Description = styled.p`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.grey.g70};
`;

const InputSet = styled.fieldset`
  display: flex;
  flex-direction: column;
  gap: 4px;
  border: none;
  padding: 0;
  margin: 0;
`;

const InputSetTitle = styled.legend`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.grey.g90};
  margin-bottom: 4px;
  padding: 0;
`;

const RadioList = styled.div`
  display: flex;
  flex-direction: column;

  & > label {
    padding: 8px 0;
  }
`;

const EtcInput = styled.div`
  padding-left: 28px;

  & > div {
    width: 100%;
  }
`;

const AgreementLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-radius: 8px;
  background-color: ${({ theme }) => theme.palette.grey.g00};
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.grey.g70};
  white-space: pre-line;
  cursor: pointer;
`;

const ButtonArea = styled.div`
  display: flex;

  button {
    width: 100%;
  }

  ${mq_lg} {
    justify-content: flex-end;

    button {
      width: auto;
    }
  }
`;

const TimerWidget = styled.div`
  position: absolute;
  top: 16px;
  right: 36px;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid ${({ theme }) => theme.palette.grey.g10};
  border-radius: 8px;
  background-color: ${({ theme }) => theme.palette.grey.w};
  box-shadow: 0 4px 15px 0 rgba(0, 0, 0, 0.15);
`;

const TimerRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const TimerLabel = styled.span`
  ${({ theme }) => theme.typo.c1};
  color: ${({ theme }) => theme.palette.grey.g70};
`;

const TimerValue = styled.span<{ isUrgent: boolean }>`
  ${({ theme }) => theme.typo.sh2};
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 72px;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, isUrgent }) =>
    isUrgent ? theme.palette.status.error1 : theme.palette.blue.main};

  & svg {
    width: 16px;
    height: 16px;
  }
`;

/** 목록 아래 [연락처 마스킹 해제] [다운로드] 버튼 */
const ActionButton = styled.button`
  ${({ theme }) => theme.typo.b2};
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid ${({ theme }) => theme.palette.grey.g20};
  border-radius: 4px;
  background-color: ${({ theme }) => theme.palette.grey.w};
  color: ${({ theme }) => theme.palette.grey.g90};
  cursor: pointer;

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.palette.grey.g00};
  }

  &:disabled {
    color: ${({ theme }) => theme.palette.grey.g40};
    cursor: default;
  }

  & svg {
    width: 18px;
    height: 18px;
  }
`;

const ActionGroup = styled.div`
  display: flex;
  gap: 8px;
`;

const DownloadDropdown = styled.div`
  position: relative;
`;

const DownloadMenu = styled.ul`
  position: absolute;
  right: 0;
  bottom: calc(100% + 4px);
  z-index: 2;
  min-width: 140px;
  padding: 4px 0;
  margin: 0;
  list-style: none;
  border: 1px solid ${({ theme }) => theme.palette.grey.g20};
  border-radius: 4px;
  background-color: ${({ theme }) => theme.palette.grey.w};
  box-shadow: 0 4px 15px 0 rgba(0, 0, 0, 0.1);
`;

const DownloadMenuItem = styled.button`
  ${({ theme }) => theme.typo.b1};
  width: 100%;
  padding: 8px 12px;
  border: none;
  background: none;
  text-align: left;
  color: ${({ theme }) => theme.palette.grey.g90};
  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.palette.grey.g00};
  }
`;

const ExpiredText = styled.p`
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.grey.g50};
  text-align: center;
  white-space: pre-wrap;
  padding: 120px 0;
`;

export default {
  TimerWidget,
  TimerRow,
  TimerLabel,
  TimerValue,
  ActionButton,
  ActionGroup,
  DownloadDropdown,
  DownloadMenu,
  DownloadMenuItem,
  ExpiredText,
  Form,
  Contents,
  Description,
  InputSet,
  InputSetTitle,
  RadioList,
  EtcInput,
  AgreementLabel,
  ButtonArea,
};
