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
  forwardRef,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type WaElement from '@awesome.me/webawesome/dist/components/rating/rating.js';
import type { WaHoverEvent } from '@awesome.me/webawesome/dist/events/hover.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/rating/rating.js'));
}

/**
 * Ratings give users a way to quickly view and provide feedback
 *
 * @see https://webawesome.com/docs/components/rating
 */
@Component({
  selector: 'k-rating',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-rating
      #element
      [attr.label]="label"
      [attr.value]="value"
      [attr.default-value]="defaultValue"
      [attr.max]="max"
      [attr.precision]="precision"
      [attr.readonly]="readonly || null"
      [attr.disabled]="disabled || null"
      [attr.name]="name"
      [attr.required]="required || null"
      [attr.size]="size"
      [attr.custom-error]="customError"
    >
      <ng-content />
    </wa-rating>
  `,
  styleUrl: './rating.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingComponent),
      multi: true,
    },
  ],
})
export class RatingComponent
  implements AfterViewInit, OnDestroy, ControlValueAccessor
{
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Accessible label */
  @Input() label?: string;
  /** Current rating value */
  @Input() value?: number;
  /** Value the rating returns to when its form is reset */
  @Input() defaultValue?: number;
  /** Maximum rating value */
  @Input() max?: number;
  /** Rating precision (e.g., 0.5) */
  @Input() precision?: number;
  /** Makes the rating readonly */
  @Input() readonly?: boolean;
  /** Disables the rating */
  @Input() disabled?: boolean;
  /** Form field name for submission */
  @Input() name?: string;
  /** Makes the rating required for form submission */
  @Input() required?: boolean;
  /**
   * Rating size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  @Input() size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
  /** Custom validation message; the control is invalid while it is set */
  @Input() customError?: string;

  @Output() change = new EventEmitter<Event>();
  @Output() hover = new EventEmitter<WaHoverEvent>();
  @Output() invalid = new EventEmitter<WaInvalidEvent>();

  private onChangeCallback: (value: unknown) => void = () => {};
  private onTouchedCallback: () => void = () => {};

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

    const handleChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.change.emit(e);
    };
    el.addEventListener('change', handleChange);
    this.cleanups.push(() => el.removeEventListener('change', handleChange));
    const handleHover = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.hover.emit(e as WaHoverEvent);
    };
    el.addEventListener('wa-hover', handleHover);
    this.cleanups.push(() => el.removeEventListener('wa-hover', handleHover));
    const handleInvalid = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.invalid.emit(e as WaInvalidEvent);
    };
    el.addEventListener('wa-invalid', handleInvalid);
    this.cleanups.push(() =>
      el.removeEventListener('wa-invalid', handleInvalid)
    );

    const handleValueChange = () =>
      this.onChangeCallback((el as unknown as { value: unknown }).value);
    el.addEventListener('change', handleValueChange);
    this.cleanups.push(() =>
      el.removeEventListener('change', handleValueChange)
    );
    const handleBlurTouch = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null))
        this.onTouchedCallback();
    };
    el.addEventListener('focusout', handleBlurTouch);
    this.cleanups.push(() =>
      el.removeEventListener('focusout', handleBlurTouch)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  writeValue(value: unknown): void {
    if (this.elementRef?.nativeElement) {
      (this.elementRef.nativeElement as unknown as { value: unknown }).value =
        value ?? '';
    }
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChangeCallback = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedCallback = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (this.elementRef?.nativeElement) {
      (
        this.elementRef.nativeElement as unknown as { disabled: boolean }
      ).disabled = isDisabled;
    }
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
