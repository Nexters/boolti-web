import { CloseIcon, QuestionIcon } from '@boolti/icon';
import { useState } from 'react';

import { useBodyScrollLock } from '~/hooks/useBodyScrollLock';
import { formatPhoneNumber } from '~/utils/format';

import Styled from './PersonalInfoSheet.styles';

/** 모바일에서는 마스킹 해제가 없어 연락처는 가린 값만 보인다. 피그마 캡처(저해상도)에서 읽은 문구다. */
export const PHONE_HELP_TEXT = '전체 연락처는 PC에서 확인 가능합니다.';

interface SheetProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

/** 모바일 목록에서 카드를 누르면 여는 정보 바텀시트 */
const PersonalInfoSheet = ({ title, onClose, children }: SheetProps) => {
  useBodyScrollLock(true);

  return (
    <Styled.Overlay onClick={onClose}>
      <Styled.Sheet
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <Styled.Header>
          <Styled.Title>{title}</Styled.Title>
          <Styled.CloseButton type="button" aria-label="닫기" onClick={onClose}>
            <CloseIcon />
          </Styled.CloseButton>
        </Styled.Header>
        <Styled.Body>{children}</Styled.Body>
      </Styled.Sheet>
    </Styled.Overlay>
  );
};

interface InfoRowProps {
  label: React.ReactNode;
  children: React.ReactNode;
}

export const InfoRow = ({ label, children }: InfoRowProps) => (
  <Styled.Row>
    <Styled.Label>{label}</Styled.Label>
    <Styled.Value>{children}</Styled.Value>
  </Styled.Row>
);

/** 연락처 행. ⓘ 를 누르면 PC 에서 전체 번호를 볼 수 있다는 말풍선이 열린다. */
export const PhoneRow = ({ label, phoneNumber }: { label: string; phoneNumber?: string }) => {
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  return (
    <Styled.Row>
      <Styled.Label>
        {label}
        <Styled.HelpButton
          type="button"
          aria-label={`${label} 안내`}
          aria-expanded={isHelpOpen}
          onClick={() => setIsHelpOpen((open) => !open)}
        >
          <QuestionIcon />
        </Styled.HelpButton>
        {isHelpOpen && <Styled.Tooltip role="tooltip">{PHONE_HELP_TEXT}</Styled.Tooltip>}
      </Styled.Label>
      <Styled.Value>{phoneNumber ? formatPhoneNumber(phoneNumber) : '-'}</Styled.Value>
    </Styled.Row>
  );
};

export default PersonalInfoSheet;
