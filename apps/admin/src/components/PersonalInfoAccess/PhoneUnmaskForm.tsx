import type { PaymentUnmaskReason, VisitorUnmaskReason } from '@boolti/api';
import { Button, Checkbox } from '@boolti/ui';
import { FormEvent, useState } from 'react';

import AccessReasonFields from './AccessReasonFields';
import {
  AccessReasonValue,
  ETC_REASON,
  isAccessReasonValid,
  PersonalInfoKind,
  UNMASK_CONFIG,
} from './constants';
import Styled from './PersonalInfoAccess.styles';

export interface PhoneUnmaskFormValues {
  reason: PaymentUnmaskReason | VisitorUnmaskReason;
  reasonText: string | null;
}

interface Props {
  kind: PersonalInfoKind;
  isSubmitting?: boolean;
  onSubmit: (values: PhoneUnmaskFormValues) => void;
}

const PhoneUnmaskForm = ({ kind, isSubmitting = false, onSubmit }: Props) => {
  const config = UNMASK_CONFIG[kind];
  const [reasonValue, setReasonValue] = useState<AccessReasonValue>({
    reason: null,
    reasonDetail: '',
  });
  const [isAgreed, setIsAgreed] = useState(false);

  const canSubmit = isAccessReasonValid(reasonValue) && isAgreed && !isSubmitting;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || reasonValue.reason === null) return;

    onSubmit({
      // 라디오 값은 UNMASK_CONFIG 의 사유 목록에서만 나온다.
      reason: reasonValue.reason as PhoneUnmaskFormValues['reason'],
      reasonText: reasonValue.reason === ETC_REASON ? reasonValue.reasonDetail.trim() : null,
    });
  };

  return (
    <Styled.Form onSubmit={handleSubmit}>
      <Styled.Contents>
        <Styled.Description>
          연락처는 개인정보입니다. 마스킹 해제로 확인한 정보는 공연 운영 목적으로만 사용해 주세요.
        </Styled.Description>
        <AccessReasonFields
          title="해제 사유"
          name="unmaskReason"
          options={config.reasons}
          value={reasonValue}
          onChange={setReasonValue}
        />
      </Styled.Contents>
      <Styled.AgreementLabel>
        <Checkbox
          variant="main"
          checked={isAgreed}
          onChange={(event) => setIsAgreed(event.target.checked)}
        />
        {config.agreement}
      </Styled.AgreementLabel>
      <Styled.ButtonArea>
        <Button type="submit" size="bold" colorTheme="primary" disabled={!canSubmit}>
          연락처 보기
        </Button>
      </Styled.ButtonArea>
    </Styled.Form>
  );
};

export default PhoneUnmaskForm;
