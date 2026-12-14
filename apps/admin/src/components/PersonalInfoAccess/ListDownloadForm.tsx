import type {
  PaymentExportRequest,
  ShowExportFormat,
  ShowExportPhone,
  VisitorExportRequest,
} from '@boolti/api';
import { Button, Checkbox, RadioButton } from '@boolti/ui';
import { FormEvent, useState } from 'react';

import AccessReasonFields from './AccessReasonFields';
import {
  AccessReasonValue,
  DOWNLOAD_CONFIG,
  DOWNLOAD_DESCRIPTION,
  ETC_REASON,
  isAccessReasonValid,
} from './constants';
import Styled from './PersonalInfoAccess.styles';

type FormProps =
  | {
      kind: 'visitors';
      onSubmit: (request: { kind: 'visitors' } & VisitorExportRequest) => void;
    }
  | {
      kind: 'payments';
      onSubmit: (request: { kind: 'payments' } & PaymentExportRequest) => void;
    };

type Props = FormProps & {
  format: ShowExportFormat;
  isSubmitting?: boolean;
};

const ListDownloadForm = ({ kind, format, isSubmitting = false, onSubmit }: Props) => {
  const config = DOWNLOAD_CONFIG[kind];
  const [reasonValue, setReasonValue] = useState<AccessReasonValue>({
    reason: null,
    reasonDetail: '',
  });
  // 피그마(최신)는 아무것도 고르지 않은 상태로 시작하고, 고르는 것이 필수다.
  const [phone, setPhone] = useState<ShowExportPhone | null>(null);
  const [isAgreed, setIsAgreed] = useState(false);

  const canSubmit = isAccessReasonValid(reasonValue) && phone !== null && isAgreed && !isSubmitting;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || reasonValue.reason === null || phone === null) return;

    const common = {
      format,
      reasonText: reasonValue.reason === ETC_REASON ? reasonValue.reasonDetail.trim() : null,
      phone,
    };

    // 사유 값은 설정의 선택지에서만 고를 수 있으므로 각 종류의 사유 타입과 같다.
    if (kind === 'visitors') {
      onSubmit({
        kind,
        ...common,
        reason: reasonValue.reason as VisitorExportRequest['reason'],
        consentVersion: DOWNLOAD_CONFIG.visitors.consentVersion,
      });
    } else {
      onSubmit({
        kind,
        ...common,
        reason: reasonValue.reason as PaymentExportRequest['reason'],
        consentVersion: DOWNLOAD_CONFIG.payments.consentVersion,
      });
    }
  };

  return (
    <Styled.Form onSubmit={handleSubmit}>
      <Styled.Contents>
        <Styled.Description>{DOWNLOAD_DESCRIPTION}</Styled.Description>
        <AccessReasonFields
          title="다운로드 사유"
          name="downloadReason"
          options={config.reasons}
          value={reasonValue}
          onChange={setReasonValue}
        />
        <Styled.InputSet>
          <Styled.InputSetTitle>연락처 마스킹 처리</Styled.InputSetTitle>
          <Styled.RadioList>
            <RadioButton
              name="phoneMasking"
              label="포함 (예: 010-****-0000)"
              checked={phone === 'MASKED'}
              onChange={() => setPhone('MASKED')}
            />
            <RadioButton
              name="phoneMasking"
              label="해제 (예: 010-0000-0000)"
              checked={phone === 'FULL'}
              onChange={() => setPhone('FULL')}
            />
          </Styled.RadioList>
        </Styled.InputSet>
        <Styled.AgreementLabel>
          <Checkbox
            variant="main"
            checked={isAgreed}
            onChange={(event) => setIsAgreed(event.target.checked)}
          />
          {config.agreement}
        </Styled.AgreementLabel>
      </Styled.Contents>
      <Styled.ButtonArea>
        <Button type="submit" size="bold" colorTheme="primary" disabled={!canSubmit}>
          다운로드 받기
        </Button>
      </Styled.ButtonArea>
    </Styled.Form>
  );
};

export default ListDownloadForm;
