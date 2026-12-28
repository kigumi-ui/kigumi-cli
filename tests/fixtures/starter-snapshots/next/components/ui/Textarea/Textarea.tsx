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
import type WaTextarea from '@awesome.me/webawesome/dist/components/textarea/textarea.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Textarea.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/textarea/textarea.js'));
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
 * Textareas collect multi-line text data from the user
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Textarea />
 *
 * // With event handlers
 * <Textarea
 *   onBlur={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<TextareaRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <Textarea ref={ref} />
 * ```
 */
export interface TextareaProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onBlur' | 'onChange' | 'onFocus' | 'onInput' | 'onInvalid' | 'dir'
> {
  /** Form field name */
  name?: string;

  /** Current value */
  value?: string;

  /** Visual appearance */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /**
   * Textarea size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Label text */
  label?: string;

  /** Hint text */
  hint?: string;

  /** Placeholder text */
  placeholder?: string;

  /** Visible rows */
  rows?: number;

  /** Resize behavior */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both' | 'auto';

  /** Disables the textarea */
  disabled?: boolean;

  /** Makes it readonly */
  readonly?: boolean;

  /** Makes it required */
  required?: boolean;

  /** Minimum length */
  minlength?: number;

  /** Maximum length */
  maxlength?: number;

  /** Turns spell checking on or off; on when unset */
  spellcheck?: boolean;

  /** Shows a character count when maxlength is set */
  'with-count'?: boolean;

  /** Native tooltip text, shown on hover */
  title?: string;

  /** Hint for browser autofill */
  autocomplete?: string;

  /** Controls automatic capitalization */
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';

  /** Focuses the control on page load */
  autofocus?: boolean;

  /** Hint for Enter key label on virtual keyboards */
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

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

  /** Turns autocorrect on or off; the browser decides when unset */
  autocorrect?: boolean;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when an alteration to the control's value is committed by the user. */
  onChange?: (event: Event) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the control receives input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface TextareaRef {
  /** Sets focus on the textarea. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the textarea. */
  blur: () => void;

  /** Selects all the text in the textarea. */
  select: () => void;

  /** Gets or sets the textarea's scroll position. */
  scrollPosition: (position?: {
    top?: number;
    left?: number;
  }) => { top: number; left: number } | undefined;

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
  element: WaTextarea | null;
}

export const Textarea = forwardRef<TextareaRef, TextareaProps>(
  (
    {
      children,
      className,
      onBlur,
      onChange,
      onFocus,
      onInput,
      onInvalid,
      spellcheck,
      autocorrect,
      value,
      ...props
    },
    ref
  ) => {
    const textareaRef = useRef<WaTextarea | null>(null);
    const setTextareaRef = useCallback((el: WaTextarea | null) => {
      textareaRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.focus === 'function'
          ) {
            textareaRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.blur === 'function'
          ) {
            textareaRef.current.blur();
          }
        },
        select: () => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.select === 'function'
          ) {
            textareaRef.current.select();
          }
        },
        scrollPosition: (position?: { top?: number; left?: number }) => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.scrollPosition === 'function'
          ) {
            return textareaRef.current.scrollPosition(position);
          }
          return undefined;
        },
        setSelectionRange: (
          selectionStart: number,
          selectionEnd: number,
          selectionDirection?: 'forward' | 'backward' | 'none'
        ) => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.setSelectionRange === 'function'
          ) {
            textareaRef.current.setSelectionRange(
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
            textareaRef.current &&
            typeof textareaRef.current.setRangeText === 'function'
          ) {
            textareaRef.current.setRangeText(
              replacement,
              start,
              end,
              selectMode
            );
          }
        },
        setCustomValidity: (message: string) => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.setCustomValidity === 'function'
          ) {
            textareaRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.formStateRestoreCallback === 'function'
          ) {
            textareaRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            textareaRef.current &&
            typeof textareaRef.current.resetValidity === 'function'
          ) {
            textareaRef.current.resetValidity();
          }
        },
        get element() {
          return textareaRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = textareaRef.current;
      if (!el) return;

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('input', handleInput);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onBlur, onChange, onFocus, onInput, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = textareaRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    useEffect(() => {
      const el = textareaRef.current;
      if (!el) return;
      setEnumeratedAttribute(el, 'spellcheck', spellcheck, {
        true: 'true',
        false: 'false',
      });
      setEnumeratedAttribute(el, 'autocorrect', autocorrect, {
        true: 'on',
        false: 'off',
      });
    }, [spellcheck, autocorrect]);

    return (
      <wa-textarea
        ref={setTextareaRef}
        class={clsx('Textarea', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-textarea>
    );
  }
);

Textarea.displayName = 'Textarea';
