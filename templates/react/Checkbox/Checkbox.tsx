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
import type WaCheckbox from '@awesome.me/webawesome/dist/components/checkbox/checkbox.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Checkbox.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/checkbox/checkbox.js'));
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
 * Checkboxes allow the user to toggle an option on or off
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Checkbox />
 *
 * // With event handlers
 * <Checkbox
 *   onChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<CheckboxRef>(null);
 * <button onClick={() => ref.current?.click()}>Call Method</button>
 * <Checkbox ref={ref} />
 * ```
 */
export interface CheckboxProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onChange' | 'onBlur' | 'onFocus' | 'onInput' | 'onInvalid' | 'dir'
> {
  /** Draws checkbox in checked state */
  checked?: boolean;

  /** Disables the checkbox */
  disabled?: boolean;

  /** Descriptive helper text */
  hint?: string;

  /** Mixed/parent selection state */
  indeterminate?: boolean;

  /** Form submission identifier */
  name?: string;

  /** Makes field mandatory */
  required?: boolean;

  /**
   * Adjusts checkbox dimensions
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Form submission value */
  value?: string;

  /** Native tooltip text, shown on hover */
  title?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the checked state changes. */
  onChange?: (event: Event) => void;

  /** Emitted when the checkbox loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the checkbox gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the checkbox receives input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface CheckboxRef {
  /** Simulates a click on the checkbox. */
  click: () => void;

  /** Sets focus on the checkbox. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the checkbox. */
  blur: () => void;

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
  element: WaCheckbox | null;
}

export const Checkbox = forwardRef<CheckboxRef, CheckboxProps>(
  (
    {
      children,
      className,
      onChange,
      onBlur,
      onFocus,
      onInput,
      onInvalid,
      checked,
      ...props
    },
    ref
  ) => {
    const checkboxRef = useRef<WaCheckbox | null>(null);
    const setCheckboxRef = useCallback((el: WaCheckbox | null) => {
      checkboxRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        click: () => {
          if (
            checkboxRef.current &&
            typeof checkboxRef.current.click === 'function'
          ) {
            checkboxRef.current.click();
          }
        },
        focus: (options?: FocusOptions) => {
          if (
            checkboxRef.current &&
            typeof checkboxRef.current.focus === 'function'
          ) {
            checkboxRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            checkboxRef.current &&
            typeof checkboxRef.current.blur === 'function'
          ) {
            checkboxRef.current.blur();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            checkboxRef.current &&
            typeof checkboxRef.current.setCustomValidity === 'function'
          ) {
            checkboxRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            checkboxRef.current &&
            typeof checkboxRef.current.formStateRestoreCallback === 'function'
          ) {
            checkboxRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            checkboxRef.current &&
            typeof checkboxRef.current.resetValidity === 'function'
          ) {
            checkboxRef.current.resetValidity();
          }
        },
        get element() {
          return checkboxRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = checkboxRef.current;
      if (!el) return;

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

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('change', handleChange);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('input', handleInput);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onChange, onBlur, onFocus, onInput, onInvalid]);

    // React 18 writes `checked` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = checkboxRef.current as
        (HTMLElement & { checked: boolean }) | null;
      if (el && 'checked' in el && checked != null && el.checked !== checked)
        el.checked = checked;
    }, [checked]);

    return (
      <wa-checkbox
        ref={setCheckboxRef}
        class={clsx('Checkbox', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, checked })}
      >
        {children}
      </wa-checkbox>
    );
  }
);

Checkbox.displayName = 'Checkbox';
