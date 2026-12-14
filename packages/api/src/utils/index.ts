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
 * filename* 이 없으면 filename="..." 을 쓰고, 둘 다 없거나 비어 있으면 null.
 * 경로 문자가 섞여 와도 마지막 이름만 남긴다.
 */
export const parseContentDispositionFileName = (header: string | null) => {
  if (!header) return null;

  const toSafeName = (name: string) => {
    const baseName = name
      .split(/[\\/]/)
      .pop()!
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .trim();
    return baseName === '' || baseName === '.' || baseName === '..' ? null : baseName;
  };

  const encoded = header.match(/filename\*\s*=\s*"?utf-8'[\w-]*'([^;"]+)"?/i);
  if (encoded) {
    try {
      const name = toSafeName(decodeURIComponent(encoded[1].trim()));
      if (name) return name;
    } catch {
      // 잘못 인코딩된 값이면 아래 filename 으로 넘어간다.
    }
  }

  const plain = header.match(/filename\s*=\s*("((?:\\.|[^"\\])*)"|[^;]+)/i);
  if (plain) {
    const raw = plain[2] !== undefined ? plain[2].replace(/\\(.)/g, '$1') : plain[1];
    return toSafeName(raw);
  }

  return null;
};
