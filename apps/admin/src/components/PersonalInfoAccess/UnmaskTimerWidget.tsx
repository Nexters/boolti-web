import { ClockIcon } from '@boolti/icon';
import { Button } from '@boolti/ui';
import { useAtomValue } from 'jotai';
import { createPortal } from 'react-dom';

import { personalInfoWidgetSlotAtom } from '~/components/ShowDetailLayout';

import Styled from './PersonalInfoAccess.styles';
import { formatRemainingTime } from './useUnmaskTimer';

/** 마지막 1분(00:59~00:00)에는 시간을 빨갛게 바꾸고 [시간 연장하기]를 보여 준다(피그마). */
const URGENT_THRESHOLD_SECONDS = 59;

interface Props {
  remainingMs: number;
  isExtending: boolean;
  onExtend: () => void;
}

/** 마스킹 해제 유효 시간 위젯. 고정 헤더 바로 아래 자리에 떠 있다. */
const UnmaskTimerWidget = ({ remainingMs, isExtending, onExtend }: Props) => {
  const slot = useAtomValue(personalInfoWidgetSlotAtom);
  if (!slot) return null;

  // 화면의 초는 올림이라(59.5초는 01:00) 같은 방식으로 세어야 00:59 부터 바뀐다.
  const isUrgent = Math.ceil(remainingMs / 1000) <= URGENT_THRESHOLD_SECONDS;

  return createPortal(
    <Styled.TimerWidget role="timer" aria-label="마스킹 해제 유효 시간">
      <Styled.TimerRow>
        <Styled.TimerLabel>마스킹 해제 유효 시간</Styled.TimerLabel>
        <Styled.TimerValue isUrgent={isUrgent}>
          <ClockIcon />
          {formatRemainingTime(remainingMs)}
        </Styled.TimerValue>
      </Styled.TimerRow>
      {isUrgent && (
        <Button
          type="button"
          colorTheme="netural"
          size="x-small"
          disabled={isExtending}
          onClick={onExtend}
        >
          시간 연장하기
        </Button>
      )}
    </Styled.TimerWidget>,
    slot,
  );
};

export default UnmaskTimerWidget;
