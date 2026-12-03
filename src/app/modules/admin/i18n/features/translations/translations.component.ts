import { NgClass } from '@angular/common';
import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular/p-icon';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { Card } from 'primeng/card';
import { MenuModule } from 'primeng/menu';
import { Table, TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Skeleton } from 'primeng/skeleton';
import { MenuItem } from 'primeng/api';

import { AlertsCustomService } from '../../../../../shared/services/alerts-custom.service';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';
import { ScreenBreakpointService } from '../../../../../shared/services/screen-breakpoint.service';
import { createTableSignalFilters, extractTableColumnFilter, extractTableFilterValue } from '../../../../../shared/utils/table-signal-filters.util';
import { TranslationsDataTable, TranslationsParamsDataTable, TranslationTable } from '../../interfaces';
import { TranslationService } from '../../services/translation.service';
import { ApiError } from '../../../../../shared/utils/api-error.util';
import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { LocalizedDatePipe } from '../../../../../shared/pipes/localized-date.pipe';
import { TranslationFormComponent } from '../../ui/translation-form/translation-form.component';
import { TranslationViewComponent } from '../../ui/translation-view/translation-view.component';

@Component({
  imports: [
    NgClass,
    FormField,
    Card,
    ButtonModule,
    PIcon,
    MenuModule,
    TableModule,
    TooltipModule,
    IconField,
    InputIcon,
    InputText,
    Skeleton,
    ImgFallbackDirective,
    LocalizedDatePipe,
    TranslationFormComponent,
    TranslationViewComponent,
  ],
  selector: 'app-translations',
  templateUrl: './translations.component.html',
})
export class TranslationsComponent {
  private readonly _translationService$ = inject(TranslationService);
  private readonly _alertsCustomService$ = inject(AlertsCustomService);
  private readonly _loadingService$ = inject(LoadersSystem);
  private readonly _screenService$ = inject(ScreenBreakpointService);

  private readonly table = viewChild<Table>('dt');

  private readonly translationsTable = signal<TranslationsDataTable>({ total: 0, rows: 10, loading: true, data: [] });
  private readonly skeletonTranslations = signal(Array.from({ length: 8 }, (_, i) => ({ id: i.toString() }))).asReadonly();
  private readonly initSortField = signal<Pick<TranslationsParamsDataTable, 'sortBy'>['sortBy']>('createdAt').asReadonly();
  private readonly initSortOrder = signal<Pick<TranslationsParamsDataTable, 'sortOrder'>['sortOrder']>('desc').asReadonly();
  private readonly lastRequestKey = signal<string | null>(null);
  private readonly showMobileFilters = signal<boolean>(false);
  private readonly selectedTranslation = signal<TranslationTable | null>(null);
  private readonly formDialogVisible = signal<boolean>(false);
  private readonly viewDialogVisible = signal<boolean>(false);

  private readonly itemsDataTable = computed<MenuItem[]>(() => {
    const selected = this.selectedTranslation();
    return [
      {
        label: 'translation.table.menu.view'.translate(),
        icon: 'eye',
        command: () => selected && this.view(selected),
      },
      {
        label: 'translation.table.menu.update'.translate(),
        icon: 'refresh',
        command: () => selected && this.update(selected),
      },
      { separator: true },
      {
        label: 'translation.table.menu.delete'.translate(),
        icon: 'trash',
        command: () => selected && this.delete(selected),
      },
    ];
  });

  private readonly filters = createTableSignalFilters({
    table: this.table,
    initial: { search: '', language: '', translationKey: '' },
    fields: {
      search: { tableField: 'global', debounceMs: 350 },
      language: { tableField: 'language', debounceMs: 350 },
      translationKey: { tableField: 'translationKey', debounceMs: 350 },
    },
  });

  constructor() {}

