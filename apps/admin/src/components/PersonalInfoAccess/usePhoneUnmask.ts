import {
  getHttpErrorType,
  parseKstDateTime,
  PERSONAL_INFO_ERROR_TYPE,
  useExtendPersonalInfoUnmask,
  useQueryClient,
  useUnmaskPersonalInfo,
} from '@boolti/api';
import { useToast } from '@boolti/ui';
import { useCallback, useEffect } from 'react';

import { PERSONAL_INFO_TARGET, PersonalInfoKind, UNMASK_TOAST } from './constants';
import type { PhoneUnmaskFormValues } from './PhoneUnmaskForm';
import useUnmaskTimer from './useUnmaskTimer';

type QueryKey = readonly unknown[];

interface Options {
  showId: number;
  kind: PersonalInfoKind;
  /**
   * 전체 번호를 담는 목록 쿼리 키의 앞부분. 다시 가릴 때 이 아래에서 unmasked=true 로 받은 캐시를 지운다.
   * 목록 쿼리 키는 마지막 값이 unmasked 여야 한다.
   */
  listQueryKey: QueryKey;
}

const isUnmaskedListQuery = (queryKey: QueryKey) => {
  const values = queryKey.flat(Infinity);
  return values[values.length - 1] === true;
};

/**
 * 연락처 마스킹 해제 상태. 해제·연장 API 가 준 만료 시각까지 전체 번호를 보여 준다.
 * 상태를 페이지 메모리에만 두어서 새로고침하거나 다른 탭으로 옮기면 다시 가려진다(피그마).
 */
const usePhoneUnmask = ({ showId, kind, listQueryKey }: Options) => {
  const toast = useToast();
  const queryClient = useQueryClient();
  const unmaskMutation = useUnmaskPersonalInfo(showId);
  const extendMutation = useExtendPersonalInfoUnmask(showId);
  const target = PERSONAL_INFO_TARGET[kind];

  const removeUnmaskedList = useCallback(() => {
    queryClient.removeQueries({
      queryKey: listQueryKey,
      predicate: (query) => isUnmaskedListQuery(query.queryKey),
    });
    // listQueryKey 는 렌더마다 새 배열이라 내용으로 비교한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryClient, JSON.stringify(listQueryKey)]);

  const timer = useUnmaskTimer({
    onExpire: () => {
      removeUnmaskedList();
      toast.info(UNMASK_TOAST.expired);
    },
  });
  const { start, extend: extendTimer, stop } = timer;

  /** 서버가 해제가 끝났다고 알려 오면(403 PERSONAL_INFO_UNMASK_REQUIRED) 바로 다시 가린다. */
  const expire = useCallback(() => {
    stop();
    removeUnmaskedList();
    toast.info(UNMASK_TOAST.expired);
  }, [removeUnmaskedList, stop, toast]);

  const unmask = useCallback(
    async ({ reason, reasonText }: PhoneUnmaskFormValues) => {
      const { expiresAt } = await unmaskMutation.mutateAsync({
        target,
        reason,
        reasonText,
        agreed: true,
      });
      const expiresDate = parseKstDateTime(expiresAt);
      if (!expiresDate) throw new Error(`[usePhoneUnmask] expiresAt 을 읽지 못함: ${expiresAt}`);
      start(expiresDate.getTime());
      toast.success(UNMASK_TOAST.unmasked);
    },
    [start, target, toast, unmaskMutation],
  );

  const extend = useCallback(async () => {
    try {
      const { expiresAt } = await extendMutation.mutateAsync(target);
      const expiresDate = parseKstDateTime(expiresAt);
      if (!expiresDate) throw new Error(`[usePhoneUnmask] expiresAt 을 읽지 못함: ${expiresAt}`);
      extendTimer(expiresDate.getTime());
      toast.success(UNMASK_TOAST.extended);
    } catch (error) {
      if ((await getHttpErrorType(error)) === PERSONAL_INFO_ERROR_TYPE.UNMASK_REQUIRED) {
        expire();
        return;
      }
      toast.error(UNMASK_TOAST.extendFailed);
    }
  }, [expire, extendMutation, extendTimer, target, toast]);

  // 다른 탭으로 옮겨 페이지가 사라지면 전체 번호 캐시도 남기지 않는다.
  useEffect(() => removeUnmaskedList, [removeUnmaskedList]);

  return {
    isUnmasked: timer.isUnmasked,
    remainingMs: timer.remainingMs,
    unmask,
    extend,
    expire,
    isExtending: extendMutation.isLoading,
  };
};

export default usePhoneUnmask;
