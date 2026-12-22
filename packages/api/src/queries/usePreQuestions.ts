import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../queryKey';

interface Options {
  enabled?: boolean;
  /** 방문자 관리처럼 사전 질문이 부가 정보인 화면은 실패해도 오류 화면으로 보내지 않는다 */
  useErrorBoundary?: boolean;
}

const usePreQuestions = (showId: number, options: Options = {}) =>
  useQuery({ ...queryKeys.preQuestion.list(showId), ...options });

export default usePreQuestions;
