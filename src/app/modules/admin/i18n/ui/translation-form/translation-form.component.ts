import { CommonModule } from '@angular/common';
import { Component, inject, model, OnDestroy, OnInit, output, resource, Signal, signal } from '@angular/core';
import { AsyncValidatorOptions, disabled, form, FormField, PathKind, SchemaPath, validateAsync } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular/p-icon';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { MessageModule } from 'primeng/message';
import { SkeletonModule } from 'primeng/skeleton';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';

import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import { TextareaCounterDirective } from '../../../../../shared/directives/textarea-counter.directive';
import { ValidateSignalFormFieldDirective } from '../../../../../shared/directives/validate-signal-form-field.directive';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';
import { maxLengthOnInteraction, minLengthOnInteraction, requiredOnInteraction } from '../../../../../shared/utils/form-signal.util';
import { LanguageService } from '../../services/language.service';
import { TranslationService } from '../../services/translation.service';
import { LazySelectComponent, LazySelectFetchParams } from '../../../../../shared/components/lazy-select/lazy-select.component';
import { LanguageSelectOption, TranslationByIdResponse, TranslationExistResponse, TranslationKeySelectOption } from '../../interfaces';
import { finalize, firstValueFrom } from 'rxjs';
import { ApiError } from '../../../../../shared/utils/api-error.util';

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
    TextareaCounterDirective,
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

  private readonly loadingDetail = signal<boolean>(false);
  private readonly selectedKeyDefault = signal<TranslationKeySelectOption | null>(null);
  private readonly selectedLanguageDefault = signal<LanguageSelectOption | null>(null);

  private readonly translationModel = signal<TranslationFormModel>({ languageId: '', translationKeyId: '', value: '' });
  private readonly translationForm = form(this.translationModel, (schema) => {
    requiredOnInteraction(schema.languageId, 'translation.form.error.languageRequired');
    requiredOnInteraction(schema.translationKeyId, 'translation.form.error.keyRequired');
    requiredOnInteraction(schema.value, 'translation.form.error.valueRequired');
    minLengthOnInteraction(schema.value, 1, 'translation.form.error.valueMinLength');
    maxLengthOnInteraction(schema.value, 2000, 'translation.form.error.valueMaxLength');

    disabled(schema.translationKeyId, { when: ({ valueOf }) => !(valueOf(schema.languageId) ?? '').trim() });
    validateAsync(schema.translationKeyId, this.existingKeyAndLanguageValidator(schema.languageId));
  });

  constructor() {}

  ngOnInit(): void {
    const translationId = this.id();
    if (translationId) this.getTranslationById(translationId);
  }

  ngOnDestroy(): void {
    this.selectedKeyDefault.set(null);
    this.selectedLanguageDefault.set(null);
    this.translationForm().reset();
    this.id.set(null);
  }

  private getSelectLanguages(params: LazySelectFetchParams) {
    return this._languageService$.getSelect(params);
  }

  private getSelectKeys(params: LazySelectFetchParams) {
    return this._translationService$.getKeysSelect(params);
  }

  private getTranslationById(id: string): void {
    this.loadingDetail.set(true);
    this._translationService$
      .getById(id)
      .pipe(finalize(() => this.loadingDetail.set(false)))
      .subscribe({
        next: (data: TranslationByIdResponse) => {
          this.translationForm().value.set({
            languageId: data.language.id,
            translationKeyId: data.translationKey.id,
            value: data.value,
          });

          this.selectedLanguageDefault.set(data.language);
          this.selectedKeyDefault.set(data.translationKey);
        },
        error: (err: ApiError) => {
          console.error(err);
          this.visible.set(false);
        },
      });
  }

  private submit(): void {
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
      subtitle: `${this.selectedKeyDefault()?.key}`,
    });
    this._translationService$
      .create({
        languageId: payload.languageId,
        translationKeyId: payload.translationKeyId,
        value: payload.value,
      })
      .pipe(finalize(() => this._loadingService$.hideLoader()))
      .subscribe({
        next: () => {
          this.visible.set(false);
          this.createOrUpdate.emit();
        },
        error: (err: ApiError) => {
          console.error(err);
        },
      });
  }

  private update(): void {
    const payload = this.translationForm().value();

    this._loadingService$.showLoader({
      action: 'general',
      title: 'translation.loader.update.title'.translate(),
      subtitle: `${this.selectedKeyDefault()?.key}`,
    });
    this._translationService$
      .update(this.id()!, {
        languageId: payload.languageId,
        translationKeyId: payload.translationKeyId,
        value: payload.value,
      })
      .pipe(finalize(() => this._loadingService$.hideLoader()))
      .subscribe({
        next: () => {
          this.visible.set(false);
          this.createOrUpdate.emit();
        },
        error: (err: ApiError) => {
          console.error(err);
        },
      });
  }

  private existingKeyAndLanguageValidator(
    languageIdPath: SchemaPath<string>,
  ): AsyncValidatorOptions<string, string | undefined, TranslationExistResponse, PathKind.Child> {
    return {
      params: ({ value, valueOf }) => {
        const translationKeyId = (value() ?? '').trim();
        const languageId = (valueOf(languageIdPath) ?? '').trim();
        if (!translationKeyId || !languageId) return undefined;

        return `${translationKeyId}::${languageId}::${this.id() ?? ''}`;
      },
      debounce: 300,
      factory: (params: Signal<string | undefined>) =>
        resource({
          params,
          loader: async ({ params: key }) => {
            const [translationKeyId, languageId, currentId] = key.split('::');
            return await firstValueFrom(
              this._translationService$.existsTranslationKeyAndLanguage(translationKeyId, languageId, currentId || undefined),
            );
          },
        }),
      onSuccess: ({ available }: TranslationExistResponse) =>
        !available
          ? {
              kind: 'translationExists',
              message: 'translation.form.error.translationExists'.translate(),
            }
          : null,
      onError: () => ({ kind: 'serverError', message: 'translation.form.error.validationFailed'.translate() }),
    };
  }
}
