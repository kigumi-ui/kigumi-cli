import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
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
 * // With ref methods
 * const ref = useRef<RadioRef>(null);
 * <button onClick={() => ref.current?.resetValidity()}>Call Method</button>
 * <Radio ref={ref} />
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
  /** Do not use this when creating a "Validator". This is intended for end users of components.
We track manually defined custom errors so we don't clear them on accident in our validators. */
  setCustomValidity: (message: string) => void;

  /** Called when the browser is trying to restore element’s state to state in which case reason is "restore", or when
the browser is trying to fulfill autofill on behalf of user in which case reason is "autocomplete". In the case of
"restore", state is a string, File, or FormData object previously set as the second argument to setFormValue. */
  formStateRestoreCallback: (
    state: string | File | FormData | null,
    reason: 'autocomplete' | 'restore'
  ) => void;

  /** Reset validity is a way of removing manual custom errors and native validation. */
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

      el.addEventListener('blur', handleBlur);
      el.addEventListener('focus', handleFocus);

      return () => {
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('focus', handleFocus);
      };
    }, [onBlur, onFocus]);

    return (
      <wa-radio
        ref={setRadioRef}
        class={clsx('Radio', className)}
        {...({ suppressHydrationWarning: true, ...props } as Record<
          string,
          unknown
        >)}
      >
        {children}
      </wa-radio>
    );
  }
);

Radio.displayName = 'Radio';
