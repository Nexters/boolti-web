import { Button, Checkbox, RadioButton } from '@boolti/ui';
import { FormEvent, useState } from 'react';

import AccessReasonFields from './AccessReasonFields';
import { AccessReason, AccessReasonValue, isAccessReasonValid } from './constants';
import Styled from './PersonalInfoAccess.styles';

export interface ListDownloadFormValues {
  reason: AccessReason;
  reasonDetail?: string;
  /** true 면 파일의 연락처를 010-****-0000 형태로 가린다 */
  isPhoneMasked: boolean;
}

interface Props {
  isSubmitting?: boolean;
  onSubmit: (values: ListDownloadFormValues) => void;
}

const ListDownloadForm = ({ isSubmitting = false, onSubmit }: Props) => {
  const [reasonValue, setReasonValue] = useState<AccessReasonValue>({
    reason: null,
    reasonDetail: '',
  });
  const [isPhoneMasked, setIsPhoneMasked] = useState<boolean | null>(null);
  const [isAgreed, setIsAgreed] = useState(false);

  const canSubmit =
    isAccessReasonValid(reasonValue) && isPhoneMasked !== null && isAgreed && !isSubmitting;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!canSubmit || reasonValue.reason === null || isPhoneMasked === null) return;

    onSubmit({
      reason: reasonValue.reason,
      reasonDetail: reasonValue.reason === 'ETC' ? reasonValue.reasonDetail.trim() : undefined,
      isPhoneMasked,
    });
  };

  return (
    <Styled.Form onSubmit={handleSubmit}>
      <Styled.Contents>
        <Styled.Description>
          파일에 이름과 연락처 같은 개인정보가 포함됩니다. 공연 운영 목적으로만 사용하고, 공연이
          끝나면 파일을 삭제해 주세요.
        </Styled.Description>
        <AccessReasonFields
          title="다운로드 사유"
          name="downloadReason"
          value={reasonValue}
          onChange={setReasonValue}
        />
        <Styled.InputSet>
          <Styled.InputSetTitle>연락처 마스킹 처리</Styled.InputSetTitle>
          <Styled.RadioList>
            <RadioButton
              name="phoneMasking"
              label="포함 (예: 010-****-0000)"
              checked={isPhoneMasked === true}
              onChange={() => setIsPhoneMasked(true)}
            />
            <RadioButton
              name="phoneMasking"
              label="해제 (예: 010-0000-0000)"
              checked={isPhoneMasked === false}
              onChange={() => setIsPhoneMasked(false)}
            />
          </Styled.RadioList>
        </Styled.InputSet>
        <Styled.AgreementLabel>
          <Checkbox
            variant="main"
            checked={isAgreed}
            onChange={(event) => setIsAgreed(event.target.checked)}
          />
          {
            '방문자 정보를 공연 운영 목적 외에 사용하지 않고,\n공연 종료 30일 후에는 파일을 삭제할게요.'
          }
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
