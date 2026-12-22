// @vitest-environment node
// 개인정보 API 응답을 읽는 유틸 검증
// 1) 서버가 오프셋 없이 주는 한국 시간을 브라우저 시간대와 관계없이 한국 시간으로 읽는지
// 2) 403 본문의 오류 종류를 type 과 code 어느 쪽으로 와도 읽는지
// 3) 조회 오류를 오류 종류가 담긴 CustomHttpError 로 바꿔 던지는지
import { describe, expect, it } from 'vitest';

import { CustomHttpError } from '@boolti/api/src/CustomHttpError';
import { getHttpErrorType, parseKstDateTime, withHttpErrorType } from '@boolti/api/src/utils';

// admin 은 ky 에 직접 의존하지 않아(Yarn PnP) CustomHttpError 의 부모인 ky 의 HTTPError 를 꺼내 쓴다.
type HttpErrorClass = new (
  response: Response,
  request: Request,
  options: object,
) => Error & {
  response: Response;
};
const HTTPError = Object.getPrototypeOf(CustomHttpError) as HttpErrorClass;

const httpError = (status: number, body: unknown) =>
  new HTTPError(
    new Response(JSON.stringify(body), { status }),
    new Request('https://api.example.test/web/v1/shows/1/tickets'),
    {},
  );

describe('parseKstDateTime', () => {
  it('오프셋이 없으면 한국 시간으로 읽는다', () => {
    expect(parseKstDateTime('2026-12-22T10:30:00')?.toISOString()).toBe('2026-12-22T01:30:00.000Z');
  });

  it('오프셋이 있으면 그대로 읽는다', () => {
    expect(parseKstDateTime('2026-12-22T10:30:00Z')?.toISOString()).toBe(
      '2026-12-22T10:30:00.000Z',
    );
  });

  it('비었거나 읽을 수 없으면 null', () => {
    expect(parseKstDateTime(null)).toBeNull();
    expect(parseKstDateTime('')).toBeNull();
    expect(parseKstDateTime('not-a-date')).toBeNull();
  });
});

describe('getHttpErrorType', () => {
  it('본문의 type 을 읽는다', async () => {
    const error = httpError(403, { type: 'PERSONAL_INFO_UNMASK_REQUIRED' });
    await expect(getHttpErrorType(error)).resolves.toBe('PERSONAL_INFO_UNMASK_REQUIRED');
  });

  it('type 이 없으면 code 를 읽는다', async () => {
    const error = httpError(403, { code: 'ACCESS_PERIOD_EXPIRED' });
    await expect(getHttpErrorType(error)).resolves.toBe('ACCESS_PERIOD_EXPIRED');
  });

  it('본문을 여러 번 읽어도 된다', async () => {
    const error = httpError(403, { type: 'ACCESS_PERIOD_EXPIRED' });
    await getHttpErrorType(error);
    await expect(error.response.json()).resolves.toEqual({ type: 'ACCESS_PERIOD_EXPIRED' });
  });

  it('HTTP 오류가 아니면 undefined', async () => {
    await expect(getHttpErrorType(new Error('network'))).resolves.toBeUndefined();
  });
});

describe('withHttpErrorType', () => {
  it('HTTP 오류를 본문의 종류, trace ID, detail 이 담긴 CustomHttpError 로 바꾼다', async () => {
    const error = httpError(403, {
      type: 'ACCESS_PERIOD_EXPIRED',
      errorTraceId: 'trace-1',
      detail: '열람 기간이 지났습니다.',
    });
    const thrown = await withHttpErrorType(Promise.reject(error)).catch((e: unknown) => e);

    expect(thrown).toBeInstanceOf(CustomHttpError);
    expect(thrown).toMatchObject({
      type: 'ACCESS_PERIOD_EXPIRED',
      errorTraceId: 'trace-1',
      detail: '열람 기간이 지났습니다.',
      status: 403,
    });
  });

  it('바꾼 뒤에도 원래 응답 본문을 읽을 수 있다(오류 화면이 다시 읽는다)', async () => {
    const error = httpError(500, { type: 'UNKNOWN', errorTraceId: 'trace-2' });
    const thrown = (await withHttpErrorType(Promise.reject(error)).catch(
      (e: unknown) => e,
    )) as CustomHttpError;

    await expect(thrown.response.json()).resolves.toMatchObject({ errorTraceId: 'trace-2' });
  });

  it('HTTP 오류가 아니면 그대로 던진다', async () => {
    const error = new TypeError('Failed to fetch');
    await expect(withHttpErrorType(Promise.reject(error))).rejects.toBe(error);
  });

  it('성공하면 값을 그대로 돌려준다', async () => {
    await expect(withHttpErrorType(Promise.resolve({ ok: true }))).resolves.toEqual({ ok: true });
  });
});
