import { Component, computed, inject, OnInit, signal, viewChild } from '@angular/core';
import { NgClass } from '@angular/common';
import { FormField } from '@angular/forms/signals';
import { finalize } from 'rxjs';
import { PIcon } from '@primeicons/angular/p-icon';
import { Card } from 'primeng/card';
import { SkeletonModule } from 'primeng/skeleton';
import { TableModule, TableLazyLoadEvent, Table } from 'primeng/table';
import { Badge } from 'primeng/badge';
import { Tag } from 'primeng/tag';
import { MenuItem } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { InputTextModule } from 'primeng/inputtext';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { TooltipModule } from 'primeng/tooltip';
import { SelectModule } from 'primeng/select';
import { GalleryModule } from 'primeng/gallery';

import { ApiError } from '../../../../../shared/utils/api-error.util';
import { LanguageService } from '../../services/language.service';
import {
  FilterStateOptions,
  LanguagesDataTable,
  LanguagesParamsDataTable,
  LanguageSummary,
  LanguageSummaryResponse,
  LanguageTable,
  StatusFilterType,
} from '../../interfaces';
import { LocalizedDatePipe } from '../../../../../shared/pipes/localized-date.pipe';
import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { AlertsCustomService } from '../../../../../shared/services/alerts-custom.service';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';
import { ScreenBreakpointService } from '../../../../../shared/services/screen-breakpoint.service';
import { createTableSignalFilters, extractTableFilterValue } from '../../../../../shared/utils/table-signal-filters.util';
import { LanguageFormComponent } from '../../ui/language-form/language-form.component';
import { LanguageViewComponent } from '../../ui/language-view/language-view.component';

@Component({
  imports: [
    NgClass,
    FormField,
    Card,
    ButtonModule,
    PIcon,
    MenuModule,
    TableModule,
    SkeletonModule,
    Badge,
    Tag,
    ImgFallbackDirective,
    LocalizedDatePipe,
    InputTextModule,
    IconField,
    InputIcon,
    TooltipModule,
    SelectModule,
    GalleryModule,
    LanguageFormComponent,
    LanguageViewComponent,
  ],
  selector: 'app-languages',
  templateUrl: './languages.component.html',
})
export class LanguagesComponent implements OnInit {
  private readonly _languageService$ = inject(LanguageService);
  private readonly _alertsCustomService$ = inject(AlertsCustomService);
  private readonly _loadingService$ = inject(LoadersSystem);
  private readonly _screenService$ = inject(ScreenBreakpointService);

  private readonly table = viewChild<Table>('dt');

  private readonly languagesSummary = signal<LanguageSummary>({ loading: false, data: {} as LanguageSummaryResponse });
  private readonly languagesTable = signal<LanguagesDataTable>({ total: 0, rows: 10, loading: false, data: [] });
  private readonly skeletonLanguages = signal(Array.from({ length: 8 }, (_, i) => ({ id: i.toString() }))).asReadonly();
  private readonly initSortField = signal<Pick<LanguagesParamsDataTable, 'sortBy'>['sortBy']>('createdAt').asReadonly();
  private readonly initSortOrder = signal<Pick<LanguagesParamsDataTable, 'sortOrder'>['sortOrder']>('desc').asReadonly();
  private readonly lastRequestKey = signal<string | null>(null);
  private readonly selectedLanguage = signal<LanguageTable | null>(null);
  private readonly imagePreviewVisible = signal<boolean>(false);
  private readonly formDialogVisible = signal<boolean>(false);
  private readonly viewDialogVisible = signal<boolean>(false);

  private readonly filterStateOptions = computed<FilterStateOptions[]>(() => [
    {
      label: 'language.status.active'.translate(),
      description: 'language.status.activeDescription'.translate(),
      value: 'ACTIVE',
      severity: 'success',
    },
    {
      label: 'language.status.inactive'.translate(),
      description: 'language.status.inactiveDescription'.translate(),
      value: 'INACTIVE',
      severity: 'secondary',
    },
  ]);
  private readonly itemsDataTable = computed<MenuItem[]>(() => {
    const selected = this.selectedLanguage();
    return [
      {
        label: 'language.table.menu.view'.translate(),
        icon: 'eye',
        command: () => selected && this.view(selected),
      },
      {
        label: 'language.table.menu.update'.translate(),
        icon: 'refresh',
        command: () => selected && this.update(selected),
      },
      { separator: true },
      {
        label: 'language.table.menu.delete'.translate(),
        icon: 'trash',
        disabled: Boolean(selected?.isDefault),
        command: () => selected && this.delete(selected),
      },
    ];
  });

  private readonly filters = createTableSignalFilters({
    table: this.table,
    initial: { search: '', isActive: null as Exclude<StatusFilterType, 'ALL'> | null },
    fields: {
      search: { tableField: 'global', debounceMs: 350 },
      isActive: {
        tableField: 'isActive',
        display: 'menu',
        matchMode: 'equals',
        formatLabel: (val) => this.filterStateOptions().find((opt) => opt.value === val)?.label ?? val,
      },
    },
  });

