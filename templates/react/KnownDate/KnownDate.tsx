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
import type WaKnownDate from '@awesome.me/webawesome/dist/components/known-date/known-date.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './KnownDate.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/known-date/known-date.js'));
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
 * Known dates collect a calendar date the user already knows, such as a birthday
 *
 * @example
 * ```tsx
 * // Basic usage
 * <KnownDate />
 *
 * // With event handlers
 * <KnownDate
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<KnownDateRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <KnownDate ref={ref} />
 * ```
 */
export interface KnownDateProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onInput' | 'onChange' | 'onBlur' | 'onFocus' | 'onInvalid' | 'dir'
> {
  /** The name of the control, submitted with form data */
  name?: string;

  /** The current value as a `YYYY-MM-DD` string */
  value?: string;

  /** Whether the control is disabled */
  disabled?: boolean;

  /** Whether a value is required before form submission */
  required?: boolean;

  /** Whether the control is read-only */
  readonly?: boolean;

  /**
   * Controls the overall dimensions of the control
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** The visual style of the control */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /** Draws the control with rounded edges */
  pill?: boolean;

  /** The control label. Use the `label` slot for rich labels. */
  label?: string;

  /** Help text shown below the control. Use the `hint` slot for rich hints. */
  hint?: string;

  /** The earliest acceptable date */
  min?: string;

  /** The latest acceptable date */
  max?: string;

  /** The locale used to format and parse the date */
  locale?: string;

  /** Hint for browser autofill */
  autocomplete?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted as the user types in any field. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the committed value transitions to a new ISO date. */
  onChange?: (event: Event) => void;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface KnownDateRef {
  /** Focuses the first empty field, or the first field when all are filled. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the known date. */
  blur: () => void;

  /** Sets a custom validation message. While the message is set, the form control is invalid and the message is shown
when validity is reported. Pass an empty string to clear it. */
  setCustomValidity: (message: string) => void;

  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (state: string | File | FormData | null) => void;

  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => void;
  /** Reference to the underlying HTML element */
  element: WaKnownDate | null;
}

export const KnownDate = forwardRef<KnownDateRef, KnownDateProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onBlur,
      onFocus,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const knowndateRef = useRef<WaKnownDate | null>(null);
    const setKnownDateRef = useCallback((el: WaKnownDate | null) => {
      knowndateRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            knowndateRef.current &&
            typeof knowndateRef.current.focus === 'function'
          ) {
            knowndateRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            knowndateRef.current &&
            typeof knowndateRef.current.blur === 'function'
          ) {
            knowndateRef.current.blur();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            knowndateRef.current &&
            typeof knowndateRef.current.setCustomValidity === 'function'
          ) {
            knowndateRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (state: string | File | FormData | null) => {
          if (
            knowndateRef.current &&
            typeof knowndateRef.current.formStateRestoreCallback === 'function'
          ) {
            knowndateRef.current.formStateRestoreCallback(state);
          }
        },
        resetValidity: () => {
          if (
            knowndateRef.current &&
            typeof knowndateRef.current.resetValidity === 'function'
          ) {
            knowndateRef.current.resetValidity();
          }
        },
        get element() {
          return knowndateRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = knowndateRef.current;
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

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onInput, onChange, onBlur, onFocus, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = knowndateRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-known-date
        ref={setKnownDateRef}
        class={clsx('KnownDate', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-known-date>
    );
  }
);

KnownDate.displayName = 'KnownDate';
