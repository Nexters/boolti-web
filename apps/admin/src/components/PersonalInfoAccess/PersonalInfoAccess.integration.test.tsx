// @vitest-environment jsdom
// 통합 테스트 목적:
// 1) 마스킹 해제 팝업은 사유와 동의를 모두 골라야 [연락처 보기]가 켜지는지 검증
// 2) '기타' 사유는 6자 이상 입력해야 통과하는지 검증
// 3) 다운로드 팝업은 사유, 마스킹 여부, 동의가 모두 있어야 제출되고 고른 값이 그대로 넘어가는지 검증
// 4) 해제 타이머가 30분 뒤 만료 콜백을 부르고, 연장하면 시간이 처음으로 돌아가는지 검증
import { ThemeProvider } from '@emotion/react';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import breakpoint from '@boolti/ui/src/systems/breakpoint';
import palette from '@boolti/ui/src/systems/palette';
import typo from '@boolti/ui/src/systems/typo';
import React, { type ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const { alertMock, hostInfoState } = vi.hoisted(() => ({
  alertMock: vi.fn(),
  hostInfoState: { current: null as { type: string; hostName: string } | null },
}));

// 커스텀 prop 을 DOM 에 넘기지 않도록 빼낸다.
const omitProps = <T extends object>(props: T, keys: string[]) =>
  Object.fromEntries(Object.entries(props).filter(([key]) => !keys.includes(key)));

// @boolti/ui 는 swiper 를 끌고 들어와 Yarn PnP 테스트에서 풀리지 않는다. 쓰는 부품만 흉내 낸다.
vi.mock('@boolti/ui', () => ({
  RadioButton: ({
    label,
    ...props
  }: React.InputHTMLAttributes<HTMLInputElement> & { label?: ReactNode }) => (
    <label>
      <input type="radio" {...props} />
      {label}
    </label>
  ),
  Checkbox: (props: React.InputHTMLAttributes<HTMLInputElement> & { variant?: string }) => (
    <input type="checkbox" {...omitProps(props, ['variant'])} />
  ),
  Button: (
    props: React.ButtonHTMLAttributes<HTMLButtonElement> & { colorTheme?: string; size?: string },
  ) => <button {...omitProps(props, ['colorTheme', 'size'])} />,
  TextField: (
    props: React.InputHTMLAttributes<HTMLInputElement> & { inputType?: string; size?: string },
  ) => <input {...omitProps(props, ['inputType', 'size'])} />,
  useAlert: () => alertMock,
  mq_lg: '@media (min-width: 1024px)',
}));

vi.mock('jotai', () => ({
  useAtom: () => [hostInfoState.current],
}));

vi.mock('~/components/ShowDetailLayout', () => ({
  myHostInfoAtom: {},
}));

import ListDownloadForm from './ListDownloadForm';
import PhoneUnmaskForm from './PhoneUnmaskForm';
import usePersonalInfoPermission from './usePersonalInfoPermission';
import useUnmaskTimer, { formatRemainingTime } from './useUnmaskTimer';

const theme = { breakpoint, palette, typo };
const wrap = (ui: ReactNode) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  alertMock.mockReset();
  hostInfoState.current = null;
});

describe('PhoneUnmaskForm', () => {
  it('사유와 동의를 모두 골라야 제출된다', () => {
    const onSubmit = vi.fn();
    wrap(<PhoneUnmaskForm kind="visitors" onSubmit={onSubmit} />);
    const submit = screen.getByRole('button', { name: '연락처 보기' });

    expect(submit).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByLabelText('방문자 입장 확인'));
    expect(submit).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(submit).toHaveProperty('disabled', false);

    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({ reason: 'ENTRY_CHECK', reasonText: null });
  });

  it("'기타' 사유는 6자 이상이어야 제출된다", () => {
    const onSubmit = vi.fn();
    wrap(<PhoneUnmaskForm kind="visitors" onSubmit={onSubmit} />);
    fireEvent.click(screen.getByLabelText('기타'));
    fireEvent.click(screen.getByRole('checkbox'));
    const input = screen.getByLabelText('기타 사유');
    const submit = screen.getByRole('button', { name: '연락처 보기' });

    fireEvent.change(input, { target: { value: '짧은사유' } });
    expect(submit).toHaveProperty('disabled', true);
    fireEvent.change(input, { target: { value: ' 테스트 중입니다. ' } });
    expect(submit).toHaveProperty('disabled', false);

    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({ reason: 'ETC', reasonText: '테스트 중입니다.' });
  });

  it.each([
    ['5자', '다섯글자다', false],
    ['6자', '여섯글자이다', true],
    ['앞뒤 공백을 빼면 5자', '  다섯글자다  ', false],
    ['100자', '가'.repeat(100), true],
    ['101자', '가'.repeat(101), false],
  ])("'기타' 사유 경계값: %s", (_label, value, enabled) => {
    wrap(<PhoneUnmaskForm kind="visitors" onSubmit={vi.fn()} />);
    fireEvent.click(screen.getByLabelText('기타'));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.change(screen.getByLabelText('기타 사유'), { target: { value } });

    expect(screen.getByRole('button', { name: '연락처 보기' })).toHaveProperty(
      'disabled',
      !enabled,
    );
  });

  it('결제 관리에서는 결제용 사유와 동의 문구를 보여준다', () => {
    wrap(<PhoneUnmaskForm kind="payments" onSubmit={vi.fn()} />);
    expect(screen.getByLabelText('정산 확인')).toBeTruthy();
    expect(screen.getByText('결제 정보를 공연 운영 목적 외에 사용하지 않을게요.')).toBeTruthy();
  });
});

