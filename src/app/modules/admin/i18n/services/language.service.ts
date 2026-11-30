import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, delay, map, Observable, OperatorFunction, throwError } from 'rxjs';
import { ZodError } from 'zod';

import { environment } from '../../../../../environments/environment';
import {
  LanguageByIdResponse,
  LanguageCreate,
  LanguageExistResponse,
  LanguagesParamsDataTable,
  LanguagesResponse,
  LanguageSummaryResponse,
  LanguageUpdate,
} from '../interfaces';
import {
  languageByIdResponseSchema,
  languageExistResponseSchema,
  languagesResponseSchema,
  languageSummaryResponseSchema,
} from '../schemas/languages';

export type ApiError = HttpErrorResponse | ZodError;
export function catchApiError<T>(): OperatorFunction<T, T> {
  return (source: Observable<T>) =>
    source.pipe(
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse || error instanceof ZodError) {
          if (!(error instanceof HttpErrorResponse)) error.issues.forEach((issue) => console.log(issue.message));
          return throwError(() => error);
        }

        return throwError(() => error);
      }),
    );
}

@Service()
export class LanguageService {
  private readonly _http$ = inject(HttpClient);
  private readonly _url$ = environment.urlAdmin;
  private readonly _resource$ = 'languages';

  constructor() {}

  public getSummary() {
    return this._http$.get<LanguageSummaryResponse>(`${this._url$}/${this._resource$}/summary`).pipe(
      map((res: LanguageSummaryResponse) => languageSummaryResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public getAll(params: LanguagesParamsDataTable) {
    let paramsFilter = new HttpParams();
    if (params.limit !== undefined) paramsFilter = paramsFilter.set('limit', params.limit);
    if (params.page !== undefined) paramsFilter = paramsFilter.set('page', params.page);
    if (params.sortBy !== undefined) paramsFilter = paramsFilter.set('sortBy', params.sortBy);
    if (params.sortOrder !== undefined) paramsFilter = paramsFilter.set('sortOrder', params.sortOrder);
    if (params.filters !== undefined) paramsFilter = paramsFilter.set('filters', JSON.stringify(params.filters));

    return this._http$.get<LanguagesResponse>(`${this._url$}/languages`, { params: paramsFilter }).pipe(
      map((res: LanguagesResponse) => languagesResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public getById(id: string) {
    return this._http$.get<LanguageByIdResponse>(`${this._url$}/${this._resource$}/${id}`).pipe(
      map((res: LanguageByIdResponse) => languageByIdResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public existsCode(code: string, id?: string) {
    let params = new HttpParams().set('code', code);
    if (id) params = params.set('id', id);

    return this._http$.get<LanguageExistResponse>(`${this._url$}/${this._resource$}/conflict/code`, { params }).pipe(
      map((res: LanguageExistResponse) => languageExistResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public create(data: LanguageCreate) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('code', data.code);
    formData.append('flag', data.flag);
    formData.append('direction', data.direction);
    return this._http$.post(`${this._url$}/${this._resource$}`, formData).pipe(catchApiError());
  }

  public update(id: string, data: LanguageUpdate) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('code', data.code);
    formData.append('direction', data.direction);
    formData.append('isVisible', String(data.isVisible));
    formData.append('isActive', String(data.isActive));
    if (data.flag && data.flag instanceof File) formData.append('flag', data.flag);

    return this._http$.put(`${this._url$}/${this._resource$}/${id}`, formData).pipe(catchApiError(), delay(5000));
  }

  public delete(id: string) {
    return this._http$.delete(`${this._url$}/${this._resource$}/${id}`).pipe(catchApiError());
  }
}
