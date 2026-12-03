import { computed, Directive, effect, ElementRef, inject, input, OnDestroy, OnInit, Renderer2, signal } from '@angular/core';
import { FormField } from '@angular/forms/signals';

type TextareaCounterStatus = 'idle' | 'normal' | 'normalFocused' | 'warning' | 'exceeded';

let nextCounterUid = 0;

const NUMBER_FORMATTER = new Intl.NumberFormat();

const BADGE_BASE_CLASS = `pointer-events-none absolute bottom-2 end-2.5 z-10 inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] leading-none tabular-nums backdrop-blur-[2px] select-none transition-colors duration-200 motion-reduce:transition-none`;

const BADGE_STATE_CLASSES: Record<TextareaCounterStatus, string> = {
  idle: 'border-surface-200/70 bg-surface-0/80 text-surface-400 dark:border-surface-700/70 dark:bg-surface-900/80 dark:text-surface-400',
  normal: 'border-surface-200/80 bg-surface-0/85 text-surface-600 dark:border-surface-700/80 dark:bg-surface-900/85 dark:text-surface-300',
  normalFocused: 'border-primary-200/80 bg-primary-50/85 text-primary-700 dark:border-primary-800/70 dark:bg-primary-950/80 dark:text-primary-300',
  warning: 'border-warning-200/90 bg-warning-50/90 text-warning-700 dark:border-warning-800/80 dark:bg-warning-950/85 dark:text-warning-300',
  exceeded: 'border-danger-200/90 bg-danger-50/90 text-danger-600 dark:border-danger-800/80 dark:bg-danger-950/85 dark:text-danger-400',
};

function parsePositiveNumber(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null;
}

@Directive({
  selector: 'textarea[appTextareaCounter]',
  host: {
    '(input)': 'onInput()',
    '(focus)': 'focused.set(true)',
    '(blur)': 'focused.set(false)',
  },
})
export class TextareaCounterDirective implements OnInit, OnDestroy {
  private readonly _el$ = inject<ElementRef<HTMLTextAreaElement>>(ElementRef);
  private readonly _renderer$ = inject(Renderer2);
  private readonly _formField$ = inject(FormField, { self: true, optional: true });

  readonly appTextareaCounter = input<number | string | null | undefined>(undefined);
  readonly counterWarnThreshold = input<number>(0.8);
  readonly counterEnforceLimit = input<boolean>(false);

  protected readonly focused = signal<boolean>(false);
  private readonly domValue = signal<string>('');
  private readonly nativeMaxLength = signal<number | null>(null);
  private readonly mounted = signal<boolean>(false);
  private readonly counterId = `textarea-counter-${++nextCounterUid}`;

  private _wrapperEl: HTMLElement | null = null;
  private _badgeEl: HTMLElement | null = null;
  private _countTextNode: Text | null = null;
  private _separatorEl: HTMLElement | null = null;
  private _maxEl: HTMLElement | null = null;
  private _maxTextNode: Text | null = null;

  private readonly currentCount = computed<number>(() => {
    if (this._formField$) {
      const fieldValue = this._formField$.field()().value();
      if (typeof fieldValue === 'string') return fieldValue.length;
      if (fieldValue === null || fieldValue === undefined) return 0;
      return String(fieldValue).length;
    }

    return this.domValue().length;
  });

  private readonly resolvedMaxLength = computed<number | null>(() => {
    const fromInput = parsePositiveNumber(this.appTextareaCounter());
    if (fromInput !== null) return fromInput;

    const fromAttr = this.nativeMaxLength();
    if (fromAttr !== null) return fromAttr;

    if (this._formField$) {
      const fieldMax = this._formField$.field()().maxLength?.();
      return parsePositiveNumber(fieldMax);
    }

    return null;
  });

  private readonly status = computed<TextareaCounterStatus>(() => {
    const current = this.countOrZero();
    const max = this.resolvedMaxLength();

    if (!max || max <= 0) return current === 0 ? 'idle' : this.focused() ? 'normalFocused' : 'normal';
    if (current > max) return 'exceeded';
    if (current === 0) return 'idle';
    if (current / max >= this.counterWarnThreshold()) return 'warning';
    return this.focused() ? 'normalFocused' : 'normal';
  });

  private countOrZero(): number {
    return Math.max(0, this.currentCount());
  }

