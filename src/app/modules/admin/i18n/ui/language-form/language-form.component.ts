import { AfterViewInit, Component, inject, model, OnDestroy, OnInit, output, resource, Signal, signal, viewChild } from '@angular/core';
import { AsyncValidatorOptions, ChildFieldContext, form, FormField, PathKind, required, validate, validateAsync } from '@angular/forms/signals';
import { CommonModule } from '@angular/common';
import { finalize, firstValueFrom } from 'rxjs';
import { PIcon } from '@primeicons/angular/p-icon';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { FileSelectEvent, FileUpload, FileUploadModule } from 'primeng/fileupload';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { SelectButtonModule } from 'primeng/selectbutton';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { SkeletonModule } from 'primeng/skeleton';

import { ValidateSignalFormFieldDirective } from '../../../../../shared/directives/validate-signal-form-field.directive';
import { ImgFallbackDirective } from '../../../../../shared/directives/img-fallback.directive';
import {
  maxLengthOnInteraction,
  minLengthOnInteraction,
  patternOnInteraction,
  requiredOnInteraction,
} from '../../../../../shared/utils/form-signal.util';
import { ApiError } from '../../../../../shared/utils/api-error.util';
import { LanguageService } from '../../services/language.service';
import { LanguageByIdResponse, LanguageExistResponse } from '../../interfaces';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';

export interface LanguageFormModel {
  flag: File | null;
  name: string;
  code: string;
  direction: 'LTR' | 'RTL';
  isVisible: boolean;
  isActive: boolean;
}

