'use client';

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
import type WaInput from '@awesome.me/webawesome/dist/components/input/input.js';
import type { WaClearEvent } from '@awesome.me/webawesome/dist/events/clear.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Input.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/input/input.js'));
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
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default.
 */
function setEnumeratedAttribute(
  el: Pick<Element, 'setAttribute' | 'removeAttribute'>,
  name: string,
  value: boolean | undefined,
  keywords: { true: string; false: string }
): void {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value ? keywords.true : keywords.false);
}

/**
 * Inputs collect data from the user
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Input />
 *
 * // With event handlers
 * <Input
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<InputRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <Input ref={ref} />
 * ```
 */
export interface InputProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onInput'
  | 'onChange'
  | 'onBlur'
  | 'onFocus'
  | 'onClear'
  | 'onInvalid'
  | 'dir'
> {
  /** Input type */
  type?:
    | 'text'
    | 'email'
    | 'password'
    | 'number'
    | 'date'
    | 'tel'
    | 'url'
    | 'search';

  /** Accessible label for the input */
  label?: string;

  /** Descriptive hint text */
  hint?: string;

  /** Placeholder text */
  placeholder?: string;

  /** Input value */
  value?: string;

  /** Visual appearance style */
  appearance?: 'filled' | 'filled-outlined' | 'outlined';

  /**
   * Input size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Gives the input rounded edges */
  pill?: boolean;

  /** Disables the input */
  disabled?: boolean;

  /** Adds a clear button when input has content */
  'with-clear'?: boolean;

  /** Adds a toggle button for password visibility */
  'password-toggle'?: boolean;

  /** Shows the password as plain text when set */
  'password-visible'?: boolean;

  /** Makes the input readonly */
  readonly?: boolean;

  /** Makes the input required */
  required?: boolean;

  /** The name of the input for form submission */
  name?: string;

  /** A regular expression pattern the value must match */
  pattern?: string;

  /** Minimum string length */
  minlength?: number;

  /** Maximum string length */
  maxlength?: number;

  /** Minimum value for numeric and date types */
  min?: string;

  /** Maximum value for numeric and date types */
  max?: string;

  /** Step increment for numeric types */
  step?: string;

  /** Hides the browser's built-in spin buttons */
  'without-spin-buttons'?: boolean;

  /** Hint for autocomplete behavior */
  autocomplete?: string;

  /** Controls automatic capitalization */
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';

  /** Turns autocorrect on or off; the browser decides when unset */
  autocorrect?: boolean;

  /** Automatically focuses the input on page load */
  autofocus?: boolean;

  /** Hint for virtual keyboard type */
  inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';

  /** Hint for Enter key label on virtual keyboards */
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

  /** Native tooltip text, shown on hover */
  title?: string;

  /** Turns spell checking on or off; on when unset */
  spellcheck?: boolean;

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

  /** Emitted when the clear button is activated. */
  onClear?: (event: WaClearEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface InputRef {
  /** Sets focus on the input. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the input. */
  blur: () => void;

  /** Selects all the text in the input. */
  select: () => void;

  /** Sets the start and end positions of the text selection (0-based). */
  setSelectionRange: (
    selectionStart: number,
    selectionEnd: number,
    selectionDirection?: 'forward' | 'backward' | 'none'
  ) => void;

  /** Replaces a range of text with a new string. */
  setRangeText: (
    replacement: string,
    start?: number,
    end?: number,
    selectMode?: 'select' | 'start' | 'end' | 'preserve'
  ) => void;

  /** Displays the browser picker for an input element (only works if the browser supports it for the input type). */
  showPicker: () => void;

  /** Increments the value of a numeric input type by the value of the step attribute. */
  stepUp: () => void;

  /** Decrements the value of a numeric input type by the value of the step attribute. */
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
  element: WaInput | null;
}

export const Input = forwardRef<InputRef, InputProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onBlur,
      onFocus,
      onClear,
      onInvalid,
      autocorrect,
      spellcheck,
      value,
      ...props
    },
    ref
  ) => {
    const inputRef = useRef<WaInput | null>(null);
    const setInputRef = useCallback((el: WaInput | null) => {
      inputRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            inputRef.current &&
            typeof inputRef.current.focus === 'function'
          ) {
            inputRef.current.focus(options);
          }
        },
        blur: () => {
          if (inputRef.current && typeof inputRef.current.blur === 'function') {
            inputRef.current.blur();
          }
        },
        select: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.select === 'function'
          ) {
            inputRef.current.select();
          }
        },
        setSelectionRange: (
          selectionStart: number,
          selectionEnd: number,
          selectionDirection?: 'forward' | 'backward' | 'none'
        ) => {
          if (
            inputRef.current &&
            typeof inputRef.current.setSelectionRange === 'function'
          ) {
            inputRef.current.setSelectionRange(
              selectionStart,
              selectionEnd,
              selectionDirection
            );
          }
        },
        setRangeText: (
          replacement: string,
          start?: number,
          end?: number,
          selectMode?: 'select' | 'start' | 'end' | 'preserve'
        ) => {
          if (
            inputRef.current &&
            typeof inputRef.current.setRangeText === 'function'
          ) {
            inputRef.current.setRangeText(replacement, start, end, selectMode);
          }
        },
        showPicker: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.showPicker === 'function'
          ) {
            inputRef.current.showPicker();
          }
        },
        stepUp: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.stepUp === 'function'
          ) {
            inputRef.current.stepUp();
          }
        },
        stepDown: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.stepDown === 'function'
          ) {
            inputRef.current.stepDown();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            inputRef.current &&
            typeof inputRef.current.setCustomValidity === 'function'
          ) {
            inputRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            inputRef.current &&
            typeof inputRef.current.formStateRestoreCallback === 'function'
          ) {
            inputRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.resetValidity === 'function'
          ) {
            inputRef.current.resetValidity();
          }
        },
        get element() {
          return inputRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = inputRef.current;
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
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('wa-clear', handleWaClear);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('wa-clear', handleWaClear);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onInput, onChange, onBlur, onFocus, onClear, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = inputRef.current as (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    useEffect(() => {
      const el = inputRef.current;
      if (!el) return;
      setEnumeratedAttribute(el, 'autocorrect', autocorrect, {
        true: 'on',
        false: 'off',
      });
      setEnumeratedAttribute(el, 'spellcheck', spellcheck, {
        true: 'true',
        false: 'false',
      });
    }, [autocorrect, spellcheck]);

    return (
      <wa-input
        ref={setInputRef}
        class={clsx('Input', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-input>
    );
  }
);

Input.displayName = 'Input';
