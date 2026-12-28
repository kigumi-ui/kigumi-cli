import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  AfterViewInit,
  inject,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/button/button.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/button/button.js'));
}

/**
 * Buttons represent actions that are available to the user
 *
 * @see https://webawesome.com/docs/components/button
 */
@Component({
  selector: 'k-button',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-button
      #element
      [attr.variant]="variant"
      [attr.appearance]="appearance"
      [attr.size]="size"
      [attr.pill]="pill || null"
      [attr.disabled]="disabled || null"
      [attr.loading]="loading || null"
      [attr.with-caret]="withCaret || null"
      [attr.href]="href"
      [attr.target]="target"
      [attr.download]="download"
      [attr.rel]="rel"
      [attr.type]="type"
      [attr.name]="name"
      [attr.value]="value"
      [attr.formaction]="formaction"
      [attr.formenctype]="formenctype"
      [attr.formmethod]="formmethod"
      [attr.formnovalidate]="formnovalidate || null"
      [attr.formtarget]="formtarget"
      [attr.title]="title"
      [attr.custom-error]="customError"
    >
      <ng-content />
    </wa-button>
  `,
  styleUrl: './button.component.css',
})
export class ButtonComponent implements AfterViewInit, OnDestroy {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Semantic variant of the button */
  @Input() variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
  /** Visual appearance style */
  @Input() appearance?:
    'accent' | 'filled-outlined' | 'filled' | 'outlined' | 'plain';
  /**
   * Button size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  @Input() size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
  /** Gives the button rounded edges */
  @Input() pill?: boolean;
  /** Disables the button */
  @Input() disabled?: boolean;
  /** Shows a loading indicator */
  @Input() loading?: boolean;
  /** Adds a dropdown indicator caret */
  @Input() withCaret?: boolean;
  /** Makes the button work like a link */
  @Input() href?: string;
  /** Link target (when href is set) */
  @Input() target?: '_blank' | '_self' | '_parent' | '_top';
  /** Download filename (when href is set) */
  @Input() download?: string;
  /** Link relationship (when href is set) */
  @Input() rel?: string;
  /** The button's type for form submission */
  @Input() type?: 'button' | 'submit' | 'reset';
  /** The name of the button for form submission */
  @Input() name?: string;
  /** The value of the button for form submission */
  @Input() value?: string;
  /** Override the form's action attribute */
  @Input() formaction?: string;
  /** Override the form's enctype attribute */
  @Input() formenctype?: string;
  /** Override the form's method attribute */
  @Input() formmethod?: string;
  /** Bypass form validation when this button submits */
  @Input() formnovalidate?: boolean;
  /** Override the form's target attribute */
  @Input() formtarget?: string;
  /** Native tooltip text, shown on hover */
  @Input() title?: string;
  /** Custom validation message; the control is invalid while it is set */
  @Input() customError?: string;

  @Output() blurEvent = new EventEmitter<FocusEvent>();
  @Output() focusEvent = new EventEmitter<FocusEvent>();
  @Output() invalid = new EventEmitter<WaInvalidEvent>();

  private cleanups: (() => void)[] = [];

  ngAfterViewInit(): void {
    ensureLoaded();
    const el = this.elementRef.nativeElement;

    // Forward host attributes to inner wa-* element
    const host = this.hostRef.nativeElement;
    const hostStyle = host.getAttribute('style');
    if (hostStyle) {
      el.setAttribute('style', hostStyle);
      host.removeAttribute('style');
    }
    // When slotted, override display:contents so ::slotted() margins apply
    if (host.hasAttribute('slot')) {
      host.style.display = 'inline';
    }

    const handleBlurEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.blurEvent.emit(e as FocusEvent);
    };
    el.addEventListener('focusout', handleBlurEvent);
    this.cleanups.push(() =>
      el.removeEventListener('focusout', handleBlurEvent)
    );
    const handleFocusEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.focusEvent.emit(e as FocusEvent);
    };
    el.addEventListener('focusin', handleFocusEvent);
    this.cleanups.push(() =>
      el.removeEventListener('focusin', handleFocusEvent)
    );
    const handleInvalid = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.invalid.emit(e as WaInvalidEvent);
    };
    el.addEventListener('wa-invalid', handleInvalid);
    this.cleanups.push(() =>
      el.removeEventListener('wa-invalid', handleInvalid)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  click(): void {
    (this.elementRef.nativeElement as unknown as { click: () => void }).click();
  }
  focus(options?: FocusOptions): void {
    (
      this.elementRef.nativeElement as unknown as {
        focus: (options?: FocusOptions) => void;
      }
    ).focus(options);
  }
  blur(): void {
    (this.elementRef.nativeElement as unknown as { blur: () => void }).blur();
  }
  setCustomValidity(message: string): void {
    (
      this.elementRef.nativeElement as unknown as {
        setCustomValidity: (message: string) => void;
      }
    ).setCustomValidity(message);
  }
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback(
    state: string | File | FormData | null,
    reason: 'autocomplete' | 'restore'
  ): void {
    (
      this.elementRef.nativeElement as unknown as {
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => void;
      }
    ).formStateRestoreCallback(state, reason);
  }
  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity(): void {
    (
      this.elementRef.nativeElement as unknown as { resetValidity: () => void }
    ).resetValidity();
  }
}
