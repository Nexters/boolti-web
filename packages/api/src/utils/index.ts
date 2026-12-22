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

interface ErrorBody {
  type?: string;
  errorTraceId?: string;
  detail?: string;
}

/** 오류 응답 본문을 읽는다. 원래 응답은 다른 곳에서도 읽을 수 있게 복사본을 읽는다. */
const readErrorBody = async (error: HTTPError): Promise<ErrorBody> => {
  try {
    const body = (await error.response.clone().json()) as Record<string, unknown> | null;
    const text = (value: unknown) => (typeof value === 'string' ? value : undefined);
    return {
      // 서버는 type 에 담고, 다운로드 PRD 는 code 라고 적어서 둘 다 본다.
      type: text(body?.type) ?? text(body?.code),
      errorTraceId: text(body?.errorTraceId),
      detail: text(body?.detail),
    };
  } catch {
    return {};
  }
};

/** 오류 응답 본문의 종류 값을 읽는다. HTTP 오류가 아니거나 본문이 JSON 이 아니면 undefined. */
export const getHttpErrorType = async (error: unknown): Promise<string | undefined> => {
  if (error instanceof CustomHttpError && error.type) return error.type;
  if (!(error instanceof HTTPError)) return undefined;
  return (await readErrorBody(error)).type;
};

/**
 * HTTP 오류를 본문의 type, errorTraceId, detail 이 담긴 CustomHttpError 로 바꿔 던진다.
 * react-query 의 useErrorBoundary 판단처럼 오류 종류를 동기로 봐야 하는 조회에 쓴다.
 */
export const withHttpErrorType = async <T>(request: Promise<T>): Promise<T> => {
  try {
    return await request;
  } catch (error) {
    if (!(error instanceof HTTPError) || error instanceof CustomHttpError) throw error;
    const body = await readErrorBody(error);
    throw new CustomHttpError({
      request: error.request,
      response: error.response,
      options: error.options,
      customOptions: {
        errorTraceId: body.errorTraceId ?? '',
        type: body.type ?? 'UNKNOWN',
        detail: body.detail ?? error.message,
      },
    });
  }
};

/**
 * 서버가 오프셋 없이 보내는 한국 시간(yyyy-MM-ddTHH:mm:ss)을 Date 로 읽는다.
 * new Date 에 그대로 넣으면 브라우저 시간대로 읽혀서 +09:00 을 붙인다. 읽을 수 없으면 null.
 */
export const parseKstDateTime = (value: string | null | undefined) => {
  if (!value) return null;
  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  const date = new Date(hasOffset ? value : `${value}+09:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};
