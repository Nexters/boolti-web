import type { NormalizedOptions } from 'ky';
import { HTTPError } from 'ky';

import { ERROR_CODE } from './constants';

/** ERROR_CODE 에 없는 서버 오류 종류(예: ACCESS_PERIOD_EXPIRED)도 담는다. */
type CustomHttpErrorType = keyof typeof ERROR_CODE | (string & NonNullable<unknown>);

interface CustomHttpErrorOptions {
  errorTraceId: string;
  type: CustomHttpErrorType;
  detail: string;
}

export interface CustomHttpErrorParams {
  response: Response;
  request: Request;
  options: NormalizedOptions;
  customOptions?: CustomHttpErrorOptions;
}

export class CustomHttpError extends HTTPError {
  public errorTraceId?: string;
  public type?: CustomHttpErrorType;
  public detail?: string;
  public status: number;

  constructor({ request, response, options, customOptions }: CustomHttpErrorParams) {
    super(response, request, options);

    this.name = 'CustomHttpError';
    this.errorTraceId = customOptions?.errorTraceId;
    this.type = customOptions?.type;
    this.detail = customOptions?.detail;
    this.status = response.status;
  }
}
