import { CommonModule } from '@angular/common';
import { Component, inject, model, OnInit, signal } from '@angular/core';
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
export class LanguageViewComponent implements OnInit {
  private readonly _languageService$ = inject(LanguageService);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);

  protected readonly loading = signal<boolean>(false);
  protected readonly language = signal<LanguageByIdResponse | null>(null);

  ngOnInit(): void {
    const languageId = this.id();
    if (languageId) this.getLanguageDetail(languageId);
  }

  private getLanguageDetail(id: string): void {
    this.loading.set(true);
    this._languageService$
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data: LanguageByIdResponse) => {
          this.language.set(data);
        },
        error: (err: ApiError) => {
          console.error(err);
          this.closeDialog();
        },
      });
  }

  private closeDialog(): void {
    this.language.set(null);
    this.id.set(null);
    this.visible.set(false);
  }
}
