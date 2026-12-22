// @vitest-environment jsdom
// usePhoneUnmask 검증
// 1) 해제 요청에 서버 스펙대로 target, reason, reasonText, agreed 를 보내고, 응답의 만료 시각(한국 시간)까지 해제하는지
// 2) 연장은 응답의 새 만료 시각으로 바꾸고, 서버가 해제 필요(403)라고 하면 바로 다시 가리는지
// 3) 다시 가릴 때와 페이지가 사라질 때 전체 번호 캐시만 지우는지
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { parseKstDateTime } from '@boolti/api/src/utils';

const mocks = vi.hoisted(() => ({
  unmask: vi.fn(),
  extend: vi.fn(),
  removeQueries: vi.fn(),
  errorType: vi.fn(),
  toast: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

vi.mock('@boolti/api', () => ({
  parseKstDateTime,
  getHttpErrorType: mocks.errorType,
  PERSONAL_INFO_ERROR_TYPE: { UNMASK_REQUIRED: 'PERSONAL_INFO_UNMASK_REQUIRED' },
  useQueryClient: () => ({ removeQueries: mocks.removeQueries }),
  useUnmaskPersonalInfo: () => ({ mutateAsync: mocks.unmask }),
  useExtendPersonalInfoUnmask: () => ({ mutateAsync: mocks.extend, isLoading: false }),
}));

vi.mock('@boolti/ui', () => ({
  useToast: () => mocks.toast,
}));

import usePhoneUnmask from './usePhoneUnmask';

const LIST_KEY = ['show', 'reservationWithTickets'];
// 2026-12-22 10:00:00 (한국 시간)
const NOW = new Date('2026-12-22T01:00:00Z');

const renderUnmask = () =>
  renderHook(() => usePhoneUnmask({ showId: 7, kind: 'payments', listQueryKey: LIST_KEY }));

describe('usePhoneUnmask', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('해제 요청을 서버 스펙대로 보내고 응답의 만료 시각까지 해제한다', async () => {
    mocks.unmask.mockResolvedValue({ expiresAt: '2026-12-22T10:30:00' });
    const { result } = renderUnmask();

    await act(() => result.current.unmask({ reason: 'ETC', reasonText: '환불 문의 대응' }));

    expect(mocks.unmask).toHaveBeenCalledWith({
      target: 'PAYMENTS',
      reason: 'ETC',
      reasonText: '환불 문의 대응',
      agreed: true,
    });
    expect(result.current.isUnmasked).toBe(true);
    expect(result.current.remainingMs).toBe(30 * 60 * 1000);
    expect(mocks.toast.success).toHaveBeenCalledWith('연락처 마스킹을 해제했습니다.');
  });

  it('만료 시각이 되면 다시 가리고 전체 번호 캐시만 지운다', async () => {
    mocks.unmask.mockResolvedValue({ expiresAt: '2026-12-22T10:30:00' });
    const { result } = renderUnmask();
    await act(() => result.current.unmask({ reason: 'SETTLEMENT', reasonText: null }));

    act(() => vi.advanceTimersByTime(30 * 60 * 1000));

    expect(result.current.isUnmasked).toBe(false);
    expect(mocks.toast.info).toHaveBeenCalledWith('마스킹 해제 유효 시간이 만료되었습니다.');
    const { calls } = mocks.removeQueries.mock;
    const { queryKey, predicate } = calls[calls.length - 1][0];
    expect(queryKey).toEqual(LIST_KEY);
    expect(predicate({ queryKey: [...LIST_KEY, [7, 0, '', undefined, 'COMPLETE', true]] })).toBe(
      true,
    );
    expect(predicate({ queryKey: [...LIST_KEY, [7, 0, '', undefined, 'COMPLETE', false]] })).toBe(
      false,
    );
  });

  it('연장하면 응답의 새 만료 시각으로 바꾼다', async () => {
    mocks.unmask.mockResolvedValue({ expiresAt: '2026-12-22T10:30:00' });
    mocks.extend.mockResolvedValue({ expiresAt: '2026-12-22T10:59:00' });
    const { result } = renderUnmask();
    await act(() => result.current.unmask({ reason: 'REFUND', reasonText: null }));

    act(() => vi.advanceTimersByTime(29 * 60 * 1000));
    await act(() => result.current.extend());

    expect(mocks.extend).toHaveBeenCalledWith('PAYMENTS');
    expect(result.current.remainingMs).toBe(30 * 60 * 1000);
    expect(mocks.toast.success).toHaveBeenLastCalledWith('마스킹 해제 유효 시간을 연장했습니다.');
  });

  it('연장할 때 서버가 해제 필요라고 하면 바로 다시 가린다', async () => {
    mocks.unmask.mockResolvedValue({ expiresAt: '2026-12-22T10:30:00' });
    mocks.extend.mockRejectedValue(new Error('403'));
    mocks.errorType.mockResolvedValue('PERSONAL_INFO_UNMASK_REQUIRED');
    const { result } = renderUnmask();
    await act(() => result.current.unmask({ reason: 'REFUND', reasonText: null }));

    await act(() => result.current.extend());

    expect(result.current.isUnmasked).toBe(false);
    expect(mocks.toast.info).toHaveBeenCalledWith('마스킹 해제 유효 시간이 만료되었습니다.');
    expect(mocks.toast.error).not.toHaveBeenCalled();
  });

  it('연장이 다른 이유로 실패하면 해제를 유지하고 실패를 알린다', async () => {
    mocks.unmask.mockResolvedValue({ expiresAt: '2026-12-22T10:30:00' });
    mocks.extend.mockRejectedValue(new Error('500'));
    mocks.errorType.mockResolvedValue(undefined);
    const { result } = renderUnmask();
    await act(() => result.current.unmask({ reason: 'REFUND', reasonText: null }));

    await act(() => result.current.extend());

    expect(result.current.isUnmasked).toBe(true);
    expect(mocks.toast.error).toHaveBeenCalledTimes(1);
  });

  it('만료 시각을 읽을 수 없으면 해제하지 않고 오류를 던진다', async () => {
    mocks.unmask.mockResolvedValue({ expiresAt: 'invalid' });
    const { result } = renderUnmask();

    await expect(
      act(() => result.current.unmask({ reason: 'REFUND', reasonText: null })),
    ).rejects.toThrow();
    expect(result.current.isUnmasked).toBe(false);
  });

  it('페이지가 사라지면 전체 번호 캐시를 지운다', () => {
    const { unmount } = renderUnmask();
    mocks.removeQueries.mockClear();

    unmount();

    expect(mocks.removeQueries).toHaveBeenCalledTimes(1);
  });
});
