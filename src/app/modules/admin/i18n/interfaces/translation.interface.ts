export interface TranslationLanguageRef {
  id: string;
  name: string;
  code: string;
  image: string;
}

export interface TranslationTable {
  id: string;
  value: string;
  translationKey: string;
  language: Pick<TranslationLanguageRef, 'name' | 'image'>;
  createdAt: Date;
  updatedAt: Date;
}

export interface TranslationByIdResponse {
  id: string;
  value: string;
  translationKey: TranslationKeySelectOption;
  language: TranslationLanguageRef;
  createdAt: Date;
  updatedAt: Date;
}

export interface TranslationColumnFilter {
  value: string;
  matchMode: string;
}

export interface TranslationsParamsDataTable {
  sortBy: 'translationKey' | 'value' | 'language' | 'createdAt';
  limit: number;
  page: number;
  sortOrder: 'asc' | 'desc';
  filters?: {
    search?: string;
    languageId?: string;
    language?: TranslationColumnFilter;
    translationKey?: TranslationColumnFilter;
  };
}

export interface TranslationsDataTable {
  total: number;
  rows: number;
  loading: boolean;
  data: Array<TranslationTable>;
}

export interface TranslationsResponse {
  items: TranslationTable[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
}

export interface TranslationKeySelectOption {
  id: string;
  key: string;
}

export interface TranslationKeySelectParams {
  page: number;
  limit: number;
  search?: string;
}

export interface TranslationKeySelectResponse {
  items: TranslationKeySelectOption[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface TranslationCreate {
  languageId: string;
  translationKeyId: string;
  value: string;
}

export interface TranslationUpdate {
  languageId: string;
  translationKeyId: string;
  value: string;
}

export interface TranslationExistResponse {
  available: boolean;
}
