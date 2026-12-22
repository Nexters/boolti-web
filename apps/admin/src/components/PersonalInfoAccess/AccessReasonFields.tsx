import { RadioButton, TextField } from '@boolti/ui';

import {
  AccessReasonValue,
  ETC_REASON,
  ETC_REASON_MAX_LENGTH,
  ETC_REASON_MIN_LENGTH,
  ReasonOption,
} from './constants';
import Styled from './PersonalInfoAccess.styles';

interface Props<Reason extends string> {
  title: string;
  name: string;
  options: ReasonOption<Reason>[];
  value: AccessReasonValue<Reason>;
  onChange: (value: AccessReasonValue<Reason>) => void;
}

const AccessReasonFields = <Reason extends string>({
  title,
  name,
  options,
  value,
  onChange,
}: Props<Reason>) => (
  <Styled.InputSet>
    <Styled.InputSetTitle>{title}</Styled.InputSetTitle>
    <Styled.RadioList>
      {options.map((option) => (
        <RadioButton
          key={option.value}
          name={name}
          label={option.label}
          checked={value.reason === option.value}
          onChange={() => onChange({ ...value, reason: option.value })}
        />
      ))}
      {value.reason === ETC_REASON && (
        <Styled.EtcInput>
          <TextField
            inputType="text"
            size="big"
            aria-label="기타 사유"
            placeholder={`사유를 입력해 주세요 (${ETC_REASON_MIN_LENGTH}자 이상)`}
            maxLength={ETC_REASON_MAX_LENGTH}
            value={value.reasonDetail}
            onChange={(event) => onChange({ ...value, reasonDetail: event.target.value })}
          />
        </Styled.EtcInput>
      )}
    </Styled.RadioList>
  </Styled.InputSet>
);

export default AccessReasonFields;