describe('ListDownloadForm', () => {
  it('방문자: 사유, 연락처 형식, 동의를 모두 골라야 제출되고 API 요청 값을 만든다', () => {
    const onSubmit = vi.fn();
    wrap(<ListDownloadForm kind="visitors" format="xlsx" onSubmit={onSubmit} />);
    const submit = screen.getByRole('button', { name: '다운로드 받기' });

    expect(screen.getByLabelText('포함 (예: 010-****-0000)')).toHaveProperty('checked', false);
    expect(screen.getByLabelText('해제 (예: 010-0000-0000)')).toHaveProperty('checked', false);
    fireEvent.click(screen.getByLabelText('공연 관련 안내'));
    fireEvent.click(screen.getByRole('checkbox'));
    expect(submit).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByLabelText('포함 (예: 010-****-0000)'));
    expect(submit).toHaveProperty('disabled', false);

    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'visitors',
      format: 'xlsx',
      reason: 'SHOW_NOTICE',
      reasonText: null,
      phone: 'MASKED',
      consentVersion: 'visitor-v1',
    });
  });

  it('결제: 전체 번호와 기타 사유를 고르면 그 값을 보낸다', () => {
    const onSubmit = vi.fn();
    wrap(<ListDownloadForm kind="payments" format="csv" onSubmit={onSubmit} />);

    fireEvent.click(screen.getByLabelText('기타'));
    fireEvent.change(screen.getByLabelText('기타 사유'), {
      target: { value: '세무 신고 자료 정리' },
    });
    fireEvent.click(screen.getByLabelText('해제 (예: 010-0000-0000)'));
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: '다운로드 받기' }));

    expect(onSubmit).toHaveBeenCalledWith({
      kind: 'payments',
      format: 'csv',
      reason: 'ETC',
      reasonText: '세무 신고 자료 정리',
      phone: 'FULL',
      consentVersion: 'payment-v1',
    });
  });
});

const THIRTY_MINUTES = 30 * 60 * 1000;

describe('useUnmaskTimer', () => {
  it('30분 뒤 만료 콜백을 부르고, 연장하면 시간이 처음으로 돌아간다', () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const { result } = renderHook(() => useUnmaskTimer({ onExpire }));

    act(() => result.current.start(Date.now() + THIRTY_MINUTES));
    expect(result.current.isUnmasked).toBe(true);
    expect(formatRemainingTime(result.current.remainingMs)).toBe('30:00');

    act(() => vi.advanceTimersByTime(29 * 60 * 1000));
    expect(formatRemainingTime(result.current.remainingMs)).toBe('01:00');

    act(() => result.current.extend(Date.now() + THIRTY_MINUTES));
    expect(formatRemainingTime(result.current.remainingMs)).toBe('30:00');

    act(() => vi.advanceTimersByTime(30 * 60 * 1000));
    expect(result.current.isUnmasked).toBe(false);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});

describe('useUnmaskTimer 연장', () => {
  it('해제 중이 아닐 때 연장을 눌러도 해제되지 않는다', () => {
    const { result } = renderHook(() => useUnmaskTimer());
    act(() => result.current.extend(Date.now() + THIRTY_MINUTES));
    expect(result.current.isUnmasked).toBe(false);
  });

  it('백그라운드에서 만료 시각이 지난 뒤 탭으로 돌아오면 바로 다시 가린다', () => {
    vi.useFakeTimers();
    const onExpire = vi.fn();
    const { result } = renderHook(() => useUnmaskTimer({ onExpire }));
    act(() => result.current.start(Date.now() + THIRTY_MINUTES));

    // 타이머가 늦게 도는 상황을 흉내 내려고 시계만 옮긴다.
    vi.setSystemTime(Date.now() + 31 * 60 * 1000);
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(result.current.isUnmasked).toBe(false);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });
});

describe('usePersonalInfoPermission', () => {
  it('주최자와 관리자는 안내 없이 통과한다', async () => {
    for (const type of ['MAIN', 'MANAGER']) {
      hostInfoState.current = { type, hostName: '김불티' };
      const { result } = renderHook(() => usePersonalInfoPermission());
      await expect(result.current.ensureAllowed('download')).resolves.toBe(true);
    }
    expect(alertMock).not.toHaveBeenCalled();
  });

  it('도우미는 안내 팝업을 보고 막힌다', async () => {
    hostInfoState.current = { type: 'SUPPORTER', hostName: '김불티' };
    alertMock.mockResolvedValue(true);
    const { result } = renderHook(() => usePersonalInfoPermission());

    await expect(result.current.ensureAllowed('unmask')).resolves.toBe(false);
    expect(alertMock).toHaveBeenCalledTimes(1);
    expect(alertMock.mock.calls[0][1]).toEqual({ confirm: '닫기' });
    expect(alertMock.mock.calls[0][2]).toEqual({ confirmButtonColorTheme: 'line' });
  });

  it('권한 정보를 아직 못 받았으면 안내 없이 막기만 한다', async () => {
    hostInfoState.current = null;
    const { result } = renderHook(() => usePersonalInfoPermission());

    await expect(result.current.ensureAllowed('unmask')).resolves.toBe(false);
    expect(alertMock).not.toHaveBeenCalled();
  });
});
