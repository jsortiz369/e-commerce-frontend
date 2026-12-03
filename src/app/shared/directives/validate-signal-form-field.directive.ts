import { ComponentRef, Directive, effect, ElementRef, inject, OnDestroy, Renderer2, ViewContainerRef } from '@angular/core';
import { FormField } from '@angular/forms/signals';
import { Message } from 'primeng/message';

import FormSignalValidators from '../utils/form-signal.util';

@Directive({
  selector: '[formField]',
})
export class ValidateSignalFormFieldDirective implements OnDestroy {
  private readonly _nativeFormField$ = inject(FormField, { self: true });
  private readonly _el$ = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly _renderer$ = inject(Renderer2);
  private readonly _vcr$ = inject(ViewContainerRef);

  private _messageRef: ComponentRef<Message> | null = null;
  private _errorTextNode: Text | null = null;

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

    if (!this._messageRef) {
      const textNode: Text = this._renderer$.createText(message);
      this._errorTextNode = textNode;
      this._messageRef = this._vcr$.createComponent(Message, {
        projectableNodes: [[textNode]],
      });

      this._messageRef.setInput('severity', 'error');
      this._messageRef.setInput('size', 'small');
      this._messageRef.setInput('variant', 'simple');

      const messageEl = this._messageRef.location.nativeElement as HTMLElement;
      const host = this._el$.nativeElement;
      const wrapper = host.closest('p-floatlabel, p-inputgroup, p-iconfield, [data-textarea-counter-wrapper]');

      if (wrapper) {
        const parent = this._renderer$.parentNode(wrapper);
        if (parent) {
          const nextSibling = this._renderer$.nextSibling(wrapper);
          if (nextSibling) {
            this._renderer$.insertBefore(parent, messageEl, nextSibling);
          } else {
            this._renderer$.appendChild(parent, messageEl);
          }
        }
      }

      return;
    }

    if (this._errorTextNode) {
      this._renderer$.setValue(this._errorTextNode, message);
    }
  }

  private removeErrorMessage(): void {
    if (this._messageRef) {
      const messageEl = this._messageRef.location.nativeElement as HTMLElement;
      const parent = this._renderer$.parentNode(messageEl);
      if (parent) {
        this._renderer$.removeChild(parent, messageEl);
      }
      this._messageRef.destroy();
      this._messageRef = null;
      this._errorTextNode = null;
    }
  }
}
