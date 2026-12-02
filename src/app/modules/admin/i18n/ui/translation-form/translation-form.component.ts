import { CommonModule } from '@angular/common';
import { Component, inject, model, OnDestroy, OnInit, output, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular/p-icon';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';

import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { ValidateSignalFormFieldDirective } from '../../../../../shared/directives/validate-signal-form-field.directive';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';
import { maxLengthOnInteraction, minLengthOnInteraction, requiredOnInteraction } from '../../../../../shared/utils/form-signal.util';
import { LanguageService } from '../../services/language.service';
import { TranslationService } from '../../services/translation.service';
import { LazySelectComponent, LazySelectFetchParams } from '../../../../../shared/components/lazy-select/lazy-select.component';

export interface TranslationFormModel {
  languageId: string;
  translationKeyId: string;
  value: string;
}

@Component({
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    MessageModule,
    TextareaModule,
    TagModule,
    SkeletonModule,
    PIcon,
    FormField,
    ValidateSignalFormFieldDirective,
    ImgFallbackDirective,
    LazySelectComponent,
  ],
  selector: 'app-translation-form',
  templateUrl: './translation-form.component.html',
  host: {
    class: 'block w-full',
  },
})
export class TranslationFormComponent implements OnInit, OnDestroy {
  private readonly _translationService$ = inject(TranslationService);
  private readonly _languageService$ = inject(LanguageService);
  private readonly _loadingService$ = inject(LoadersSystem);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);
  readonly createOrUpdate = output<void>();

  protected readonly selectedKeyLabel = signal<string>('');

  private readonly translationModel = signal<TranslationFormModel>({ languageId: '', translationKeyId: '', value: '' });
  protected readonly translationForm = form(this.translationModel, (schema) => {
    requiredOnInteraction(schema.languageId, 'translation.form.error.languageRequired');
    requiredOnInteraction(schema.translationKeyId, 'translation.form.error.keyRequired');
    requiredOnInteraction(schema.value, 'translation.form.error.valueRequired');
    minLengthOnInteraction(schema.value, 1, 'translation.form.error.valueMinLength');
    maxLengthOnInteraction(schema.value, 2000, 'translation.form.error.valueMaxLength');
  });

  constructor() {}

  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.id.set(null);
  }

  private getSelectLanguages(params: LazySelectFetchParams) {
    return this._languageService$.getSelect(params);
  }

  private getSelectKeys(params: LazySelectFetchParams) {
    return this._translationService$.getKeysSelect(params);
  }

  /*  
  protected readonly loadingDetail = signal<boolean>(false);
  protected readonly selectedLanguageDefault = signal<LanguageSelectOption | null>(null);
  protected readonly selectedKeyDefault = signal<TranslationKeySelectOption | null>(null);
  protected readonly selectedKeyLabel = signal<string>('');

  

  protected readonly fetchLanguages: LazySelectFetchFn<LanguageSelectOption> = (params) => this._languageService$.getSelect(params);

  protected readonly fetchStaticKeys: LazySelectFetchFn<TranslationKeySelectOption> = (params) => this._translationService$.getStatics(params);

  ngOnInit(): void {
    const translationId = this.id();
    if (translationId) {
      this.getTranslationById(translationId);
    }
  }

  private getTranslationById(id: string): void {
    this.loadingDetail.set(true);
    this._translationService$
      .getById(id)
      .pipe(finalize(() => this.loadingDetail.set(false)))
      .subscribe({
        next: (data: TranslationByIdResponse) => {
          const resolvedLanguageId = data.language?.id ?? '';
          const resolvedKeyId = data.translationKey.id;

          if (data.language) {
            this.selectedLanguageDefault.set({
              id: data.language.id,
              name: data.language.name,
              code: data.language.code,
              image: data.language.image,
            });
          }

          this.selectedKeyDefault.set(data.translationKey);
          this.selectedKeyLabel.set(data.translationKey.key);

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
    this.selectedLanguageDefault.set(null);
    this.selectedKeyDefault.set(null);
    this.selectedKeyLabel.set('');
    this.translationForm().reset();
    this.id.set(null);
    this.visible.set(false);
  }

  protected submit(): void {
    this.translationForm.languageId().markAsTouched();
    this.translationForm.translationKeyId().markAsTouched();
    this.translationForm.value().markAsTouched();

    if (!this.translationForm().valid()) return;

    if (this.id()) {
      this.update();
      return;
    }

    this.create();
  }

  private create(): void {
    const payload = this.translationForm().value();

    this._loadingService$.showLoader({
      action: 'general',
      title: 'translation.loader.create.title'.translate(),
      subtitle: this.selectedKeyLabel(),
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

    this._loadingService$.showLoader({
      action: 'general',
      title: 'translation.loader.update.title'.translate(),
      subtitle: this.selectedKeyLabel(),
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
