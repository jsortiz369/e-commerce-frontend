import { CommonModule } from '@angular/common';
import { Component, inject, model, OnDestroy, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { PIcon } from '@primeicons/angular/p-icon';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { LocalizedDatePipe } from '../../../../../shared/pipes/localized-date.pipe';
import { TranslationByIdResponse, TranslationTable } from '../../interfaces';
import { ApiError } from '../../../../../shared/utils/api-error.util';
import { TranslationService } from '../../services/translation.service';

@Component({
  imports: [CommonModule, DialogModule, ButtonModule, PIcon, TagModule, SkeletonModule, ImgFallbackDirective, LocalizedDatePipe],
  selector: 'app-translation-view',
  templateUrl: './translation-view.component.html',
})
export class TranslationViewComponent implements OnInit, OnDestroy {
  private readonly _translationService$ = inject(TranslationService);

  readonly visible = model.required<boolean>();
  readonly id = model.required<string>();

  private readonly loadingDetail = signal<boolean>(false);
  private readonly translation = signal<TranslationByIdResponse>(null as unknown as TranslationByIdResponse);

  constructor() {}

  ngOnInit(): void {
    const id = this.id();
    if (id) this.getTranslationById(id);
  }

  ngOnDestroy(): void {
    this.translation.set(null as unknown as TranslationByIdResponse);
    this.id.set('');
  }

  private getTranslationById(id: string): void {
    this.loadingDetail.set(true);
    this._translationService$
      .getById(id)
      .pipe(finalize(() => this.loadingDetail.set(false)))
      .subscribe({
        next: (data: TranslationByIdResponse) => this.translation.set(data),
        error: (err: ApiError) => {
          console.error(err);
          this.visible.set(false);
        },
      });
  }
}
