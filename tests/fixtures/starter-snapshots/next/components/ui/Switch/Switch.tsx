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
import type WaSwitch from '@awesome.me/webawesome/dist/components/switch/switch.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Switch.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/switch/switch.js'));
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
 * Switches allow the user to toggle an option on or off
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Switch />
 *
 * // With event handlers
 * <Switch
 *   onChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<SwitchRef>(null);
 * <button onClick={() => ref.current?.click()}>Call Method</button>
 * <Switch ref={ref} />
 * ```
 */
export interface SwitchProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onChange' | 'onInput' | 'onBlur' | 'onFocus' | 'onInvalid' | 'dir'
> {
  /** Form field name */
  name?: string;

  /** Form value when checked */
  value?: string;

  /**
   * Switch size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Disables the switch */
  disabled?: boolean;

  /** Whether the switch is on */
  checked?: boolean;

  /** Makes the switch required */
  required?: boolean;

  /** Hint text */
  hint?: string;

  /** Native tooltip text, shown on hover */
  title?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the control's checked state changes. */
  onChange?: (event: Event) => void;

  /** Emitted when the control receives input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface SwitchRef {
  /** Simulates a click on the switch. */
  click: () => void;

  /** Sets focus on the switch. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the switch. */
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
  element: WaSwitch | null;
}

export const Switch = forwardRef<SwitchRef, SwitchProps>(
  (
    {
      children,
      className,
      onChange,
      onInput,
      onBlur,
      onFocus,
      onInvalid,
      checked,
      ...props
    },
    ref
  ) => {
    const switchRef = useRef<WaSwitch | null>(null);
    const setSwitchRef = useCallback((el: WaSwitch | null) => {
      switchRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        click: () => {
          if (
            switchRef.current &&
            typeof switchRef.current.click === 'function'
          ) {
            switchRef.current.click();
          }
        },
        focus: (options?: FocusOptions) => {
          if (
            switchRef.current &&
            typeof switchRef.current.focus === 'function'
          ) {
            switchRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            switchRef.current &&
            typeof switchRef.current.blur === 'function'
          ) {
            switchRef.current.blur();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            switchRef.current &&
            typeof switchRef.current.setCustomValidity === 'function'
          ) {
            switchRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            switchRef.current &&
            typeof switchRef.current.formStateRestoreCallback === 'function'
          ) {
            switchRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            switchRef.current &&
            typeof switchRef.current.resetValidity === 'function'
          ) {
            switchRef.current.resetValidity();
          }
        },
        get element() {
          return switchRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = switchRef.current;
      if (!el) return;

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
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

      el.addEventListener('change', handleChange);
      el.addEventListener('input', handleInput);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onChange, onInput, onBlur, onFocus, onInvalid]);

    // React 18 writes `checked` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = switchRef.current as
        (HTMLElement & { checked: boolean }) | null;
      if (el && 'checked' in el && checked != null && el.checked !== checked)
        el.checked = checked;
    }, [checked]);

    return (
      <wa-switch
        ref={setSwitchRef}
        class={clsx('Switch', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, checked })}
      >
        {children}
      </wa-switch>
    );
  }
);

Switch.displayName = 'Switch';
