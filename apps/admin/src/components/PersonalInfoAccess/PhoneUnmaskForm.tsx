import { Button, Checkbox } from '@boolti/ui';
import { FormEvent, useState } from 'react';

import AccessReasonFields from './AccessReasonFields';
import { AccessReason, AccessReasonValue, isAccessReasonValid } from './constants';
import Styled from './PersonalInfoAccess.styles';

export interface PhoneUnmaskFormValues {
  reason: AccessReason;
  reasonDetail?: string;
}

interface Props {
  isSubmitting?: boolean;
  onSubmit: (values: PhoneUnmaskFormValues) => void;
}

const PhoneUnmaskForm = ({ isSubmitting = false, onSubmit }: Props) => {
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
      reason: reasonValue.reason,
      reasonDetail: reasonValue.reason === 'ETC' ? reasonValue.reasonDetail.trim() : undefined,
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
        방문자 정보를 공연 운영 목적 외에 사용하지 않을게요.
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
