import { useMutation } from '@tanstack/react-query';

import { instance } from '../fetcher';
import { ShowExportFile, ShowExportRequest } from '../types/showExport';
import { parseContentDispositionFileName } from '../utils';

const DEFAULT_FILE_NAME: Record<ShowExportRequest['kind'], string> = {
  visitors: '방문자',
  payments: '결제내역',
};

/**
 * 결제·방문자 정보 파일을 받는다. 서버가 권한, 열람 기간, 연락처 가림을 확인하고 파일을 만든다.
 * 오류는 ky 의 HTTPError 로 던진다. 열람 기간이 지나면 403 에 ACCESS_PERIOD_EXPIRED 가 온다(getHttpErrorType 으로 읽는다).
 */
export const exportShowList = async (
  showId: number,
  { kind, ...body }: ShowExportRequest,
): Promise<ShowExportFile> => {
  const response = await instance.post(`web/v1/shows/${showId}/${kind}/export`, {
    json: body,
    // 생성에 시간이 걸릴 수 있다. 서버 타임아웃(30초)보다 조금 길게 기다린다.
    timeout: 35_000,
  });

  const blob = await response.blob();
  const fileName =
    parseContentDispositionFileName(response.headers.get('content-disposition')) ??
    `${DEFAULT_FILE_NAME[kind]}.${body.format === 'csv' ? (kind === 'payments' ? 'zip' : 'csv') : 'xlsx'}`;

  return { blob, fileName };
};

const useExportShowList = (showId: number) =>
  useMutation((request: ShowExportRequest) => exportShowList(showId, request));

export default useExportShowList;
