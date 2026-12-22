import { useMutation } from '@tanstack/react-query';

import { fetcher } from '../fetcher';
import { PersonalInfoUnmaskRequest, PersonalInfoUnmaskResponse } from '../types';

/** 연락처 마스킹을 해제한다. 서버는 사유와 동의를 기록하고 해제가 끝나는 시각을 돌려준다. */
export const unmaskPersonalInfo = (showId: number, body: PersonalInfoUnmaskRequest) =>
  fetcher.post<PersonalInfoUnmaskResponse>(`web/v1/shows/${showId}/personal-info/unmask`, {
    json: body,
  });

const useUnmaskPersonalInfo = (showId: number) =>
  useMutation((body: PersonalInfoUnmaskRequest) => unmaskPersonalInfo(showId, body));

export default useUnmaskPersonalInfo;
