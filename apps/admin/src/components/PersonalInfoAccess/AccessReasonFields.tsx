import { RadioButton, TextField } from '@boolti/ui';

import { ACCESS_REASON_OPTIONS, AccessReason, AccessReasonValue } from './constants';
import Styled from './PersonalInfoAccess.styles';

interface Props {
  title: string;
  name: string;
  value: AccessReasonValue;
  onChange: (value: AccessReasonValue) => void;
}

const AccessReasonFields = ({ title, name, value, onChange }: Props) => {
  const selectReason = (reason: AccessReason) => onChange({ ...value, reason });

  return (
    <Styled.InputSet>
      <Styled.InputSetTitle>{title}</Styled.InputSetTitle>
      <Styled.RadioList>
        {ACCESS_REASON_OPTIONS.map((option) => (
          <RadioButton
            key={option.value}
            name={name}
            label={option.label}
            checked={value.reason === option.value}
            onChange={() => selectReason(option.value)}
          />
        ))}
        {value.reason === 'ETC' && (
          <Styled.EtcInput>
            <TextField
              inputType="text"
              size="big"
              aria-label="기타 사유"
              placeholder="사유를 입력해 주세요"
              value={value.reasonDetail}
              onChange={(event) => onChange({ ...value, reasonDetail: event.target.value })}
            />
          </Styled.EtcInput>
        )}
      </Styled.RadioList>
    </Styled.InputSet>
  );
};

export default AccessReasonFields;
