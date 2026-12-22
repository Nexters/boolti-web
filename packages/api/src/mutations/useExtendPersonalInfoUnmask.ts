import { useMutation } from '@tanstack/react-query';

import { fetcher } from '../fetcher';
import { PersonalInfoTarget, PersonalInfoUnmaskResponse } from '../types';

/**
 * 마스킹 해제 시간을 30분으로 다시 늘린다. 사유는 다시 받지 않는다.
 * 해제가 이미 끝났으면 403 PERSONAL_INFO_UNMASK_REQUIRED.
 */
export const extendPersonalInfoUnmask = (showId: number, target: PersonalInfoTarget) =>
  fetcher.post<PersonalInfoUnmaskResponse>(`web/v1/shows/${showId}/personal-info/unmask/extend`, {
    json: { target },
  });

const useExtendPersonalInfoUnmask = (showId: number) =>
  useMutation((target: PersonalInfoTarget) => extendPersonalInfoUnmask(showId, target));

export default useExtendPersonalInfoUnmask;
