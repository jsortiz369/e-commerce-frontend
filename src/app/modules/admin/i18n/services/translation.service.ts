import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { delay, map } from 'rxjs';

import { environment } from '../../../../../environments/environment';
import {
  TranslationByIdResponse,
  TranslationCreate,
  TranslationExistResponse,
  TranslationKeySelectParams,
  TranslationKeySelectResponse,
  TranslationsParamsDataTable,
  TranslationsResponse,
  TranslationUpdate,
} from '../interfaces';
import {
  translationByIdResponseSchema,
  translationExistResponseSchema,
  translationKeySelectResponseSchema,
  translationsResponseSchema,
} from '../schemas/translations';
import { catchApiError } from '../../../../shared/utils/api-error.util';

@Service()
export class TranslationService {
  private readonly _http$ = inject(HttpClient);
  private readonly _url$ = environment.urlAdmin;
  private readonly _resource$ = 'translations';
  private readonly _resourceStatics$ = 'translation-keys';

  public getAll(params: TranslationsParamsDataTable) {
    let paramsFilter = new HttpParams();
    if (params.limit !== undefined) paramsFilter = paramsFilter.set('limit', params.limit);
    if (params.page !== undefined) paramsFilter = paramsFilter.set('page', params.page);
    if (params.sortBy !== undefined) paramsFilter = paramsFilter.set('sortBy', params.sortBy);
    if (params.sortOrder !== undefined) paramsFilter = paramsFilter.set('sortOrder', params.sortOrder);
    if (params.filters !== undefined) paramsFilter = paramsFilter.set('filters', JSON.stringify(params.filters));

    return this._http$.get<TranslationsResponse>(`${this._url$}/${this._resource$}`, { params: paramsFilter }).pipe(
      map((res: TranslationsResponse) => translationsResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public getById(id: string) {
    return this._http$.get<TranslationByIdResponse>(`${this._url$}/${this._resource$}/${id}`).pipe(
      map((res: TranslationByIdResponse) => translationByIdResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public getKeysSelect(params: TranslationKeySelectParams) {
    let httpParams = new HttpParams().set('page', params.page).set('limit', params.limit);
    if (params.search && params.search.trim().length > 0) httpParams = httpParams.set('search', params.search.trim());

    return this._http$.get<TranslationKeySelectResponse>(`${this._url$}/${this._resourceStatics$}/select`, { params: httpParams }).pipe(
      map((res: TranslationKeySelectResponse) => translationKeySelectResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public existsTranslationKeyAndLanguage(translationKeyId: string, languageId: string, id?: string) {
    let httpParams = new HttpParams().set('translationKeyId', translationKeyId).set('languageId', languageId);
    if (id) httpParams = httpParams.set('id', id);
    return this._http$.get<TranslationExistResponse>(`${this._url$}/${this._resource$}/conflict/key-and-language`, { params: httpParams }).pipe(
      map((res: TranslationExistResponse) => translationExistResponseSchema.parse(res)),
      catchApiError(),
    );
  }

  public create(data: TranslationCreate) {
    return this._http$.post(`${this._url$}/${this._resource$}`, data).pipe(catchApiError());
  }

  public update(id: string, data: TranslationUpdate) {
    return this._http$.put(`${this._url$}/${this._resource$}/${id}`, data).pipe(catchApiError(), delay(5000));
  }

  public delete(id: string) {
    return this._http$.delete(`${this._url$}/${this._resource$}/${id}`).pipe(catchApiError());
  }
}
