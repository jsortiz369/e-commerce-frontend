import { Component, inject, model, OnDestroy, resource, signal, viewChild } from '@angular/core';
import { ChildFieldContext, form, FormField, required, validate, validateAsync } from '@angular/forms/signals';
import { CommonModule } from '@angular/common';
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

import { ValidateSignalFormFieldDirective } from '../../../../../shared/directives/validate-signal-form-field.directive';
import {
  maxLengthOnInteraction,
  minLengthOnInteraction,
  patternOnInteraction,
  requiredOnInteraction,
} from '../../../../../shared/utils/form-signal.util';
import { LanguageService } from '../../services/language.service';

export interface LanguageFormModel {
  flag: File | null;
  name: string;
  code: string;
  direction: 'LTR' | 'RTL';
  isVisible: boolean;
  isActive: boolean;
}

export interface LanguageCreatePayload extends LanguageFormModel {
  formData: FormData;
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
    ValidateSignalFormFieldDirective,
    IconFieldModule,
    InputIconModule,
  ],
  selector: 'app-languages-form',
  templateUrl: './languages-form.component.html',
})
export class LanguagesFormComponent implements OnDestroy {
  private readonly _languageService$ = inject(LanguageService);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);

  private readonly fileUpload = viewChild<FileUpload>('fu');
  private readonly boundInput = signal<HTMLInputElement | undefined>(undefined);

  private readonly maxFileSize = 2 * 1024 * 1024; // 2 MB
  private readonly acceptedFormatsLabel = signal('WEBP, PNG, JPG, SVG' as const).asReadonly();
  private readonly directionOptions = signal([
    { label: 'LTR', value: 'LTR' as const },
    { label: 'RTL', value: 'RTL' as const },
  ]).asReadonly();

  private readonly languageModel = signal<LanguageFormModel>({
    flag: null,
    name: '',
    code: '',
    direction: 'LTR',
    isVisible: true,
    isActive: true,
  });

  private readonly languageForm = form(this.languageModel, (schema) => {
    required(schema.flag, { message: 'language.form.error.flagRequired'.translate() });
    requiredOnInteraction(schema.name, 'language.form.error.nameRequired');
    minLengthOnInteraction(schema.name, 2, 'language.form.error.nameMinLength');
    maxLengthOnInteraction(schema.name, 60, 'language.form.error.nameMaxLength');
    requiredOnInteraction(schema.code, 'language.form.error.codeRequired');
    patternOnInteraction(schema.code, /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/, 'language.form.error.codePattern');

    validate(schema.flag, (data) => this.validateFlag(data));
    validateAsync(schema.code, { ...this.existingCodeValidator() });
  });

  private readonly onFileCancel = (): void => {
    this.languageForm.flag().markAsTouched();
  };

  constructor() {}

  ngAfterViewInit(): void {
    const fuInstance = this.fileUpload();
    const host = fuInstance?.el?.nativeElement as HTMLElement | undefined;
    const input = host?.querySelector<HTMLInputElement>('input[type="file"]');

    if (!input || input === this.boundInput()) {
      return;
    }

    this.boundInput.set(input);
    input.addEventListener('cancel', this.onFileCancel);
  }

  ngOnDestroy(): void {
    if (this.boundInput()) {
      this.boundInput()!.removeEventListener('cancel', this.onFileCancel);
      this.boundInput.set(undefined);
    }
  }

  private onFileSelect(event: FileSelectEvent) {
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

  private submit() {
    if (!this.languageForm().valid()) return;

    console.log(this.languageForm().value());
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

  private existingCodeValidator() {
    return {
      params: (ctx) => ctx.value().trim(),
      debounce: 400,

      factory: (params: string) =>
        resource({
          params,
          loader: async ({ params: code }) => {
            if (!code) return false;

            return await this._languageService$.existsCode(code, this.id() == null ? undefined : this.id()!);
          },
        }),

      onSuccess: (exists: boolean) =>
        exists
          ? {
              kind: 'codeExists',
              message: 'Este código ya está registrado.',
            }
          : null,

      onError: () => ({
        kind: 'serverError',
        message: 'No se pudo validar el código.',
      }),
    };
  }
}
