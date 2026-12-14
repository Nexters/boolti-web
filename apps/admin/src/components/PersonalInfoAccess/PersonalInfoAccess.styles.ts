import { mq_lg } from '@boolti/ui';
import styled from '@emotion/styled';

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 32px;
  margin: 16px 0;
  /* 모바일에서는 다이얼로그가 전체 화면이 되므로 버튼을 화면 아래로 내린다. ShowDeleteForm 과 같은 높이 기준이다. */
  min-height: calc(100dvh - 148px);

  ${mq_lg} {
    margin: 0;
    min-height: auto;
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

const Notice = styled.p`
  ${({ theme }) => theme.typo.b1};
  color: ${({ theme }) => theme.palette.grey.g50};
`;

const ButtonArea = styled.div`
  display: flex;
  margin-top: auto;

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

export default {
  Form,
  Contents,
  Description,
  InputSet,
  InputSetTitle,
  RadioList,
  EtcInput,
  AgreementLabel,
  Notice,
  ButtonArea,
};
