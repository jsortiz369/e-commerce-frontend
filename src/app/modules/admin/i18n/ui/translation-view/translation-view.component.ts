import { CommonModule } from '@angular/common';
import { Component, inject, model, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { PIcon } from '@primeicons/angular/p-icon';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { LocalizedDatePipe } from '../../../../../shared/pipes/localized-date.pipe';
import { TranslationByIdResponse, TranslationLanguageRef, TranslationTable } from '../../interfaces';
import { ApiError } from '../../../../../shared/utils/api-error.util';
import { TranslationService } from '../../services/translation.service';

interface TranslationViewDetail {
  id: string;
  value: string;
  translationKey: string;
  language?: Pick<TranslationLanguageRef, 'name' | 'image'> & Partial<Pick<TranslationLanguageRef, 'id' | 'code'>>;
  createdAt?: Date;
  updatedAt?: Date;
}

@Component({
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    PIcon,
    TagModule,
    SkeletonModule,
    ImgFallbackDirective,
    LocalizedDatePipe,
  ],
  selector: 'app-translation-view',
  templateUrl: './translation-view.component.html',
})
export class TranslationViewComponent implements OnInit {
  private readonly _translationService$ = inject(TranslationService);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);
  readonly initialData = model<TranslationTable | null>(null);

  protected readonly loading = signal<boolean>(false);
  protected readonly translation = signal<TranslationViewDetail | null>(null);

  ngOnInit(): void {
    const fallback = this.initialData();
    if (fallback) {
      this.translation.set({
        id: fallback.id,
        value: fallback.value,
        translationKey: fallback.translationKey,
        language: fallback.language,
        createdAt: fallback.createdAt,
        updatedAt: fallback.updatedAt,
      });
    }

    const translationId = this.id();
    if (translationId) {
      this.getTranslationDetail(translationId);
    }
  }

  private getTranslationDetail(id: string): void {
    this.loading.set(true);
    this._translationService$
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data: TranslationByIdResponse) => {
          const fallback = this.initialData();
          this.translation.set({
            id: data.id,
            value: data.value,
            translationKey: data.translationKey.key,
            language: data.language ?? fallback?.language,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          });
        },
        error: (err: ApiError) => {
          console.error(err);
          if (!this.translation()) {
            this.closeDialog();
          }
        },
      });
  }

  protected closeDialog(): void {
    this.translation.set(null);
    this.id.set(null);
    this.visible.set(false);
  }
}