  constructor() {}

  ngOnInit(): void {
    this.getSummary();
  }

  private getSummary() {
    this.languagesSummary.update((last) => ({ ...last, loading: true }));
    this._languageService$
      .getSummary()
      .pipe(finalize(() => this.languagesSummary.update((last) => ({ ...last, loading: false }))))
      .subscribe({
        next: (summary) => this.languagesSummary.update((last) => ({ ...last, data: summary })),
        error: (_error: ApiError) => {
          this.languagesSummary.update((last) => ({ ...last, data: {} as LanguageSummaryResponse }));
        },
      });
  }

  private onLazyLanguages(event: TableLazyLoadEvent) {
    const rows = event?.rows ?? this.languagesTable().rows;

    this.filters.syncFromEvent(event.filters);
    const search = extractTableFilterValue(event.filters?.['global']);
    const isActive = extractTableFilterValue(event.filters?.['isActive']);
    const filterIsActive = isActive === 'ACTIVE' || isActive === 'INACTIVE' ? isActive : undefined;
    const allFiltersEmpty = !search && !filterIsActive;

    const paramsFilters: LanguagesParamsDataTable = {
      sortBy: (event.sortField as Pick<LanguagesParamsDataTable, 'sortBy'>['sortBy']) ?? this.initSortField(),
      limit: rows,
      page: Math.ceil((event?.first ?? 0) / rows) + 1,
      sortOrder: event?.sortOrder == -1 ? 'asc' : 'desc',
      filters: allFiltersEmpty ? undefined : { search: search || undefined, state: filterIsActive },
    };

    const stringParamsFilters = JSON.stringify(paramsFilters);
    if (stringParamsFilters === this.lastRequestKey()) return;
    this.lastRequestKey.set(stringParamsFilters);
    this.getAllLanguages(paramsFilters);
  }

  private refetchLanguages() {
    const row = this.languagesTable().rows;
    const paramsFilters: LanguagesParamsDataTable = {
      sortBy: this.initSortField(),
      limit: row,
      page: 1,
      sortOrder: this.initSortOrder(),
      filters: undefined,
    };
    this.filters.reset();
    this.lastRequestKey.set(JSON.stringify(paramsFilters));
    this.getAllLanguages(paramsFilters);
  }

  private getAllLanguages(paramsFilters: LanguagesParamsDataTable) {
    const skeleton = this.skeletonLanguages() as unknown as Array<LanguageTable>;
    this.languagesTable.update((last) => ({ ...last, rows: paramsFilters.limit, loading: true, data: skeleton }));
    this._languageService$
      .getAll(paramsFilters)
      .pipe(finalize(() => this.languagesTable.update((last) => ({ ...last, loading: false }))))
      .subscribe({
        next: ({ items, ...meta }) => this.languagesTable.update((last) => ({ ...last, data: items, total: meta.total })),
        error: (_error: ApiError) => {
          this.languagesTable.update((last) => ({ ...last, data: [], total: 0 }));
        },
      });
  }

  private openRowMenu(menu: { toggle: (event: Event) => void }, event: Event, item: LanguageTable): void {
    this.selectedLanguage.set(item);
    menu.toggle(event);
  }

  private openImagePreview(item: LanguageTable): void {
    this.selectedLanguage.set(item);
    this.imagePreviewVisible.set(true);
  }

  private view(item: LanguageTable) {
    this.selectedLanguage.set(item);
    this.viewDialogVisible.set(true);
  }

  private create() {
    this.selectedLanguage.set(null);
    this.formDialogVisible.set(true);
  }

  private update(item: LanguageTable) {
    this.selectedLanguage.set(item);
    this.formDialogVisible.set(true);
  }

  private delete(item?: LanguageTable | null) {
    if (!item?.id || item.isDefault) return;

    this._alertsCustomService$.confirm({
      message: 'language.confirm.delete.message'.translate({ name: item.name }),
      header: 'language.confirm.delete.header'.translate(),
      icon: 'pi pi-exclamation-triangle',
      rejectLabel: 'language.confirm.delete.reject'.translate(),
      acceptLabel: 'language.confirm.delete.accept'.translate(),
      acceptButtonProps: { severity: 'danger' },
      rejectButtonProps: { severity: 'secondary' },
      accept: () => {
        this._loadingService$.showLoader({
          action: 'delete',
          title: 'language.loader.delete.title'.translate(),
          subtitle: `${item.name} (${item.code})`,
        });
        this._languageService$
          .delete(item.id)
          .pipe(finalize(() => this._loadingService$.hideLoader()))
          .subscribe({
            next: () => {
              this.refetchLanguages();
              this.getSummary();
            },
            error: (error: ApiError) => {
              console.log(error);
            },
          });
      },
    });
  }
}
