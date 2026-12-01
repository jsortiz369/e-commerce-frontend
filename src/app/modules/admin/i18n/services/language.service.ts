import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, Observable, OperatorFunction, throwError } from 'rxjs';
import { ZodError } from 'zod';

import { environment } from '../../../../../environments/environment';
import * as IL from '../interfaces';
import * as schemas from '../schemas/languages';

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
    return this._http$.get<IL.LanguageSummaryResponse>(`${this._url$}/${this._resource$}/summary`).pipe(
      map((res: IL.LanguageSummaryResponse) => schemas.languageSummaryResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public getAll(params: IL.LanguagesParamsDataTable) {
    let paramsFilter = new HttpParams();
    if (params.limit !== undefined) paramsFilter = paramsFilter.set('limit', params.limit);
    if (params.page !== undefined) paramsFilter = paramsFilter.set('page', params.page);
    if (params.sortBy !== undefined) paramsFilter = paramsFilter.set('sortBy', params.sortBy);
    if (params.sortOrder !== undefined) paramsFilter = paramsFilter.set('sortOrder', params.sortOrder);
    if (params.filters !== undefined) paramsFilter = paramsFilter.set('filters', JSON.stringify(params.filters));

    return this._http$.get<IL.LanguagesResponse>(`${this._url$}/languages`, { params: paramsFilter }).pipe(
      map((res: IL.LanguagesResponse) => schemas.languagesResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public getSelect(params?: IL.LanguageSelectParams): Observable<IL.LanguageSelectResponse> {
    let httpParams = new HttpParams();
    if (params?.limit !== undefined) httpParams = httpParams.set('limit', params.limit);
    if (params?.page !== undefined) httpParams = httpParams.set('page', params.page);
    if (params?.search) httpParams = httpParams.set('search', params.search);

    return this._http$
      .get<IL.LanguageSelectResponse | IL.LanguageSelectOption[]>(`${this._url$}/${this._resource$}/select`, {
        params: httpParams,
      })
      .pipe(
        map((res) => {
          if (Array.isArray(res)) {
            return { items: res, total: res.length, page: 1, limit: res.length, totalPages: 1 };
          }
          return {
            items: res?.items ?? [],
            total: res?.total ?? res?.items?.length ?? 0,
            page: res?.page ?? params?.page ?? 1,
            limit: res?.limit ?? params?.limit ?? 20,
            totalPages: res?.totalPages ?? 1,
          };
        }),
        catchError(() =>
          this.getAll({
            sortBy: 'name',
            sortOrder: 'asc',
            page: params?.page ?? 1,
            limit: params?.limit ?? 50,
            filters: params?.search ? { search: params.search } : undefined,
          }).pipe(
            map((res) => ({
              items: res.items.map((item) => ({
                id: item.id,
                name: item.name,
                code: item.code,
                image: item.image,
              })),
              total: res.total,
              page: res.page,
              limit: res.limit,
              totalPages: res.totalPages,
            })),
          ),
        ),
        catchApiError(),
      );
  }

  public getById(id: string) {
    return this._http$.get<IL.LanguageByIdResponse>(`${this._url$}/${this._resource$}/${id}`).pipe(
      map((res: IL.LanguageByIdResponse) => schemas.languageByIdResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public existsCode(code: string, id?: string) {
    let params = new HttpParams().set('code', code);
    if (id) params = params.set('id', id);

    return this._http$.get<IL.LanguageExistResponse>(`${this._url$}/${this._resource$}/conflict/code`, { params }).pipe(
      map((res: IL.LanguageExistResponse) => schemas.languageExistResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public create(data: IL.LanguageCreate) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('code', data.code);
    formData.append('flag', data.flag);
    formData.append('direction', data.direction);
    return this._http$.post(`${this._url$}/${this._resource$}`, formData).pipe(catchApiError());
  }

  public update(id: string, data: IL.LanguageUpdate) {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('code', data.code);
    formData.append('direction', data.direction);
    formData.append('isVisible', String(data.isVisible));
    formData.append('isActive', String(data.isActive));
    if (data.flag && data.flag instanceof File) formData.append('flag', data.flag);

    return this._http$.put(`${this._url$}/${this._resource$}/${id}`, formData).pipe(catchApiError());
  }

  public delete(id: string) {
    return this._http$.delete(`${this._url$}/${this._resource$}/${id}`).pipe(catchApiError());
  }
}