  constructor() {
    effect(() => {
      if (!this.mounted() || !this._badgeEl || !this._countTextNode) return;

      const count = this.countOrZero();
      const max = this.resolvedMaxLength();
      const currentStatus = this.status();

      this._renderer$.setValue(this._countTextNode, NUMBER_FORMATTER.format(count));
      this._renderer$.setAttribute(this._badgeEl, 'class', `${BADGE_BASE_CLASS} ${BADGE_STATE_CLASSES[currentStatus]}`);

      if (max !== null && max > 0) {
        if (!this._separatorEl || !this._maxEl || !this._maxTextNode) {
          this._separatorEl = this._renderer$.createElement('span') as HTMLElement;
          this._renderer$.setAttribute(this._separatorEl, 'class', 'opacity-40');
          this._renderer$.appendChild(this._separatorEl, this._renderer$.createText('/'));

          this._maxEl = this._renderer$.createElement('span') as HTMLElement;
          this._renderer$.setAttribute(this._maxEl, 'class', 'opacity-70');
          this._maxTextNode = this._renderer$.createText(NUMBER_FORMATTER.format(max));
          this._renderer$.appendChild(this._maxEl, this._maxTextNode);

          this._renderer$.appendChild(this._badgeEl, this._separatorEl);
          this._renderer$.appendChild(this._badgeEl, this._maxEl);
        } else {
          this._renderer$.setValue(this._maxTextNode, NUMBER_FORMATTER.format(max));
        }
      } else if (this._separatorEl && this._maxEl) {
        this._renderer$.removeChild(this._badgeEl, this._separatorEl);
        this._renderer$.removeChild(this._badgeEl, this._maxEl);
        this._separatorEl = null;
        this._maxEl = null;
        this._maxTextNode = null;
      }
    });

    effect(() => {
      const host = this._el$.nativeElement;
      const limit = this.resolvedMaxLength();

      if (this.counterEnforceLimit() && limit !== null) {
        this._renderer$.setAttribute(host, 'maxlength', String(limit));
      }
    });
  }

  ngOnInit(): void {
    const host = this._el$.nativeElement;
    this.domValue.set(host.value ?? '');
    this.nativeMaxLength.set(host.maxLength > 0 ? host.maxLength : null);

    this.mountCounterBadge();
    this.attachAriaDescribedBy();
    this.mounted.set(true);
  }

  ngOnDestroy(): void {
    this.mounted.set(false);
    this.detachAriaDescribedBy();
    this.destroyCounterBadge();
  }

  protected onInput(): void {
    this.domValue.set(this._el$.nativeElement.value ?? '');
  }

  private mountCounterBadge(): void {
    const badge = this._renderer$.createElement('span') as HTMLElement;
    this._renderer$.setAttribute(badge, 'id', this.counterId);
    this._renderer$.setAttribute(badge, 'data-textarea-counter', '');
    this._renderer$.setAttribute(badge, 'class', `${BADGE_BASE_CLASS} ${BADGE_STATE_CLASSES.idle}`);

    const countEl = this._renderer$.createElement('span') as HTMLElement;
    this._renderer$.setAttribute(countEl, 'class', 'font-semibold');
    const countText: Text = this._renderer$.createText('0');
    this._renderer$.appendChild(countEl, countText);
    this._renderer$.appendChild(badge, countEl);

    this._badgeEl = badge;
    this._countTextNode = countText;

    const host = this._el$.nativeElement;
    this._renderer$.addClass(host, 'block');
    this._renderer$.setStyle(host, 'padding-bottom', '1.75rem');

    const floatLabel = host.closest('p-floatlabel') as HTMLElement | null;
    if (floatLabel) {
      this._renderer$.appendChild(floatLabel, badge);
      return;
    }

    const parent = this._renderer$.parentNode(host);
    if (parent) {
      const wrapper = this._renderer$.createElement('div') as HTMLElement;
      this._renderer$.setAttribute(wrapper, 'data-textarea-counter-wrapper', '');
      this._renderer$.setAttribute(wrapper, 'class', 'relative block w-full');

      this._renderer$.insertBefore(parent, wrapper, host);
      this._renderer$.appendChild(wrapper, host);
      this._renderer$.appendChild(wrapper, badge);
      this._wrapperEl = wrapper;
    }
  }

  private destroyCounterBadge(): void {
    if (this._badgeEl) {
      const badgeParent = this._renderer$.parentNode(this._badgeEl);
      if (badgeParent) this._renderer$.removeChild(badgeParent, this._badgeEl);
      this._badgeEl = null;
      this._countTextNode = null;
      this._separatorEl = null;
      this._maxEl = null;
      this._maxTextNode = null;
    }

    if (this._wrapperEl) {
      const wrapperParent = this._renderer$.parentNode(this._wrapperEl);
      const host = this._el$.nativeElement;
      if (wrapperParent) {
        this._renderer$.insertBefore(wrapperParent, host, this._wrapperEl);
        this._renderer$.removeChild(wrapperParent, this._wrapperEl);
      }
      this._wrapperEl = null;
    }

    this._renderer$.removeStyle(this._el$.nativeElement, 'padding-bottom');
  }

  private attachAriaDescribedBy(): void {
    const host = this._el$.nativeElement;
    const current = (host.getAttribute('aria-describedby') ?? '').trim();
    const tokens = current ? current.split(/\s+/) : [];
    if (!tokens.includes(this.counterId)) {
      tokens.push(this.counterId);
      this._renderer$.setAttribute(host, 'aria-describedby', tokens.join(' '));
    }
  }

  private detachAriaDescribedBy(): void {
    const host = this._el$.nativeElement;
    const current = (host.getAttribute('aria-describedby') ?? '').trim();
    if (!current) return;

    const remaining = current.split(/\s+/).filter((token) => token !== this.counterId);
    if (remaining.length > 0) {
      this._renderer$.setAttribute(host, 'aria-describedby', remaining.join(' '));
    } else {
      this._renderer$.removeAttribute(host, 'aria-describedby');
    }
  }
}