  private onLazyTranslations(event: TableLazyLoadEvent): void {
    const rows = event?.rows ?? this.translationsTable().rows;

    this.filters.syncFromEvent(event.filters);
    const search = extractTableFilterValue(event.filters?.['global']);
    const language = extractTableColumnFilter(event.filters?.['language']);
    const translationKey = extractTableColumnFilter(event.filters?.['translationKey']);
    const allFiltersEmpty = !search && !language && !translationKey;

    const paramsFilters: TranslationsParamsDataTable = {
      sortBy: (event.sortField as Pick<TranslationsParamsDataTable, 'sortBy'>['sortBy']) ?? this.initSortField(),
      limit: rows,
      page: Math.ceil((event?.first ?? 0) / rows) + 1,
      sortOrder: event?.sortOrder == -1 ? 'asc' : 'desc',
      filters: allFiltersEmpty ? undefined : { search: search || undefined, language, translationKey },
    };

    const stringParamsFilters = JSON.stringify(paramsFilters);
    if (stringParamsFilters === this.lastRequestKey()) return;
    this.lastRequestKey.set(stringParamsFilters);
    this.getAllTranslations(paramsFilters);
  }

  private toggleMobileFilters(): void {
    this.showMobileFilters.update((open) => !open);
  }

  private refetchTranslations(): void {
    const row = this.translationsTable().rows;
    const paramsFilters: TranslationsParamsDataTable = {
      sortBy: this.initSortField(),
      limit: row,
      page: 1,
      sortOrder: this.initSortOrder(),
      filters: undefined,
    };
    this.filters.reset();
    this.lastRequestKey.set(JSON.stringify(paramsFilters));
    this.getAllTranslations(paramsFilters);
  }

  private getAllTranslations(paramsFilters: TranslationsParamsDataTable) {
    const skeleton = this.skeletonTranslations() as unknown as Array<TranslationTable>;
    this.translationsTable.update((last) => ({ ...last, rows: paramsFilters.limit, loading: true, data: skeleton }));
    this._translationService$
      .getAll(paramsFilters)
      .pipe(finalize(() => this.translationsTable.update((last) => ({ ...last, loading: false }))))
      .subscribe({
        next: ({ items, ...meta }) => this.translationsTable.update((last) => ({ ...last, data: items, total: meta.total })),
        error: (_error: ApiError) => {
          this.translationsTable.update((last) => ({ ...last, data: [], total: 0 }));
        },
      });
  }

  private openRowMenu(menu: { toggle: (event: Event) => void }, event: Event, item: TranslationTable): void {
    this.selectedTranslation.set(item);
    menu.toggle(event);
  }

  private view(item: TranslationTable): void {
    this.selectedTranslation.set(item);
    this.viewDialogVisible.set(true);
  }

  private create(): void {
    this.selectedTranslation.set(null);
    this.formDialogVisible.set(true);
  }

  private update(item: TranslationTable): void {
    this.selectedTranslation.set(item);
    this.formDialogVisible.set(true);
  }

  private delete(item?: TranslationTable | null): void {
    if (!item?.id) return;

    this._alertsCustomService$.confirm({
      message: 'translation.confirm.delete.message'.translate({
        key: item.translationKey,
        language: item.language?.name ?? '',
      }),
      header: 'translation.confirm.delete.header'.translate(),
      icon: 'pi pi-exclamation-triangle',
      rejectLabel: 'translation.confirm.delete.reject'.translate(),
      acceptLabel: 'translation.confirm.delete.accept'.translate(),
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary' },
      accept: () => {
        this._loadingService$.showLoader({
          action: 'delete',
          title: 'translation.loader.delete.title'.translate(),
          subtitle: `${item.translationKey} (${item.language?.name ?? ''})`,
        });
        this._translationService$
          .delete(item.id)
          .pipe(finalize(() => this._loadingService$.hideLoader()))
          .subscribe({
            next: () => {
              this.refetchTranslations();
            },
            error: (error: ApiError) => {
              console.error(error);
            },
          });
      },
    });
  }
}
