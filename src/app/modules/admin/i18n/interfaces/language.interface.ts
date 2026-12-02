export type StatusFilterType = 'ALL' | 'ACTIVE' | 'INACTIVE';

export interface FilterStateOptions {
  label: string;
  value: Exclude<StatusFilterType, 'ALL'>;
  severity: 'success' | 'secondary';
  description: string;
}

export interface LanguageData {
  id: string;
  name: string;
  code: string;
  direction: 'LTR' | 'RTL';
  image: string;
  isActive: boolean;
  isVisible: boolean;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LanguageTable extends LanguageData {}

export interface LanguageByIdResponse extends Omit<LanguageData, 'isDefault' | 'createdAt' | 'updatedAt'> {
  isDefault?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LanguagesParamsDataTable {
  sortBy: 'code' | 'name' | 'isVisible' | 'isActive' | 'createdAt' | 'updatedAt';
  limit: number;
  page: number;
  sortOrder: 'asc' | 'desc';
  filters?: {
    search?: string;
    state?: Omit<StatusFilterType, 'ALL'>;
  };
}

export interface LanguagesDataTable {
  total: number;
  rows: number;
  loading: boolean;
  data: Array<LanguageTable>;
}

export interface LanguageSummary {
  loading: boolean;
  data: LanguageSummaryResponse;
}

export interface LanguagesResponse {
  items: LanguageTable[];
  limit: number;
  page: number;
  total: number;
  totalPages: number;
}

export interface LanguageSummaryResponse {
  total: number;
  totalVisibles: number;
  translationProgress: number;
  default: {
    id: string;
    code: string;
    name: string;
    image: string;
  };
}

export interface LanguageExistResponse {
  available: boolean;
}

export interface LanguageCreate extends Omit<LanguageData, 'id' | 'image' | 'isActive' | 'isVisible' | 'isDefault' | 'createdAt' | 'updatedAt'> {
  flag: File;
}

export interface LanguageUpdate extends Omit<LanguageData, 'id' | 'image' | 'isDefault' | 'createdAt' | 'updatedAt'> {
  flag?: File | null;
}

export interface LanguageSelectOption {
  id: string;
  name: string;
  code?: string;
  image?: string;
}

export interface LanguageSelectParams {
  page: number;
  limit: number;
  search?: string;
}

export interface LanguageSelectResponse {
  items: LanguageSelectOption[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
