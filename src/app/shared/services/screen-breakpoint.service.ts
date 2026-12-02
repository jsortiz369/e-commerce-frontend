import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { computed, DestroyRef, inject, PLATFORM_ID, Service, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { distinctUntilChanged } from 'rxjs';

export const SCREEN_BREAKPOINTS = {
  sm: 640, // 40rem
  md: 768, // 48rem
  lg: 1024, // 64rem
  xl: 1280, // 80rem
  '2xl': 1536, // 96rem
  '3xl': 1920, // 120rem
} as const;

export type ScreenBreakpoint = keyof typeof SCREEN_BREAKPOINTS;
export type ScreenBreakpointKey = 'xs' | ScreenBreakpoint;
export type DeviceCategory = 'mobile' | 'tablet' | 'desktop';

@Service()
export class ScreenBreakpointService {
  private readonly _platformId$ = inject(PLATFORM_ID);
  private readonly _document$ = inject(DOCUMENT);
  private readonly _destroyRef$ = inject(DestroyRef);

  private readonly _width = signal<number>(this.readWindowWidth());
  private readonly _height = signal<number>(this.readWindowHeight());
  private readonly _isTouch = signal<boolean>(this.readIsTouch());

  readonly width = this._width.asReadonly();
  readonly height = this._height.asReadonly();
  readonly isTouch = this._isTouch.asReadonly();

  readonly breakpoint = computed<ScreenBreakpointKey>(() => {
    const w = this._width();
    if (w >= SCREEN_BREAKPOINTS['3xl']) return '3xl';
    if (w >= SCREEN_BREAKPOINTS['2xl']) return '2xl';
    if (w >= SCREEN_BREAKPOINTS.xl) return 'xl';
    if (w >= SCREEN_BREAKPOINTS.lg) return 'lg';
    if (w >= SCREEN_BREAKPOINTS.md) return 'md';
    if (w >= SCREEN_BREAKPOINTS.sm) return 'sm';
    return 'xs';
  });

  readonly device = computed<DeviceCategory>(() => {
    const w = this._width();
    if (w < SCREEN_BREAKPOINTS.sm) return 'mobile';
    if (w < SCREEN_BREAKPOINTS.lg) return 'tablet';
    return 'desktop';
  });

  readonly isMobile = computed<boolean>(() => this._width() < SCREEN_BREAKPOINTS.sm);
  readonly isTablet = computed<boolean>(() => this._width() >= SCREEN_BREAKPOINTS.sm && this._width() < SCREEN_BREAKPOINTS.lg);
  readonly isDesktop = computed<boolean>(() => this._width() >= SCREEN_BREAKPOINTS.lg);
  readonly isCompact = computed<boolean>(() => this._width() < SCREEN_BREAKPOINTS.lg);

  readonly breakpoint$ = toObservable(this.breakpoint).pipe(distinctUntilChanged());
  readonly device$ = toObservable(this.device).pipe(distinctUntilChanged());
  readonly isMobile$ = toObservable(this.isMobile).pipe(distinctUntilChanged());

  constructor() {
    if (!isPlatformBrowser(this._platformId$)) return;

    const win = this._document$.defaultView;
    if (!win) return;

    let rafId: number | undefined;
    const syncViewport = () => {
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      rafId = win.requestAnimationFrame(() => {
        rafId = undefined;
        this._width.set(win.innerWidth);
        this._height.set(win.innerHeight);
      });
    };

    const pointerQuery = win.matchMedia('(pointer: coarse)');
    const onPointerChange = (event: MediaQueryListEvent) => this._isTouch.set(event.matches);

    win.addEventListener('resize', syncViewport, { passive: true });
    win.addEventListener('orientationchange', syncViewport, { passive: true });
    pointerQuery.addEventListener('change', onPointerChange);

    this._destroyRef$.onDestroy(() => {
      if (rafId !== undefined) cancelAnimationFrame(rafId);
      win.removeEventListener('resize', syncViewport);
      win.removeEventListener('orientationchange', syncViewport);
      pointerQuery.removeEventListener('change', onPointerChange);
    });
  }

  isBelow(breakpoint: ScreenBreakpoint): boolean {
    return this._width() < SCREEN_BREAKPOINTS[breakpoint];
  }

  isAtLeast(breakpoint: ScreenBreakpoint): boolean {
    return this._width() >= SCREEN_BREAKPOINTS[breakpoint];
  }

  private readWindowWidth(): number {
    if (!isPlatformBrowser(this._platformId$)) return SCREEN_BREAKPOINTS.lg;
    return this._document$.defaultView?.innerWidth ?? SCREEN_BREAKPOINTS.lg;
  }

  private readWindowHeight(): number {
    if (!isPlatformBrowser(this._platformId$)) return 900;
    return this._document$.defaultView?.innerHeight ?? 900;
  }

  private readIsTouch(): boolean {
    if (!isPlatformBrowser(this._platformId$)) return false;
    return this._document$.defaultView?.matchMedia('(pointer: coarse)').matches ?? false;
  }
}
