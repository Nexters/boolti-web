import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../queryKey';

interface Options {
  /** 열람 기간이 지난 공연은 집계 API 도 막힐 수 있어서, 그때는 화면이 오류를 직접 처리한다 */
  useErrorBoundary?: boolean;
}

const useShowEnteranceSummary = (showId: number, options: Options = {}) =>
  useQuery({ ...queryKeys.enterance.summary(showId), ...options });

export default useShowEnteranceSummary;
