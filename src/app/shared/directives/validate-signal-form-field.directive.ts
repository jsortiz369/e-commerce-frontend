import { Directive, effect, ElementRef, inject, OnDestroy, Renderer2 } from '@angular/core';
import { FormField } from '@angular/forms/signals';


import FormSignalValidators from '../utils/form-signal.util';

@Directive({
  selector: '[formField]',
})
export class ValidateSignalFormFieldDirective implements OnDestroy {
  private readonly _nativeFormField$ = inject(FormField, { self: true });
  private readonly _el$ = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _renderer$ = inject(Renderer2);


  private _errorElement: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const fieldTree = this._nativeFormField$.field();
      const fieldState = fieldTree();

      const message = this.resolveErrorMessage(fieldState.errors());
      if (message) this.showErrorMessage(message);
      else this.removeErrorMessage();
    });
  }

  ngOnDestroy(): void {
    this.removeErrorMessage();
  }

  private resolveErrorMessage(errors: readonly any[]): string {
    if (!errors || errors.length === 0) return '';

    const firstError = errors[0];
    if (firstError.message) return String(firstError.message).translate();

    const fallbackFn = FormSignalValidators.DEFAULT_ERROR_MESSAGES[firstError.kind];
    return fallbackFn ? fallbackFn(firstError) : 'form.error.invalid'.translate('Campo inválido.');
  }

  private showErrorMessage(message: string): void {
    if (!message) {
      this.removeErrorMessage();
      return;
    }

    if (!this._errorElement) {
      this._errorElement = this._renderer$.createElement('small');
      this._renderer$.addClass(this._errorElement, 'p-error');
      this._renderer$.addClass(this._errorElement, 'block');
      this._renderer$.setStyle(this._errorElement, 'color', 'var(--p-message-error-simple-color, #ef4444)');
      this._renderer$.setStyle(this._errorElement, 'font-size', 'var(--text-sm)');

      const host = this._el$.nativeElement;
      const wrapper = host.closest('p-floatlabel, p-inputgroup, p-iconfield');
      const anchorElement = wrapper ?? host;
      const parent = this._renderer$.parentNode(anchorElement);

      if (parent) {
        const nextSibling = this._renderer$.nextSibling(anchorElement);
        if (nextSibling) {
          this._renderer$.insertBefore(parent, this._errorElement, nextSibling);
        } else {
          this._renderer$.appendChild(parent, this._errorElement);
        }
      }
    }

    this._renderer$.setProperty(this._errorElement, 'textContent', message);
  }

  private removeErrorMessage(): void {
    if (this._errorElement) {
      const parent = this._renderer$.parentNode(this._errorElement);
      if (parent) {
        this._renderer$.removeChild(parent, this._errorElement);
      }
      this._errorElement = null;
    }
  }
}
