import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  contentChild,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  model,
  OnDestroy,
  OnInit,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular/p-icon';
import { debounceTime, distinctUntilChanged, Observable, Subject, Subscription } from 'rxjs';
import { SkeletonModule } from 'primeng/skeleton';
import { Select, SelectChangeEvent, SelectFilterEvent, SelectModule } from 'primeng/select';
import { FormValueControl } from '@angular/forms/signals';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScrollerOptions } from 'primeng/api';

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

@Component({
  imports: [CommonModule, FormsModule, SelectModule, SkeletonModule, PIcon],
  selector: 'app-lazy-select',
  templateUrl: './lazy-select.component.html',
})
export class LazySelectComponent<T extends Record<string, any> = Record<string, any>, TValue = string | null>
  implements FormValueControl<TValue>, OnInit, OnDestroy
{
  private readonly destroyRef = inject(DestroyRef);
  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);

  private readonly primeSelect = viewChild<Select>('primeSelect');

  readonly fetchFn = input.required<LazySelectFetchFn<T>>();
  readonly optionLabel = input<string>('name');
  readonly optionValue = input<string>('id');
  readonly filterBy = input<string | undefined>(undefined);
  readonly defaultOption = input<T | null>(null);
  readonly limit = input<number>(25);
  readonly prefetchThreshold = input<number>(3);
  readonly debounceMs = input<number>(350);
  readonly itemSize = input<number>(38);
  readonly skeletonCount = input<number>(3);
  readonly autoLoad = input<boolean>(true);
  readonly inputId = input<string | undefined>(undefined);
  readonly placeholder = input<string>('');
  readonly loadingPlaceholder = input<string | undefined>(undefined);
  readonly filterPlaceholder = input<string>('');
  readonly searchingMessage = input<string>('');
  readonly showClear = input<boolean>(false);
  readonly filter = input<boolean>(true);
  readonly resetFilterOnHide = input<boolean>(true);
  readonly appendTo = input<any>(undefined);
  readonly styleClass = input<string>('w-full');
  readonly value = model<TValue>(null as TValue);
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly pending = input<boolean>(false);
  readonly touched = input<boolean>(false);
  readonly dirty = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly touch = output<void>();
  readonly optionChange = output<T | null>();

  protected readonly selectedItemTemplate = contentChild<TemplateRef<{ $implicit: T }>>('selectedItem');
  protected readonly itemTemplate = contentChild<TemplateRef<{ $implicit: T }>>('item');

  private activeRequest?: Subscription;
  private readonly searchSubject = new Subject<string>();
  private overlayResizeObserver?: ResizeObserver;
  private alignRafId?: number;

  protected readonly searching = signal<boolean>(false);
  protected readonly optionsState = signal<LazySelectState<T>>({
    hasNextPage: true,
    hasPreviousPage: false,
    total: 0,
    totalPages: 0,
    limit: 25,
    page: 0,
    loading: false,
    search: '',
    data: [],
  });

  readonly selectedOption = linkedSignal<T | null>(() => this.defaultOption());
  protected readonly resolvedFilterBy = computed(() => this.filterBy() || this.optionLabel());
  protected readonly isInitialLoading = computed(
    () => this.optionsState().loading && this.optionsState().data.length === 0 && !this.optionsState().search,
  );
  protected readonly resolvedPlaceholder = computed(() => {
    return this.isInitialLoading() ? this.loadingPlaceholder() || this.placeholder() : this.placeholder();
  });
  protected readonly displayedOptions = computed<LazySelectOptionItem<T>[]>(() => {
    const { data, loading, search, limit } = this.optionsState();
    const selected = this.selectedOption();
    const valueKey = this.optionValue();
    const labelKey = this.optionLabel();

    let baseItems: LazySelectOptionItem<T>[] = data;

    if (selected) {
      const selectedVal = selected[valueKey];
      const selectedLabel = this.getOptionLabel(selected);

      if (search) {
        const matchesSearch = selectedLabel.toLowerCase().includes(search.toLowerCase());
        const alreadyInResults = data.some((item) => item[valueKey] === selectedVal);
        if (matchesSearch && !alreadyInResults && !loading) baseItems = [selected, ...data];
      } else {
        const isInFirstPage = data.slice(0, limit).some((item) => item[valueKey] === selectedVal);
        if (!isInFirstPage) baseItems = [selected, ...data.filter((item) => item[valueKey] !== selectedVal)];
      }
    }

    if (!loading) return baseItems;

    const count = baseItems.length === 0 ? Math.max(4, this.skeletonCount()) : this.skeletonCount();
    const filterFields = this.resolvedFilterBy()
      .split(',')
      .map((field) => field.trim())
      .filter(Boolean);

    const skeletons: LazySelectOptionItem<T>[] = Array.from({ length: count }, (_, idx) => {
      const skeletonRecord: Record<string, any> = { [valueKey]: `__loading_skeleton_${idx}__`, [labelKey]: search || '', isSkeleton: true };
      for (const field of filterFields) skeletonRecord[field] = search || '';

      return skeletonRecord as LazySelectOptionItem<T>;
    });

    return [...baseItems, ...skeletons];
  });

  protected readonly virtualScrollOptions: ScrollerOptions = {
    showLoader: false,
    onScrollIndexChange: (event: { first?: number; last?: number }) => this.onScrollIndexChange(event),
  };

  constructor() {
    effect(() => {
      const currentValue = this.value();
      const valueKey = this.optionValue();

      if (currentValue === null || currentValue === undefined || currentValue === '') {
        this.selectedOption.set(null);
        return;
      }

      const currentSelected = untracked(() => this.selectedOption());
      if (currentSelected && currentSelected[valueKey] === currentValue) return;

      const defaultOpt = untracked(() => this.defaultOption());
      if (defaultOpt && defaultOpt[valueKey] === currentValue) {
        this.selectedOption.set(defaultOpt);
        return;
      }

      const found = untracked(() => this.optionsState().data.find((item) => item[valueKey] === currentValue));
      if (found) this.selectedOption.set(found);
    });
  }

  ngOnInit(): void {
    this.optionsState.update((state) => ({ ...state, limit: this.limit() }));

    this.searchSubject.pipe(debounceTime(this.debounceMs()), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe((search) => {
      this.searching.set(false);
      if (search === this.optionsState().search) return;
      this.resetAndFetch(search);
    });

    if (this.autoLoad()) this.fetchNextPage();
  }

  ngOnDestroy(): void {
    this.activeRequest?.unsubscribe();
    this.disconnectResizeObserver();
  }

  public focus(): void {
    this.primeSelect()?.focus();
  }

  public reset(): void {
    this.selectedOption.set(this.defaultOption());
    if (this.optionsState().search) this.resetAndFetch('');
  }

  public reload(): void {
    this.resetAndFetch('');
  }

  protected getOptionLabel(option: T | null | undefined): string {
    if (!option) return '';
    const raw = option[this.optionLabel()];
    return raw === null || raw === undefined ? '' : String(raw);
  }

  protected onModelChange(nextValue: TValue): void {
    this.value.set(nextValue);
  }

  protected onSelectChange(event: SelectChangeEvent): void {
    const nextValue = (event.value ?? null) as TValue;

    if (nextValue === null || nextValue === undefined || nextValue === '') {
      this.selectedOption.set(null);
      this.optionChange.emit(null);
      return;
    }

    const valueKey = this.optionValue();
    const found = this.displayedOptions().find((item) => !item.isSkeleton && item[valueKey] === nextValue);
    if (found) {
      const { isSkeleton: _, ...cleanOption } = found;
      const typedOption = cleanOption as unknown as T;
      this.selectedOption.set(typedOption);
      this.optionChange.emit(typedOption);
    }
  }

  protected onFilter(event: SelectFilterEvent): void {
    const nextSearch = (event.filter ?? '').trim();
    this.searching.set(nextSearch !== this.optionsState().search);
    this.searchSubject.next(nextSearch);
  }

  protected onShow(): void {
    this.scheduleOverlayAlign();
    this.observeContainerResize();
  }

  protected onHide(): void {
    this.disconnectResizeObserver();
    this.touch.emit();
    this.searching.set(false);
    if (this.optionsState().search) this.resetAndFetch('');
  }

  protected onBlur(): void {
    if (!this.primeSelect()?.overlayVisible()) this.touch.emit();
  }

  private scheduleOverlayAlign(): void {
    if (this.alignRafId !== undefined) cancelAnimationFrame(this.alignRafId);

    this.alignRafId = requestAnimationFrame(() => {
      this.alignRafId = undefined;
      if (this.primeSelect()?.overlayVisible()) this.primeSelect()?.overlayViewChild()?.alignOverlay();
    });
  }

  private observeContainerResize(): void {
    this.disconnectResizeObserver();
    if (typeof ResizeObserver === 'undefined') return;

    const container = this.hostEl.nativeElement.closest('.p-dialog, form') ?? this.hostEl.nativeElement.parentElement;
    if (!container) return;

    this.overlayResizeObserver = new ResizeObserver(() => {
      this.scheduleOverlayAlign();
    });
    this.overlayResizeObserver.observe(container);
  }

  private disconnectResizeObserver(): void {
    this.overlayResizeObserver?.disconnect();
    this.overlayResizeObserver = undefined;
    if (this.alignRafId !== undefined) {
      cancelAnimationFrame(this.alignRafId);
      this.alignRafId = undefined;
    }
  }

  private onScrollIndexChange(event: { first?: number; last?: number }): void {
    const { hasNextPage, loading, data } = this.optionsState();
    if (!hasNextPage || loading || data.length === 0) return;

    if ((event.last ?? 0) >= data.length - this.prefetchThreshold()) this.fetchNextPage();
  }

  private resetAndFetch(search: string): void {
    this.activeRequest?.unsubscribe();

    const scroller = this.primeSelect()?.scroller();
    if (scroller) scroller.scrollTo({ top: 0 });

    this.optionsState.update((state) => ({
      ...state,
      hasNextPage: true,
      hasPreviousPage: false,
      search,
      page: 0,
      limit: this.limit(),
      total: 0,
      totalPages: 0,
      loading: false,
      data: [],
    }));
    this.fetchNextPage();
  }

  private fetchNextPage(): void {
    const { loading, hasNextPage, page, limit, search } = this.optionsState();
    if (loading || !hasNextPage) return;

    const nextPage = page + 1;
    this.optionsState.update((state) => ({ ...state, loading: true }));

    const fetcher = this.fetchFn();
    const valueKey = this.optionValue();

    this.activeRequest = fetcher({ page: nextPage, limit, search: search ? search : undefined })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          const items = res.items ?? [];
          const resolvedPage = res.page ?? nextPage;
          const resolvedLimit = res.limit ?? limit;
          const resolvedTotal = res.total ?? items.length;
          const resolvedTotalPages = res.totalPages ?? (resolvedTotal === 0 ? 0 : Math.ceil(resolvedTotal / resolvedLimit));

          this.optionsState.update((state) => {
            const existingIds = new Set(state.data.map((item) => item[valueKey]));
            const newItems = items.filter((item) => !existingIds.has(item[valueKey]));
            const nextData = [...state.data, ...newItems];

            const hasNextPage =
              newItems.length > 0 &&
              (res.hasNextPage !== undefined
                ? res.hasNextPage
                : res.totalPages !== undefined
                  ? resolvedPage < resolvedTotalPages
                  : res.total !== undefined
                    ? nextData.length < resolvedTotal
                    : items.length >= resolvedLimit);

            const hasPreviousPage = res.hasPreviousPage ?? resolvedPage > 1;

            return {
              ...state,
              hasNextPage,
              hasPreviousPage,
              page: resolvedPage,
              limit: resolvedLimit,
              total: resolvedTotal,
              totalPages: resolvedTotalPages,
              loading: false,
              data: nextData,
            };
          });
        },
        error: () => {
          this.optionsState.update((state) => ({ ...state, loading: false }));
        },
      });
  }
}
