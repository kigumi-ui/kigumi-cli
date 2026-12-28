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
import type WaNumberInput from '@awesome.me/webawesome/dist/components/number-input/number-input.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './NumberInput.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-input/number-input.js'));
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
 * Number inputs allow users to enter numeric values with optional step controls
 *
 * @example
 * ```tsx
 * // Basic usage
 * <NumberInput />
 *
 * // With event handlers
 * <NumberInput
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<NumberInputRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <NumberInput ref={ref} />
 * ```
 */
export interface NumberInputProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onInput'
  | 'onChange'
  | 'onBlur'
  | 'onFocus'
  | 'onBeforeinput'
  | 'onInvalid'
  | 'dir'
> {
  /** Accessible label */
  label?: string;

  /** Descriptive hint text */
  hint?: string;

  /** Current value */
  value?: number;

  /** Minimum value */
  min?: number;

  /** Maximum value */
  max?: number;

  /** Step increment */
  step?: number;

  /** Disables the input */
  disabled?: boolean;

  /** Makes field mandatory */
  required?: boolean;

  /** Placeholder text */
  placeholder?: string;

  /**
   * Input size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Visual appearance */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /** Gives the input rounded edges */
  pill?: boolean;

  /** Hides the stepper buttons */
  'without-steppers'?: boolean;

  /** Native tooltip text, shown on hover */
  title?: string;

  /** The name of the control, submitted with form data */
  name?: string;

  /** Makes the input readonly */
  readonly?: boolean;

  /** Hint for browser autofill */
  autocomplete?: string;

  /** Focuses the control on page load */
  autofocus?: boolean;

  /** Hint for Enter key label on virtual keyboards */
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

  /** Hint for virtual keyboard type */
  inputmode?: 'numeric' | 'decimal';

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the control receives input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when an alteration to the control's value is committed by the user. */
  onChange?: (event: Event) => void;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted before the value changes. Can be cancelled with `event.preventDefault()` to prevent the value from changing. */
  onBeforeinput?: (event: InputEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface NumberInputRef {
  /** Sets focus on the input. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the input. */
  blur: () => void;

  /** Selects all the text in the input. */
  select: () => void;

  /** Increments the value by the step amount. */
  stepUp: () => void;

  /** Decrements the value by the step amount. */
  stepDown: () => void;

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
  element: WaNumberInput | null;
}

export const NumberInput = forwardRef<NumberInputRef, NumberInputProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onBlur,
      onFocus,
      onBeforeinput,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const numberinputRef = useRef<WaNumberInput | null>(null);
    const setNumberInputRef = useCallback((el: WaNumberInput | null) => {
      numberinputRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.focus === 'function'
          ) {
            numberinputRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.blur === 'function'
          ) {
            numberinputRef.current.blur();
          }
        },
        select: () => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.select === 'function'
          ) {
            numberinputRef.current.select();
          }
        },
        stepUp: () => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.stepUp === 'function'
          ) {
            numberinputRef.current.stepUp();
          }
        },
        stepDown: () => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.stepDown === 'function'
          ) {
            numberinputRef.current.stepDown();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.setCustomValidity === 'function'
          ) {
            numberinputRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.formStateRestoreCallback ===
              'function'
          ) {
            numberinputRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            numberinputRef.current &&
            typeof numberinputRef.current.resetValidity === 'function'
          ) {
            numberinputRef.current.resetValidity();
          }
        },
        get element() {
          return numberinputRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = numberinputRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleBeforeinput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBeforeinput) onBeforeinput(e as InputEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('beforeinput', handleBeforeinput);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('beforeinput', handleBeforeinput);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onInput, onChange, onBlur, onFocus, onBeforeinput, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = numberinputRef.current as
        (HTMLElement & { value: number }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-number-input
        ref={setNumberInputRef}
        class={clsx('NumberInput', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-number-input>
    );
  }
);

NumberInput.displayName = 'NumberInput';
