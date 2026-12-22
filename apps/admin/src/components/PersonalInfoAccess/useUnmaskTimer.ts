import { useCallback, useEffect, useRef, useState } from 'react';

interface Options {
  /** 유효 시간이 끝나 연락처를 다시 가릴 때 한 번 호출된다 */
  onExpire?: () => void;
}

/**
 * 마스킹 해제 유효 시간을 센다. 만료 시각은 서버가 해제·연장 응답으로 준 값을 쓴다.
 * 상태를 메모리에만 두므로 새로고침하거나 다른 탭으로 옮겨 페이지가 사라지면 다시 가려진다.
 */
const useUnmaskTimer = ({ onExpire }: Options = {}) => {
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  const start = useCallback((nextExpiresAt: number) => {
    setNow(Date.now());
    setExpiresAt(nextExpiresAt);
  }, []);

  const stop = useCallback(() => setExpiresAt(null), []);

  const isRunningRef = useRef(false);
  isRunningRef.current = expiresAt !== null;

  const extend = useCallback(
    (nextExpiresAt: number) => {
      if (!isRunningRef.current) return;
      start(nextExpiresAt);
    },
    [start],
  );

  useEffect(() => {
    if (expiresAt === null) return;

    // 1초 간격 타이머와 만료 시각 타이머가 같은 틱에 함께 돌 수 있어서 한 번만 만료시킨다.
    let hasExpired = false;
    const checkExpiry = () => {
      if (hasExpired) return true;
      const current = Date.now();
      setNow(current);
      if (current >= expiresAt) {
        hasExpired = true;
        setExpiresAt(null);
        onExpireRef.current?.();
        return true;
      }
      return false;
    };

    // 화면 표시용 1초 간격. 백그라운드 탭에서는 브라우저가 간격을 늦추므로
    // 만료 시각에 맞춘 타이머와 탭 복귀 시 검사를 같이 둔다.
    const intervalId = window.setInterval(checkExpiry, 1000);
    const timeoutId = window.setTimeout(checkExpiry, Math.max(expiresAt - Date.now(), 0));
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') checkExpiry();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [expiresAt]);

  const isUnmasked = expiresAt !== null;
  const remainingMs = isUnmasked ? Math.max(expiresAt - now, 0) : 0;

  return {
    isUnmasked,
    remainingMs,
    /** 서버가 준 만료 시각(ms)까지 해제한다. 사유 팝업과 해제 API 를 거친 뒤에만 부른다. */
    start,
    /** 해제 중일 때만 만료 시각을 새 값으로 바꾼다. 해제 중이 아니면 아무것도 하지 않는다. */
    extend,
    stop,
  };
};

export const formatRemainingTime = (remainingMs: number) => {
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export default useUnmaskTimer;
