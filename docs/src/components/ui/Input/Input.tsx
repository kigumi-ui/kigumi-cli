import {
  forwardRef,
  useRef,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/input/input.js';
import type WaElement from '@awesome.me/webawesome-pro/dist/components/input/input.js';
import './Input.css';
import type { WaClearEvent } from '@awesome.me/webawesome-pro/dist/events/clear.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome-pro/dist/events/invalid.js';

/**
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default. Web Awesome reads these by value, not
 * presence, and React would write a DOM property or a bare attribute.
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
  min?: number | string;

  /** Maximum value for numeric and date types */
  max?: number | string;

  /** Step increment for numeric types */
  step?: number | string;

  /** Hides the browser's built-in spin buttons for number inputs */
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

  /** Turns spell checking on or off; on when unset */
  spellcheck?: boolean;

  /** Native tooltip text, shown on hover */
  title?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the control receives input (native input event). */
  onInput?: (event: Event) => void;

  /** Emitted when an alteration to the control's value is committed by the user (native change event). */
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
  focus: (options: FocusOptions) => void;

  /** Removes focus from the input. */
  blur: () => void;

  /** Selects all the text in the input. */
  select: () => void;

  /** Sets the start and end positions of the text selection (0-based). */
  setSelectionRange: (
    selectionStart: number,
    selectionEnd: number,
    selectionDirection: 'forward' | 'backward' | 'none'
  ) => void;

  /** Replaces a range of text with a new string. */
  setRangeText: (
    replacement: string,
    start: number,
    end: number,
    selectMode: 'select' | 'start' | 'end' | 'preserve'
  ) => void;

  /** Displays the browser picker for an input element (only works if the browser supports it for the input type). */
  showPicker: () => void;

  /** Increments the value of a numeric input type by the value of the step attribute. */
  stepUp: () => void;

  /** Decrements the value of a numeric input type by the value of the step attribute. */
  stepDown: () => void;
  /** Reference to the underlying element */
  element: WaElement | null;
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
      ...props
    },
    ref
  ) => {
    const inputRef = useRef<WaElement | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options: FocusOptions) => {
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
          selectionDirection: 'forward' | 'backward' | 'none'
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
          start: number,
          end: number,
          selectMode: 'select' | 'start' | 'end' | 'preserve'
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
        get element() {
          return inputRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      const el = inputRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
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

      const handleClear = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e as WaClearEvent);
      };

      const handleInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('wa-clear', handleClear);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('wa-clear', handleClear);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onInput, onChange, onBlur, onFocus, onClear, onInvalid]);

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
        ref={(el: WaElement | null) => {
          inputRef.current = el;
        }}
        class={clsx('Input', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-input>
    );
  }
);

Input.displayName = 'Input';
