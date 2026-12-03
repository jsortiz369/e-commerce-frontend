import { CommonModule } from '@angular/common';
import { Component, inject, model, OnDestroy, OnInit, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { PIcon } from '@primeicons/angular/p-icon';
import { Badge } from 'primeng/badge';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';

import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { LocalizedDatePipe } from '../../../../../shared/pipes/localized-date.pipe';
import { LanguageByIdResponse } from '../../interfaces';
import { ApiError } from '../../../../../shared/utils/api-error.util';
import { LanguageService } from '../../services/language.service';

@Component({
  imports: [CommonModule, DialogModule, ButtonModule, PIcon, Badge, TagModule, SkeletonModule, ImgFallbackDirective, LocalizedDatePipe],
  selector: 'app-language-view',
  templateUrl: './language-view.component.html',
})
export class LanguageViewComponent implements OnInit, OnDestroy {
  private readonly _languageService$ = inject(LanguageService);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);

  protected readonly loadingDetail = signal<boolean>(false);
  protected readonly language = signal<LanguageByIdResponse>(null as unknown as LanguageByIdResponse);

  ngOnInit(): void {
    const languageId = this.id();
    if (languageId) this.getLanguageDetail(languageId);
  }

  ngOnDestroy(): void {
    this.language.set(null as unknown as LanguageByIdResponse);
    this.id.set(null);
  }

  private getLanguageDetail(id: string): void {
    this.loadingDetail.set(true);
    this._languageService$
      .getById(id)
      .pipe(finalize(() => this.loadingDetail.set(false)))
      .subscribe({
        next: (data: LanguageByIdResponse) => this.language.set(data),
        error: (err: ApiError) => {
          console.error(err);
        },
      });
  }
}