@Component({
  imports: [
    CommonModule,
    DialogModule,
    ButtonModule,
    PIcon,
    MessageModule,
    FileUploadModule,
    InputTextModule,
    ToggleSwitchModule,
    SelectButtonModule,
    FormField,
    IconFieldModule,
    InputIconModule,
    SkeletonModule,
    ValidateSignalFormFieldDirective,
    ImgFallbackDirective,
  ],
  selector: 'app-language-form',
  templateUrl: './language-form.component.html',
})
export class LanguageFormComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly _languageService$ = inject(LanguageService);
  private readonly _loadingService$ = inject(LoadersSystem);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);
  readonly createOrUpdate = output<void>();

  private readonly fileUpload = viewChild<FileUpload>('fu');
  private readonly boundInput = signal<HTMLInputElement | undefined>(undefined);

  protected readonly maxFileSize = 2 * 1024 * 1024; // 2 MB
  protected readonly acceptedFormatsLabel = signal('WEBP, PNG, JPG, SVG' as const).asReadonly();
  protected readonly directionOptions = signal([
    { label: 'LTR', value: 'LTR' as const },
    { label: 'RTL', value: 'RTL' as const },
  ]).asReadonly();

  private readonly loadingDetail = signal<boolean>(false);
  private readonly existingImageUrl = signal<string | null>(null);

  private readonly languageModel = signal<LanguageFormModel>({
    flag: null,
    name: '',
    code: '',
    direction: 'LTR',
    isVisible: false,
    isActive: false,
  });

  private readonly languageForm = form(this.languageModel, (schema) => {
    required(schema.flag, {
      when: () => !this.id() && !this.existingImageUrl(),
      message: () => 'language.form.error.flagRequired'.translate(),
    });
    requiredOnInteraction(schema.name, 'language.form.error.nameRequired');
    minLengthOnInteraction(schema.name, 2, 'language.form.error.nameMinLength');
    maxLengthOnInteraction(schema.name, 60, 'language.form.error.nameMaxLength');
    requiredOnInteraction(schema.code, 'language.form.error.codeRequired');
    patternOnInteraction(schema.code, /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/, 'language.form.error.codePattern');

    validate(schema.flag, (data) => this.validateFlag(data));
    validateAsync(schema.code, { ...this.existingCodeValidator() });
  });

  constructor() {}

  ngOnInit(): void {
    const languageId = this.id();
    if (languageId) this.getLanguageById(languageId);
  }

  ngAfterViewInit(): void {
    this.bindCancelListener();
  }

  ngOnDestroy(): void {
    if (this.boundInput()) {
      this.boundInput()!.removeEventListener('cancel', this.onFileCancel);
      this.boundInput.set(undefined);
    }

    this.languageForm().reset();
    this.existingImageUrl.set(null);
    this.id.set(null);
  }

  private getLanguageById(id: string): void {
    this.loadingDetail.set(true);
    this._languageService$
      .getById(id)
      .pipe(
        finalize(() => {
          this.loadingDetail.set(false);
          setTimeout(() => this.bindCancelListener());
        }),
      )
      .subscribe({
        next: (data: LanguageByIdResponse) => {
          this.existingImageUrl.set(data.image ?? null);
          this.languageForm().value.set({
            name: data.name,
            code: data.code,
            direction: data.direction,
            flag: null,
            isVisible: data.isVisible,
            isActive: data.isActive,
          });
        },
        error: (err: ApiError) => {
          console.error(err);
          this.visible.set(false);
        },
      });
  }

  private bindCancelListener(): void {
    const fuInstance = this.fileUpload();
    const host = fuInstance?.el?.nativeElement as HTMLElement | undefined;
    const input = host?.querySelector<HTMLInputElement>('input[type="file"]');

    if (!input || input === this.boundInput()) {
      return;
    }

    this.boundInput.set(input);
    input.addEventListener('cancel', this.onFileCancel);
  }

  private onFileCancel() {
    this.languageForm.flag().markAsTouched();
  }

  private onFileSelect(event: FileSelectEvent): void {
    const file = event.currentFiles?.[0] ?? event.files?.[0] ?? null;
    this.languageForm.flag().markAsTouched();
    if (!file) {
      this.languageForm.flag().value.set(null);
      return;
    }

    this.languageForm.flag().value.set(file);
  }

  private onFileClear(): void {
    this.languageForm.flag().value.set(null);
  }

  private removeExistingImage(): void {
    this.existingImageUrl.set(null);
    this.languageForm.flag().value.set(null);
    this.languageForm.flag().markAsTouched();
  }

  private submit(): void {
    if (!this.languageForm().valid()) return;

    if (this.id()) {
      this.update();
      return;
    }

    this.create();
  }

  private create(): void {
    const payload = this.languageForm().value();
    if (!payload.flag) return;

    this._loadingService$.showLoader({
      action: 'general',
      title: 'language.loader.create.title'.translate(),
      subtitle: `${payload.name} (${payload.code})`,
    });
    this._languageService$
      .create({
        name: payload.name.trim(),
        code: payload.code.trim(),
        direction: payload.direction,
        flag: payload.flag,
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
    const languageId = this.id();
    if (!languageId) return;

    const payload = this.languageForm().value();

    this._loadingService$.showLoader({
      action: 'general',
      title: 'language.loader.update.title'.translate(),
      subtitle: `${payload.name} (${payload.code})`,
    });
    this._languageService$
      .update(languageId, {
        name: payload.name.trim(),
        code: payload.code.trim(),
        direction: payload.direction,
        isVisible: payload.isVisible,
        isActive: payload.isActive,
        flag: payload.flag,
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

  private validateFlag(logic: ChildFieldContext<File | null>) {
    const file = logic.value();
    if (!file) return null;

    if (file.size > this.maxFileSize) {
      return {
        kind: 'maxFileSize',
        message: 'language.form.error.flagMaxSize'.translate(),
      };
    }

    if (!file.type.startsWith('image/')) {
      return {
        kind: 'fileType',
        message: 'language.form.error.flagInvalidType'.translate(),
      };
    }

    return null;
  }

  private existingCodeValidator(): AsyncValidatorOptions<string, string, LanguageExistResponse, PathKind.Child> {
    return {
      params: ({ value }) => value().trim(),
      debounce: 500,
      factory: (params: Signal<string | undefined>) =>
        resource({
          params,
          loader: async ({ params: code }) => {
            if (!code) return { available: true };

            const currentId = this.id();
            return await firstValueFrom(this._languageService$.existsCode(code, currentId ?? undefined));
          },
        }),

      onSuccess: ({ available }: LanguageExistResponse) =>
        !available
          ? {
              kind: 'codeExists',
              message: 'language.form.error.codeExists'.translate(),
            }
          : null,

      onError: () => ({
        kind: 'serverError',
        message: 'language.form.error.codeValidationFailed'.translate(),
      }),
    };
  }
}
