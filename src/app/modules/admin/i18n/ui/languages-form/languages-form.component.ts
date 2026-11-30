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

import { ValidateSignalFormFieldDirective } from '../../../../../shared/directives/validate-signal-form-field.directive';
import {
  maxLengthOnInteraction,
  minLengthOnInteraction,
  patternOnInteraction,
  requiredOnInteraction,
} from '../../../../../shared/utils/form-signal.util';
import { LanguageService } from '../../services/language.service';
import { LanguageExistResponse } from '../../interfaces';
import { LoadersSystem } from '../../../../../shared/services/loaders-system';

export interface LanguageFormModel {
  flag: File;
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
export class LanguagesFormComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly _languageService$ = inject(LanguageService);
  private readonly _loadingService$ = inject(LoadersSystem);

  readonly visible = model.required<boolean>();
  readonly id = model<string | null>(null);
  readonly createOrUpdate = output<void>();

  private readonly fileUpload = viewChild<FileUpload>('fu');
  private readonly boundInput = signal<HTMLInputElement | undefined>(undefined);

  private readonly maxFileSize = 2 * 1024 * 1024; // 2 MB
  private readonly acceptedFormatsLabel = signal('WEBP, PNG, JPG, SVG' as const).asReadonly();
  private readonly directionOptions = signal([
    { label: 'LTR', value: 'LTR' as const },
    { label: 'RTL', value: 'RTL' as const },
  ]).asReadonly();

  private readonly languageModel = signal<LanguageFormModel>({
    flag: null as unknown as File,
    name: '',
    code: '',
    direction: 'LTR',
    isVisible: false,
    isActive: false,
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

  constructor() {}

  ngOnInit(): void {
    console.log(this.id());
  }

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

  private onFileCancel() {
    this.languageForm.flag().markAsTouched();
  }

  private onFileSelect(event: FileSelectEvent) {
    const file = event.currentFiles?.[0] ?? event.files?.[0] ?? null;
    this.languageForm.flag().markAsTouched();
    if (!file) {
      this.languageForm.flag().value.set(null as unknown as File);
      return;
    }

    this.languageForm.flag().value.set(file);
  }

  private onFileClear(): void {
    this.languageForm.flag().value.set(null as unknown as File);
  }

  private submit() {
    if (!this.languageForm().valid()) return;

    if (this.id()) {
      this.update();
      return;
    }

    this.create();
  }

  private create() {
    const payload = this.languageForm().value();

    this._loadingService$.showLoader({
      action: 'general',
      title: 'language.loader.create.title'.translate(),
      subtitle: `${payload.name} (${payload.code})`,
    });
    this._languageService$
      .create({ name: payload.name, code: payload.code, direction: payload.direction, flag: payload.flag })
      .pipe(finalize(() => this._loadingService$.hideLoader()))
      .subscribe({
        next: () => {
          this.languageForm().reset();
          this.id.set(null);
          this.visible.set(false);
          this.createOrUpdate.emit();
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  private update() {}

  private toPayload(): LanguageCreatePayload {
    const model = this.languageForm().value();
    const formData = new FormData();

    formData.append('name', model.name);
    formData.append('code', model.code);
    formData.append('direction', model.direction);
    formData.append('isVisible', model.isVisible.toString());
    formData.append('isActive', model.isActive.toString());

    if (model.flag) formData.append('flag', model.flag);
    return { ...model, formData };
  }

  private validateFlag(logic: ChildFieldContext<File>) {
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
