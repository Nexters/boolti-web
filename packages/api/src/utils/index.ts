import { HTTPError } from 'ky';
import { ERROR_CODE } from '../constants';
import { CustomHttpError } from '../CustomHttpError';

export const checkIsHttpError = (error: Error): error is HTTPError => error instanceof HTTPError;

export const checkIsAuthError = (error: HTTPError) =>
  error.response.status === ERROR_CODE.UNAUTHROIZED.status ||
  error.response.status === ERROR_CODE.FORBIDDEN.status;

export function checkIsCustomHttpError(error: Error): error is CustomHttpError {
  return error.name === 'CustomHttpError';
}

/**
 * Content-Disposition 헤더에서 파일명을 꺼낸다.
 * 서버는 한글 파일명을 filename*=UTF-8''{URL 인코딩} 으로 보낸다(다운로드 PRD).
 * filename* 이 없으면 filename="..." 을 쓰고, 둘 다 없으면 null.
 */
export const parseContentDispositionFileName = (header: string | null) => {
  if (!header) return null;

  const encoded = header.match(/filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim().replace(/^"|"$/g, ''));
    } catch {
      // 잘못 인코딩된 값이면 아래 filename 으로 넘어간다.
    }
  }

  const plain = header.match(/filename\s*=\s*("([^"]*)"|[^;]+)/);
  if (plain) {
    return (plain[2] ?? plain[1]).trim();
  }

  return null;
};
