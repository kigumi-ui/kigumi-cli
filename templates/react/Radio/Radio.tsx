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
import type WaRadio from '@awesome.me/webawesome/dist/components/radio/radio.js';
import './Radio.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/radio/radio.js'));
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
 * Radios allow the user to select a single option from a group
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Radio />
 *
 * // With event handlers
 * <Radio
 *   onBlur={(e) => console.log(e)} />
 *
 * ```
 */
export interface RadioProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onBlur' | 'onFocus' | 'dir'
> {
  /** The radio value */
  value?: string;

  /** Disables the radio */
  disabled?: boolean;

  /**
   * Radio size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Radio appearance style */
  appearance?: 'default' | 'button';

  /** The name of the control, submitted with form data */
  name?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;
}

export interface RadioRef {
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
  element: WaRadio | null;
}

export const Radio = forwardRef<RadioRef, RadioProps>(
  ({ children, className, onBlur, onFocus, ...props }, ref) => {
    const radioRef = useRef<WaRadio | null>(null);
    const setRadioRef = useCallback((el: WaRadio | null) => {
      radioRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        setCustomValidity: (message: string) => {
          if (
            radioRef.current &&
            typeof radioRef.current.setCustomValidity === 'function'
          ) {
            radioRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            radioRef.current &&
            typeof radioRef.current.formStateRestoreCallback === 'function'
          ) {
            radioRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            radioRef.current &&
            typeof radioRef.current.resetValidity === 'function'
          ) {
            radioRef.current.resetValidity();
          }
        },
        get element() {
          return radioRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = radioRef.current;
      if (!el) return;

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
      };
    }, [onBlur, onFocus]);

    return (
      <wa-radio
        ref={setRadioRef}
        class={clsx('Radio', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-radio>
    );
  }
);

Radio.displayName = 'Radio';
