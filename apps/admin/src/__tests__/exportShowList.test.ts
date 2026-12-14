// jsdom의 Request는 Node의 AbortSignal을 거부해서 ky의 timeout 옵션과 충돌한다.
// fetch를 직접 스텁하므로 DOM은 필요 없고, window만 최소한으로 흉내 낸다.
// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { parseContentDispositionFileName } from '@boolti/api/src/utils';

describe('parseContentDispositionFileName', () => {
  it("filename*=UTF-8'' 로 온 한글 파일명을 푼다", () => {
    const name = '2026 울림소리 40주년 기념 OB×YB 합동공연_방문자_20261115.xlsx';
    expect(
      parseContentDispositionFileName(`attachment; filename*=UTF-8''${encodeURIComponent(name)}`),
    ).toBe(name);
  });

  it('filename* 이 없으면 filename 을 쓴다', () => {
    expect(parseContentDispositionFileName('attachment; filename="visitors.csv"')).toBe(
      'visitors.csv',
    );
  });

  it('대소문자, 언어 태그, 따옴표가 달라도 읽는다', () => {
    expect(
      parseContentDispositionFileName("attachment; FILENAME*=utf-8'ko'%ED%8C%8C%EC%9D%BC.csv"),
    ).toBe('파일.csv');
    expect(parseContentDispositionFileName('attachment; filename="a\\"b.csv"')).toBe('a"b.csv');
  });

  it('경로 문자를 지우고 빈 이름은 null', () => {
    expect(parseContentDispositionFileName("attachment; filename*=UTF-8''..%2F..%2Fx.csv")).toBe(
      'x.csv',
    );
    expect(parseContentDispositionFileName('attachment; filename=""')).toBeNull();
  });

  it('헤더가 없으면 null', () => {
    expect(parseContentDispositionFileName(null)).toBeNull();
    expect(parseContentDispositionFileName('attachment')).toBeNull();
  });
});

describe('exportShowList', () => {
  let requests: Array<{ url: string; method: string; body: unknown }>;

  beforeEach(() => {
    requests = [];
    vi.stubGlobal('window', {
      localStorage: { getItem: () => 'access-token', setItem: vi.fn(), removeItem: vi.fn() },
      navigator: { onLine: true, userAgent: 'vitest' },
    });
    vi.stubEnv('VITE_BASE_API_URL', 'https://api.example.test');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  const stubFetch = (response: Response) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: Request) => {
        requests.push({ url: input.url, method: input.method, body: await input.json() });
        return response;
      }),
    );
  };

  const loadExport = async () => {
    vi.resetModules();
    const { exportShowList } = await import('@boolti/api/src/mutations/useExportShowList');
    return exportShowList;
  };

  it('PRD 계약대로 POST 본문을 보내고 파일과 파일명을 돌려준다', async () => {
    const fileName = '공연_결제내역_20261212.zip';
    stubFetch(
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: {
          'content-type': 'application/zip',
          'content-disposition': `attachment; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        },
      }),
    );
    const exportShowList = await loadExport();

    const file = await exportShowList(104, {
      kind: 'payments',
      format: 'csv',
      reason: 'SETTLEMENT',
      reasonText: null,
      phone: 'MASKED',
      consentVersion: 'payment-v1',
    });

    expect(requests).toEqual([
      {
        url: 'https://api.example.test/web/v1/shows/104/payments/export',
        method: 'POST',
        body: {
          format: 'csv',
          reason: 'SETTLEMENT',
          reasonText: null,
          phone: 'MASKED',
          consentVersion: 'payment-v1',
        },
      },
    ]);
    expect(file.fileName).toBe(fileName);
    expect(file.blob.size).toBe(3);
  });

  it('열람 기간이 지나 403 이 오면 HTTPError 로 던진다', async () => {
    stubFetch(
      new Response(JSON.stringify({ type: 'ACCESS_PERIOD_EXPIRED' }), {
        status: 403,
        headers: { 'content-type': 'application/json' },
      }),
    );
    const exportShowList = await loadExport();

    await expect(
      exportShowList(104, {
        kind: 'visitors',
        format: 'xlsx',
        reason: 'ENTRY_CHECK',
        reasonText: null,
        phone: 'MASKED',
        consentVersion: 'visitor-v1',
      }),
    ).rejects.toMatchObject({ name: 'HTTPError', response: { status: 403 } });
  });

  it('토큰이 만료돼 401 이 오면 갱신한 뒤 같은 본문으로 한 번 더 보낸다', async () => {
    const exportBodies: unknown[] = [];
    const exportAuthHeaders: Array<string | null> = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: Request) => {
        if (input.url.includes('/login/refresh')) {
          return new Response(JSON.stringify({ accessToken: 'new', refreshToken: 'new' }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          });
        }
        exportBodies.push(await input.clone().json());
        exportAuthHeaders.push(input.headers.get('authorization'));
        return exportBodies.length === 1
          ? new Response('{}', { status: 401, headers: { 'content-type': 'application/json' } })
          : new Response(new Uint8Array([1]), { status: 200 });
      }),
    );
    const exportShowList = await loadExport();

    const file = await exportShowList(104, {
      kind: 'visitors',
      format: 'csv',
      reason: 'ENTRY_CHECK',
      reasonText: null,
      phone: 'MASKED',
      consentVersion: 'visitor-v1',
    });

    expect(exportBodies).toHaveLength(2);
    expect(exportBodies[1]).toEqual(exportBodies[0]);
    expect(exportAuthHeaders).toEqual(['Bearer access-token', 'Bearer new']);
    expect(file.blob.size).toBe(1);
  });
});
