import { Observable } from 'rxjs';

export interface LazySelectFetchParams {
  page: number;
  limit: number;
  search?: string;
}

export interface LazySelectPageResponse<T> {
  items: T[];
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export type LazySelectFetchFn<T> = (params: LazySelectFetchParams) => Observable<LazySelectPageResponse<T>>;

export type LazySelectOptionItem<T> = T & {
  isSkeleton?: boolean;
};

export interface LazySelectState<T> {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  total: number;
  totalPages: number;
  limit: number;
  page: number;
  loading: boolean;
  search: string;
  data: T[];
}
