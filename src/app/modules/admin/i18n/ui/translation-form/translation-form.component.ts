import { Component, computed, DestroyRef, inject, linkedSignal, model, OnDestroy, OnInit, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { form, FormField } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular/p-icon';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { Select, SelectChangeEvent, SelectFilterEvent, SelectModule } from 'primeng/select';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { debounceTime, distinctUntilChanged, finalize, Subject, Subscription, takeUntil } from 'rxjs';

import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { ValidateSignalFormFieldDirective } from '../../../../../shared/directives/validate-signal-form-field.directive';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';
import { maxLengthOnInteraction, minLengthOnInteraction, requiredOnInteraction } from '../../../../../shared/utils/form-signal.util';
import { LanguageSelectOption, TranslationByIdResponse, TranslationKeySelectOption } from '../../interfaces';
import { ApiError, LanguageService } from '../../services/language.service';
import { TranslationService } from '../../services/translation.service';
import { ScrollerOptions } from 'primeng/api';

interface SelectKeyOptionItem extends TranslationKeySelectOption {
  isSkeleton?: boolean;
}

interface OptionsKeysState {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  total: number;
  totalPages: number;
  limit: number;
  page: number;
  loading: boolean;
  search: string;
  data: TranslationKeySelectOption[];
}

export interface TranslationFormModel {
  languageId: string;
  translationKeyId: string;
  value: string;
}

@Component({
  imports: [CommonModule, FormsModule, DialogModule, ButtonModule, PIcon, MessageModule, SelectModule, TextareaModule, TagModule, SkeletonModule],
  selector: 'app-translation-form',
  templateUrl: './translation-form.component.html',
})
export class TranslationFormComponent implements OnInit, OnDestroy {
  private readonly _translationService$ = inject(TranslationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);
  readonly createOrUpdate = output<void>();

  readonly selectedKeyDefault = signal<{ id: string; name: string } | null>({
    id: '01a22d3c-0232-7062-956c-411af5c946c4',
    name: 'primeng.am',
  });

  protected readonly selectedKeyId = linkedSignal<string | null>(() => this.selectedKeyDefault()?.id ?? null);

  private readonly keySelect = viewChild<Select>('keySelect');

  private readonly prefetchThreshold = 3;
  private activeRequest?: Subscription;
  private readonly searchSubject = new Subject<string>();
  protected readonly searchingKeys = signal<boolean>(false);

  protected readonly virtualScrollOptions: ScrollerOptions = {
    delay: 0,
    showLoader: false,
    onScrollIndexChange: (event: { first?: number; last?: number }) => this.onScrollIndexChange(event),
  };

  protected readonly optionsKeys = signal<OptionsKeysState>({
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

  protected readonly selectedKeyOption = linkedSignal<TranslationKeySelectOption | null>(() => {
    const defaultKey = this.selectedKeyDefault();
    return defaultKey ? { id: defaultKey.id, key: defaultKey.name } : null;
  });

  protected readonly isInitialLoadingKeys = computed(
    () => this.optionsKeys().loading && this.optionsKeys().data.length === 0 && !this.optionsKeys().search,
  );

  protected readonly displayedKeyOptions = computed<SelectKeyOptionItem[]>(() => {
    const { data, loading, search, limit } = this.optionsKeys();
    const selected = this.selectedKeyOption();

    let baseItems: SelectKeyOptionItem[] = data;

    if (selected) {
      if (search) {
        const matchesSearch = selected.key.toLowerCase().includes(search.toLowerCase());
        const alreadyInResults = data.some((item) => item.id === selected.id);
        if (matchesSearch && !alreadyInResults && !loading) {
          baseItems = [selected, ...data];
        }
      } else {
        const isInFirstPage = data.slice(0, limit).some((item) => item.id === selected.id);
        if (!isInFirstPage) {
          baseItems = [selected, ...data.filter((item) => item.id !== selected.id)];
        }
      }
    }

    if (!loading) return baseItems;

    const skeletonCount = baseItems.length === 0 ? 4 : 3;
    const skeletons: SelectKeyOptionItem[] = Array.from({ length: skeletonCount }, (_, idx) => ({
      id: `__loading_skeleton_${idx}__`,
      key: search || '',
      isSkeleton: true,
    }));

    return [...baseItems, ...skeletons];
  });

  constructor() {}

  ngOnInit(): void {
    this.searchSubject.pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)).subscribe((search) => {
      this.searchingKeys.set(false);
      if (search === this.optionsKeys().search) return;
      this.resetAndFetch(search);
    });

    this.fetchNextPage();
  }

  ngOnDestroy(): void {
    this.activeRequest?.unsubscribe();
  }

  protected setSelectedKeyOption(option: TranslationKeySelectOption | null): void {
    this.selectedKeyOption.set(option);
  }

  protected onKeyChange(event: SelectChangeEvent): void {
    const value = event.value as string | null | undefined;
    if (!value) {
      this.selectedKeyOption.set(null);
      return;
    }

    const found = this.displayedKeyOptions().find((item) => !item.isSkeleton && item.id === value);
    if (found) {
      this.selectedKeyOption.set({ id: found.id, key: found.key });
    }
  }

  protected onFilter(event: SelectFilterEvent): void {
    const nextSearch = (event.filter ?? '').trim();
    this.searchingKeys.set(nextSearch !== this.optionsKeys().search);
    this.searchSubject.next(nextSearch);
  }

  protected onHide(): void {
    this.searchingKeys.set(false);
    if (this.optionsKeys().search) {
      this.resetAndFetch('');
    }
  }

  private onScrollIndexChange(event: { first?: number; last?: number }): void {
    const { hasNextPage, loading, data } = this.optionsKeys();

    if (!hasNextPage || loading || data.length === 0) return;

    // Solo pide la siguiente página al acercarse al final; al subir el scroll no hace nada
    if ((event.last ?? 0) >= data.length - this.prefetchThreshold) {
      this.fetchNextPage();
    }
  }

  private resetAndFetch(search: string): void {
    this.activeRequest?.unsubscribe();

    const scroller = this.keySelect()?.scroller();
    if (scroller) {
      scroller.scrollTo({ top: 0 });
    }

    this.optionsKeys.update((s) => ({
      ...s,
      search,
      page: 0,
      total: 0,
      totalPages: 0,
      hasNextPage: true,
      hasPreviousPage: false,
      loading: false,
      data: [],
    }));
    this.fetchNextPage();
  }

  private fetchNextPage(): void {
    const { loading, hasNextPage, page, limit, search } = this.optionsKeys();
    if (loading || !hasNextPage) return;

    const nextPage = page + 1;
    this.optionsKeys.update((s) => ({ ...s, loading: true }));

    this.activeRequest = this._translationService$
      .getStatics({
        page: nextPage,
        limit,
        ...(search ? { search } : {}),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.optionsKeys.update((s) => {
            const existingIds = new Set(s.data.map((item) => item.id));
            const newItems = res.items.filter((item) => !existingIds.has(item.id));

            return {
              ...s,
              page: res.page,
              limit: res.limit,
              total: res.total,
              totalPages: res.totalPages,
              hasNextPage: res.hasNextPage,
              hasPreviousPage: res.hasPreviousPage,
              loading: false,
              data: [...s.data, ...newItems],
            };
          });
        },
        error: () => {
          this.optionsKeys.update((s) => ({ ...s, loading: false }));
        },
      });
  }

  /* private readonly _translationService$ = inject(TranslationService);
  private readonly _languageService$ = inject(LanguageService);
  private readonly _loadingService$ = inject(LoadersSystem);

  private readonly _destroy$ = new Subject<void>();
  private readonly _keySearchSubject$ = new Subject<string>();
  private readonly _langSearchSubject$ = new Subject<string>();

  protected readonly loadingDetail = signal<boolean>(false);

  // Estado del Select de Idiomas
  protected readonly languageOptions = signal<LanguageSelectOption[]>([]);
  protected readonly loadingLanguages = signal<boolean>(false);
  private readonly _languageSearch = signal<string>('');

  // Estado del Select Lazy de Llaves Estáticas (translation-keys/select)
  protected readonly keyOptions = signal<TranslationKeySelectOption[]>([]);
  protected readonly loadingKeys = signal<boolean>(false);
  protected readonly keysLimit = 20;
  private readonly _keySearch = signal<string>('');
  private readonly _keysPage = signal<number>(1);
  private readonly _keysTotalPages = signal<number>(1);
  private readonly _keysTotal = signal<number>(0);

  private readonly translationModel = signal<TranslationFormModel>({
    languageId: '',
    translationKeyId: '',
    value: '',
  });

  protected readonly translationForm = form(this.translationModel, (schema) => {
    requiredOnInteraction(schema.languageId, 'translation.form.error.languageRequired');
    requiredOnInteraction(schema.translationKeyId, 'translation.form.error.keyRequired');
    requiredOnInteraction(schema.value, 'translation.form.error.valueRequired');
    minLengthOnInteraction(schema.value, 1, 'translation.form.error.valueMinLength');
    maxLengthOnInteraction(schema.value, 2000, 'translation.form.error.valueMaxLength');
  });

  private readonly _keyLimit = 20;
  options: ScrollerOptions = {
    delay: 250,
    showLoader: true,
    lazy: true,
    itemSize: 270,
    autoSize: true,
    step: 20,
    onLazyLoad: (event: SelectLazyLoadEvent) => {
      const page = Math.floor(event.first / this._keyLimit) + 1;

      this._translationService$
        .getStatics({
          page,
          limit: this._keyLimit,
          search: undefined,
        })
        .pipe(finalize(() => this.loadingKeys.set(false)))
        .subscribe({
          next: (res) => {},
          error: () => {},
        });
      //this.loadStaticKeys(page, this._keyLimit, this._keySearch());
    },
  };

  ngOnInit(): void {
    this._keySearchSubject$.pipe(debounceTime(350), distinctUntilChanged(), takeUntil(this._destroy$)).subscribe((search) => {
      this._keySearch.set(search);
      this.loadStaticKeys(1, search, false);
    });

    this._langSearchSubject$.pipe(debounceTime(350), distinctUntilChanged(), takeUntil(this._destroy$)).subscribe((search) => {
      this._languageSearch.set(search);
      this.loadLanguages(search);
    });

    this.loadLanguages();
    //this.loadStaticKeys(1, '', false);

    const translationId = this.id();
    if (translationId) {
      this.getTranslationById(translationId);
    }
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  protected onKeyFilter(event: SelectFilterEvent): void {
    const filterValue = (event.filter ?? '').trim();
    this._keySearchSubject$.next(filterValue);
  }

  protected onKeyLazyLoad(event: SelectLazyLoadEvent): void {
    if (this.loadingKeys()) return;

    const lastIndex = event.last ?? 0;
    const loadedCount = this.keyOptions().length;
    const currentPage = this._keysPage();
    const totalPages = this._keysTotalPages();

    if (lastIndex >= loadedCount - 4 && currentPage < totalPages) {
      this.loadStaticKeys(currentPage + 1, this._keySearch(), true);
    }
  }

  protected onLanguageFilter(event: SelectFilterEvent): void {
    const filterValue = (event.filter ?? '').trim();
    this._langSearchSubject$.next(filterValue);
  }

  private loadLanguages(search = ''): void {
    this.loadingLanguages.set(true);
    this._languageService$
      .getSelect({ page: 1, limit: 50, search: search || undefined })
      .pipe(finalize(() => this.loadingLanguages.set(false)))
      .subscribe({
        next: (res) => {
          this.languageOptions.set(res.items);
        },
        error: () => {
          this.languageOptions.set([]);
        },
      });
  }

  private loadStaticKeys(page: number, limit: number, search: string): void {
    this.loadingKeys.set(true);
    this._translationService$
      .getStatics({
        page,
        limit,
        search: search || undefined,
      })
      .pipe(finalize(() => this.loadingKeys.set(false)))
      .subscribe({
        next: (res) => {
          this._keysPage.set(res.page ?? page);
          this._keysTotal.set(res.total ?? res.items.length);
          this._keysTotalPages.set(res.totalPages ?? Math.max(1, Math.ceil((res.total ?? res.items.length) / this.keysLimit)));

          if (append) {
            this.keyOptions.update((prev) => {
              const existingIds = new Set(prev.map((item) => item.id));
              const nextItems = res.items.filter((item) => !existingIds.has(item.id));
              return [...prev, ...nextItems];
            });
          } else {
            this.keyOptions.set(res.items);
          }
        },
        error: () => {
          if (!append) this.keyOptions.set([]);
        },
      });
  }

  private getTranslationById(id: string): void {
    this.loadingDetail.set(true);
    this._translationService$
      .getById(id)
      .pipe(finalize(() => this.loadingDetail.set(false)))
      .subscribe({
        next: (data: TranslationByIdResponse) => {
          const resolvedLanguageId = data.languageId ?? data.language?.id ?? '';
          const resolvedKeyId = data.translationKeyId ?? '';

          if (data.language && resolvedLanguageId) {
            this.languageOptions.update((prev) => {
              if (prev.some((l) => l.id === resolvedLanguageId)) return prev;
              return [
                {
                  id: resolvedLanguageId,
                  name: data.language!.name,
                  code: data.language!.code,
                  image: data.language!.image,
                },
                ...prev,
              ];
            });
          }

          if (data.translationKey && resolvedKeyId) {
            this.keyOptions.update((prev) => {
              if (prev.some((k) => k.id === resolvedKeyId)) return prev;
              return [{ id: resolvedKeyId, key: data.translationKey! }, ...prev];
            });
          }

          this.translationForm().value.set({
            languageId: resolvedLanguageId,
            translationKeyId: resolvedKeyId,
            value: data.value,
          });
        },
        error: (err: ApiError) => {
          console.error(err);
          this.closeDialog();
        },
      });
  }

  protected closeDialog(): void {
    this.translationForm().reset();
    this.id.set(null);
    this.visible.set(false);
  }

  protected submit(): void {
    if (!this.translationForm().valid()) return;

    if (this.id()) {
      this.update();
      return;
    }

    this.create();
  }

  private create(): void {
    const payload = this.translationForm().value();
    const selectedKey = this.keyOptions().find((k) => k.id === payload.translationKeyId)?.key ?? '';

    this._loadingService$.showLoader({
      action: 'general',
      title: 'translation.loader.create.title'.translate(),
      subtitle: selectedKey,
    });
    this._translationService$
      .create({
        languageId: payload.languageId,
        translationKeyId: payload.translationKeyId,
        value: payload.value.trim(),
      })
      .pipe(finalize(() => this._loadingService$.hideLoader()))
      .subscribe({
        next: () => {
          this.closeDialog();
          this.createOrUpdate.emit();
        },
        error: (err: ApiError) => {
          console.error(err);
        },
      });
  }

  private update(): void {
    const translationId = this.id();
    if (!translationId) return;

    const payload = this.translationForm().value();
    const selectedKey = this.keyOptions().find((k) => k.id === payload.translationKeyId)?.key ?? '';

    this._loadingService$.showLoader({
      action: 'general',
      title: 'translation.loader.update.title'.translate(),
      subtitle: selectedKey,
    });
    this._translationService$
      .update(translationId, {
        languageId: payload.languageId,
        translationKeyId: payload.translationKeyId,
        value: payload.value.trim(),
      })
      .pipe(finalize(() => this._loadingService$.hideLoader()))
      .subscribe({
        next: () => {
          this.closeDialog();
          this.createOrUpdate.emit();
        },
        error: (err: ApiError) => {
          console.error(err);
        },
      });
  } */
}
