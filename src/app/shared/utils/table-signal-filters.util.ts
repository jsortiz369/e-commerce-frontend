import { computed, effect, Signal, signal, untracked } from '@angular/core';
import { debounce, FieldTree, form } from '@angular/forms/signals';
import { FilterMetadata } from 'primeng/api';
import { Table } from 'primeng/table';

export interface TableColumnFilterValue {
  value: string;
  matchMode: string;
}

export interface TableSignalFilterFieldConfig<TValue = unknown> {
  tableField?: string;
  display?: 'row' | 'menu';
  matchMode?: string;
  debounceMs?: number;
  formatLabel?: (value: NonNullable<TValue>) => string;
}

export interface TableSignalFiltersConfig<T extends Record<string, any>> {
  table: Signal<Table | undefined>;
  initial: T;
  fields?: { [K in keyof T]?: TableSignalFilterFieldConfig<T[K]> };
}

export interface TableSignalFiltersRef<T extends Record<string, any>> {
  readonly form: FieldTree<T>;
  readonly value: Signal<T>;
  readonly summary: Signal<string>;
  readonly hasActive: Signal<boolean>;
  readonly activeColumnsCount: Signal<number>;
  syncFromEvent: (eventFilters?: Record<string, FilterMetadata | FilterMetadata[] | undefined>) => void;
  clear: () => void;
  reset: () => void;
}

export function extractTableFilterValue(filterMeta: unknown): string {
  if (!filterMeta) return '';
  const item = Array.isArray(filterMeta) ? filterMeta[0] : filterMeta;
  const val = (item as { value?: unknown } | undefined)?.value;
  return typeof val === 'string' ? val.trim() : '';
}

export function extractTableColumnFilter(filterMeta: unknown): TableColumnFilterValue | undefined {
  if (!filterMeta) return undefined;
  const item = Array.isArray(filterMeta) ? filterMeta[0] : filterMeta;
  const raw = item as { value?: unknown; matchMode?: string } | undefined;
  const value = typeof raw?.value === 'string' ? raw.value.trim() : '';
  if (!value) return undefined;

  return { value, matchMode: raw?.matchMode ?? 'contains' };
}

function normalizeFilterValue(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  return typeof raw === 'string' ? raw.trim() : String(raw).trim();
}

export function createTableSignalFilters<T extends Record<string, any>>(config: TableSignalFiltersConfig<T>): TableSignalFiltersRef<T> {
  const keys = Object.keys(config.initial) as Array<keyof T & string>;
  const model = signal<T>({ ...config.initial });

  const resolveFieldMeta = (key: keyof T & string) => {
    const fieldCfg = config.fields?.[key];
    const tableField = fieldCfg?.tableField ?? key;
    const display = fieldCfg?.display ?? 'row';
    const matchMode = fieldCfg?.matchMode ?? (display === 'menu' ? 'equals' : 'contains');
    return { fieldCfg, tableField, display, matchMode };
  };

  const filtersForm = form(model, (schema) => {
    for (const key of keys) {
      const debounceMs = config.fields?.[key]?.debounceMs;
      if (debounceMs && debounceMs > 0) debounce((schema as Record<string, any>)[key], debounceMs);
    }
  });

  const syncTableField = (table: Table, key: keyof T & string, normalizedValue: string): void => {
    const { tableField, display, matchMode } = resolveFieldMeta(key);
    const existing = table.filters[tableField];
    const current = Array.isArray(existing) ? existing[0] : existing;
    const nextValue = normalizedValue || null;

    if (display === 'menu') {
      table.filters[tableField] = [
        {
          value: nextValue,
          matchMode: current?.matchMode ?? matchMode,
          operator: current?.operator ?? 'and',
        },
      ];
      return;
    }

    table.filters[tableField] = { value: nextValue, matchMode: current?.matchMode ?? matchMode };
  };

  effect(() => {
    const currentValues = model();
    const dt = untracked(() => config.table());
    if (!dt) return;

    let anyChanged = false;
    for (const key of keys) {
      const { tableField } = resolveFieldMeta(key);
      const nextVal = normalizeFilterValue(currentValues[key]);
      const currentTableVal = extractTableFilterValue(dt.filters?.[tableField]);

      if (nextVal !== currentTableVal) {
        syncTableField(dt, key, nextVal);
        anyChanged = true;
      }
    }

    if (anyChanged) dt._filter();
  });

  const summary = computed(() => {
    const currentValues = model();
    const parts: string[] = [];

    for (const key of keys) {
      const raw = currentValues[key];
      const normalized = normalizeFilterValue(raw);
      if (!normalized) continue;

      const formatter = config.fields?.[key]?.formatLabel;
      const formatted = formatter ? formatter(raw as NonNullable<T[typeof key]>) : normalized;
      if (formatted) parts.push(formatted);
    }

    return parts.join(', ');
  });

  const activeColumnsCount = computed(() => {
    const currentValues = model();
    let count = 0;

    for (const key of keys) {
      const { tableField } = resolveFieldMeta(key);
      if (tableField === 'global') continue;
      if (normalizeFilterValue(currentValues[key]).length > 0) count++;
    }

    return count;
  });

  const hasActive = computed(() => summary().length > 0);
  const syncFromEvent = (eventFilters?: Record<string, FilterMetadata | FilterMetadata[] | undefined>): void => {
    if (!eventFilters) return;
    const currentValues = untracked(() => model());
    let patch: Partial<T> | null = null;

    for (const key of keys) {
      const { tableField } = resolveFieldMeta(key);
      if (tableField === 'global') continue;

      const eventVal = extractTableFilterValue(eventFilters[tableField]);
      const modelVal = normalizeFilterValue(currentValues[key]);

      if (!eventVal && modelVal) {
        patch ??= {};
        patch[key] = config.initial[key];
      }
    }

    if (patch) model.update((prev) => ({ ...prev, ...patch }));
  };

  const reset = (): void => {
    model.set({ ...config.initial });
    const dt = config.table();
    if (!dt) return;

    for (const key of keys) syncTableField(dt, key, '');
  };

  const clear = (): void => {
    model.set({ ...config.initial });
    config.table()?.clear();
  };

  return {
    form: filtersForm,
    value: model.asReadonly(),
    summary,
    hasActive,
    activeColumnsCount,
    syncFromEvent,
    clear,
    reset,
  };
}
