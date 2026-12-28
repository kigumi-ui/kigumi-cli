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
import type WaButton from '@awesome.me/webawesome/dist/components/button/button.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Button.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/button/button.js'));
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
 * Buttons represent actions that are available to the user
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Button />
 *
 * // With event handlers
 * <Button
 *   onBlur={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<ButtonRef>(null);
 * <button onClick={() => ref.current?.click()}>Call Method</button>
 * <Button ref={ref} />
 * ```
 */
export interface ButtonProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onBlur' | 'onFocus' | 'onInvalid' | 'dir'
> {
  /** Semantic variant of the button */
  variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

  /** Visual appearance style */
  appearance?: 'accent' | 'filled-outlined' | 'filled' | 'outlined' | 'plain';

  /**
   * Button size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Gives the button rounded edges */
  pill?: boolean;

  /** Disables the button */
  disabled?: boolean;

  /** Shows a loading indicator */
  loading?: boolean;

  /** Adds a dropdown indicator caret */
  'with-caret'?: boolean;

  /** Makes the button work like a link */
  href?: string;

  /** Link target (when href is set) */
  target?: '_blank' | '_self' | '_parent' | '_top';

  /** Download filename (when href is set) */
  download?: string;

  /** Link relationship (when href is set) */
  rel?: string;

  /** The button's type for form submission */
  type?: 'button' | 'submit' | 'reset';

  /** The name of the button for form submission */
  name?: string;

  /** The value of the button for form submission */
  value?: string;

  /** Override the form's action attribute */
  formaction?: string;

  /** Override the form's enctype attribute */
  formenctype?: string;

  /** Override the form's method attribute */
  formmethod?: string;

  /** Bypass form validation when this button submits */
  formnovalidate?: boolean;

  /** Override the form's target attribute */
  formtarget?: string;

  /** Native tooltip text, shown on hover */
  title?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the button loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the button gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface ButtonRef {
  /** Simulates a click on the button. */
  click: () => void;

  /** Sets focus on the button. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the button. */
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
  element: WaButton | null;
}

export const Button = forwardRef<ButtonRef, ButtonProps>(
  ({ children, className, onBlur, onFocus, onInvalid, ...props }, ref) => {
    const buttonRef = useRef<WaButton | null>(null);
    const setButtonRef = useCallback((el: WaButton | null) => {
      buttonRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        click: () => {
          if (
            buttonRef.current &&
            typeof buttonRef.current.click === 'function'
          ) {
            buttonRef.current.click();
          }
        },
        focus: (options?: FocusOptions) => {
          if (
            buttonRef.current &&
            typeof buttonRef.current.focus === 'function'
          ) {
            buttonRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            buttonRef.current &&
            typeof buttonRef.current.blur === 'function'
          ) {
            buttonRef.current.blur();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            buttonRef.current &&
            typeof buttonRef.current.setCustomValidity === 'function'
          ) {
            buttonRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            buttonRef.current &&
            typeof buttonRef.current.formStateRestoreCallback === 'function'
          ) {
            buttonRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            buttonRef.current &&
            typeof buttonRef.current.resetValidity === 'function'
          ) {
            buttonRef.current.resetValidity();
          }
        },
        get element() {
          return buttonRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = buttonRef.current;
      if (!el) return;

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

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onBlur, onFocus, onInvalid]);

    return (
      <wa-button
        ref={setButtonRef}
        class={clsx('Button', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-button>
    );
  }
);

Button.displayName = 'Button';
