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
import type WaElement from '@awesome.me/webawesome/dist/components/number-input/number-input.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-input/number-input.js'));
}

/**
 * Number inputs allow users to enter numeric values with optional step controls
 *
 * @see https://webawesome.com/docs/components/number-input
 */
@Component({
  selector: 'k-number-input',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-number-input
      #element
      [attr.label]="label"
      [attr.hint]="hint"
      [attr.value]="value"
      [attr.min]="min"
      [attr.max]="max"
      [attr.step]="step"
      [attr.disabled]="disabled || null"
      [attr.required]="required || null"
      [attr.placeholder]="placeholder"
      [attr.size]="size"
      [attr.appearance]="appearance"
      [attr.pill]="pill || null"
      [attr.without-steppers]="withoutSteppers || null"
      [attr.title]="title"
      [attr.name]="name"
      [attr.readonly]="readonly || null"
      [attr.autocomplete]="autocomplete"
      [attr.autofocus]="autofocus || null"
      [attr.enterkeyhint]="enterkeyhint"
      [attr.inputmode]="inputmode"
      [attr.custom-error]="customError"
    >
      <ng-content />
    </wa-number-input>
  `,
  styleUrl: './number-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberInputComponent),
      multi: true,
    },
  ],
})
export class NumberInputComponent
  implements AfterViewInit, OnDestroy, ControlValueAccessor
{
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Accessible label */
  @Input() label?: string;
  /** Descriptive hint text */
  @Input() hint?: string;
  /** Current value */
  @Input() value?: number;
  /** Minimum value */
  @Input() min?: number;
  /** Maximum value */
  @Input() max?: number;
  /** Step increment */
  @Input() step?: number;
  /** Disables the input */
  @Input() disabled?: boolean;
  /** Makes field mandatory */
  @Input() required?: boolean;
  /** Placeholder text */
  @Input() placeholder?: string;
  /**
   * Input size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  @Input() size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
  /** Visual appearance */
  @Input() appearance?: 'filled' | 'outlined' | 'filled-outlined';
  /** Gives the input rounded edges */
  @Input() pill?: boolean;
  /** Hides the stepper buttons */
  @Input() withoutSteppers?: boolean;
  /** Native tooltip text, shown on hover */
  @Input() title?: string;
  /** The name of the control, submitted with form data */
  @Input() name?: string;
  /** Makes the input readonly */
  @Input() readonly?: boolean;
  /** Hint for browser autofill */
  @Input() autocomplete?: string;
  /** Focuses the control on page load */
  @Input() autofocus?: boolean;
  /** Hint for Enter key label on virtual keyboards */
  @Input() enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  /** Hint for virtual keyboard type */
  @Input() inputmode?: 'numeric' | 'decimal';
  /** Custom validation message; the control is invalid while it is set */
  @Input() customError?: string;

  @Output() inputEvent = new EventEmitter<InputEvent>();
  @Output() change = new EventEmitter<Event>();
  @Output() blurEvent = new EventEmitter<FocusEvent>();
  @Output() focusEvent = new EventEmitter<FocusEvent>();
  @Output() beforeinput = new EventEmitter<InputEvent>();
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

    const handleInputEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.inputEvent.emit(e as InputEvent);
    };
    el.addEventListener('input', handleInputEvent);
    this.cleanups.push(() => el.removeEventListener('input', handleInputEvent));
    const handleChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.change.emit(e);
    };
    el.addEventListener('change', handleChange);
    this.cleanups.push(() => el.removeEventListener('change', handleChange));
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
    const handleBeforeinput = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.beforeinput.emit(e as InputEvent);
    };
    el.addEventListener('beforeinput', handleBeforeinput);
    this.cleanups.push(() =>
      el.removeEventListener('beforeinput', handleBeforeinput)
    );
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
    el.addEventListener('input', handleValueChange);
    this.cleanups.push(() =>
      el.removeEventListener('input', handleValueChange)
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
  select(): void {
    (
      this.elementRef.nativeElement as unknown as { select: () => void }
    ).select();
  }
  stepUp(): void {
    (
      this.elementRef.nativeElement as unknown as { stepUp: () => void }
    ).stepUp();
  }
  stepDown(): void {
    (
      this.elementRef.nativeElement as unknown as { stepDown: () => void }
    ).stepDown();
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
