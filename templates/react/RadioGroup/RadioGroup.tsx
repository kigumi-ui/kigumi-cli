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
import type WaRadioGroup from '@awesome.me/webawesome/dist/components/radio-group/radio-group.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './RadioGroup.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/radio-group/radio-group.js'));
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
 * Radio groups are used to group multiple radios so only one can be selected
 *
 * @example
 * ```tsx
 * // Basic usage
 * <RadioGroup />
 *
 * // With event handlers
 * <RadioGroup
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<RadioGroupRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <RadioGroup ref={ref} />
 * ```
 */
export interface RadioGroupProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onInput' | 'onChange' | 'onInvalid' | 'dir'
> {
  /** Group label */
  label?: string;

  /** Hint text */
  hint?: string;

  /** Form field name */
  name?: string;

  /** Selected value */
  value?: string;

  /**
   * Radio size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Makes selection required */
  required?: boolean;

  /** Layout direction */
  orientation?: 'horizontal' | 'vertical';

  /** Disables the group */
  disabled?: boolean;

  /**
   * Has no effect: wa-radio-group does not declare it
   *
   * @deprecated The invalid state follows required and custom-error; style it with the :state(user-invalid) selector. Removed in the next major.
   */
  invalid?: boolean;

  /**
   * Has no effect: wa-radio-group does not declare it
   *
   * @deprecated Use hint instead. Removed in the next major.
   */
  'help-text'?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the radio group receives user input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the radio group's selected value changes. */
  onChange?: (event: Event) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface RadioGroupRef {
  /** Sets focus on the radio group. */
  focus: (options?: FocusOptions) => void;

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
  element: WaRadioGroup | null;
}

export const RadioGroup = forwardRef<RadioGroupRef, RadioGroupProps>(
  (
    { children, className, onInput, onChange, onInvalid, value, ...props },
    ref
  ) => {
    const radiogroupRef = useRef<WaRadioGroup | null>(null);
    const setRadioGroupRef = useCallback((el: WaRadioGroup | null) => {
      radiogroupRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            radiogroupRef.current &&
            typeof radiogroupRef.current.focus === 'function'
          ) {
            radiogroupRef.current.focus(options);
          }
        },
        setCustomValidity: (message: string) => {
          if (
            radiogroupRef.current &&
            typeof radiogroupRef.current.setCustomValidity === 'function'
          ) {
            radiogroupRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            radiogroupRef.current &&
            typeof radiogroupRef.current.formStateRestoreCallback === 'function'
          ) {
            radiogroupRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            radiogroupRef.current &&
            typeof radiogroupRef.current.resetValidity === 'function'
          ) {
            radiogroupRef.current.resetValidity();
          }
        },
        get element() {
          return radiogroupRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = radiogroupRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onInput, onChange, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = radiogroupRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-radio-group
        ref={setRadioGroupRef}
        class={clsx('RadioGroup', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-radio-group>
    );
  }
);

RadioGroup.displayName = 'RadioGroup';
