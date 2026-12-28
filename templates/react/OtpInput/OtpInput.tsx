import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  version,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaOtpInput from '@awesome.me/webawesome/dist/components/otp-input/otp-input.js';
import type { WaClearEvent } from '@awesome.me/webawesome/dist/events/clear.js';
import type { WaCompleteEvent } from '@awesome.me/webawesome/dist/events/complete.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './OtpInput.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/otp-input/otp-input.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props: Record<string, unknown>): Record<string, unknown> {
  if (Number.parseInt(version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || KEEPS_FALSE.test(name)
    )
  );
}

/**
 * OTP inputs collect one-time passcodes, PINs, and other fixed-length codes, one character per segment
 *
 * @example
 * ```tsx
 * // Basic usage
 * <OtpInput />
 *
 * // With event handlers
 * <OtpInput
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<OtpInputRef>(null);
 * <button onClick={() => ref.current?.clear()}>Call Method</button>
 * <OtpInput ref={ref} />
 * ```
 */
export interface OtpInputProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onInput'
  | 'onChange'
  | 'onFocus'
  | 'onBlur'
  | 'onComplete'
  | 'onClear'
  | 'onInvalid'
  | 'dir'
> {
  /** A label shown above the segments */
  label?: string;

  /** Hint text shown below the segments */
  hint?: string;

  /** The current value of the OTP field */
  value?: string;

  /** Number of character segments to display. Overridden by format when set */
  length?: number;

  /** Segment format using # as a placeholder; other characters are literal separators */
  format?: string;

  /** Allowed character class */
  type?: 'numeric' | 'alpha' | 'alphanumeric';

  /** Case transformation applied to entered characters */
  case?: 'preserve' | 'upper' | 'lower';

  /** Visual appearance of the segments */
  appearance?: 'outlined' | 'filled' | 'filled-outlined' | 'contained';

  /**
   * The size of each segment
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Displays entered characters as a mask instead of their real value */
  mask?: boolean;

  /** Shows a mask character in empty segments as a length hint */
  'with-mask'?: boolean;

  /** The autocomplete attribute forwarded to the underlying input */
  autocomplete?: string;

  /** Submits the form automatically once all segments are filled */
  autosubmit?: boolean;

  /** Makes the field required */
  required?: boolean;

  /** Makes the field readonly */
  readonly?: boolean;

  /** Disables the form control */
  disabled?: boolean;

  /** The name of the input, submitted with form data */
  name?: string;

  /** Focuses the control on page load */
  autofocus?: boolean;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when a character is entered or removed. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the value changes and the field loses focus. */
  onChange?: (event: Event) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted once when all segments are filled. Cancelable — call `preventDefault()` to stop `autosubmit` from submitting the form for this completion. */
  onComplete?: (event: WaCompleteEvent) => void;

  /** Emitted when the control's value is cleared. */
  onClear?: (event: WaClearEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface OtpInputRef {
  /** Clears the current value and returns focus to the field. */
  clear: () => void;

  /** Focuses the field. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the field. */
  blur: () => void;

  /** Selects all entered characters in the hidden input. */
  select: () => void;

  /** Sets a custom validation message. While the message is set, the form control is invalid and the message is shown
when validity is reported. Pass an empty string to clear it. */
  setCustomValidity: (message: string) => void;

  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (
    state: string | File | FormData | null,
    reason: 'autocomplete' | 'restore'
  ) => void;

  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => void;
  /** Reference to the underlying HTML element */
  element: WaOtpInput | null;
}

export const OtpInput = forwardRef<OtpInputRef, OtpInputProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onFocus,
      onBlur,
      onComplete,
      onClear,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const otpinputRef = useRef<WaOtpInput | null>(null);
    const setOtpInputRef = useCallback((el: WaOtpInput | null) => {
      otpinputRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        clear: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.clear === 'function'
          ) {
            otpinputRef.current.clear();
          }
        },
        focus: (options?: FocusOptions) => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.focus === 'function'
          ) {
            otpinputRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.blur === 'function'
          ) {
            otpinputRef.current.blur();
          }
        },
        select: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.select === 'function'
          ) {
            otpinputRef.current.select();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.setCustomValidity === 'function'
          ) {
            otpinputRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.formStateRestoreCallback === 'function'
          ) {
            otpinputRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.resetValidity === 'function'
          ) {
            otpinputRef.current.resetValidity();
          }
        },
        get element() {
          return otpinputRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = otpinputRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleWaComplete = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onComplete) onComplete(e as WaCompleteEvent);
      };

      const handleWaClear = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e as WaClearEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-complete', handleWaComplete);
      el.addEventListener('wa-clear', handleWaClear);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-complete', handleWaComplete);
        el.removeEventListener('wa-clear', handleWaClear);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onInput, onChange, onFocus, onBlur, onComplete, onClear, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = otpinputRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-otp-input
        ref={setOtpInputRef}
        class={clsx('OtpInput', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-otp-input>
    );
  }
);

OtpInput.displayName = 'OtpInput';
