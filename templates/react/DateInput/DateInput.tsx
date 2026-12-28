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
import type WaDateInput from '@awesome.me/webawesome/dist/components/date-input/date-input.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaClearEvent } from '@awesome.me/webawesome/dist/events/clear.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './DateInput.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-input/date-input.js'));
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
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty<E extends HTMLElement>(el: E, name: keyof E): void {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = (document.createElement(el.localName) as E)[name];
  }
}

/**
 * A segmented date field with an optional popup calendar, for use in forms
 *
 * @example
 * ```tsx
 * // Basic usage
 * <DateInput />
 *
 * // With event handlers
 * <DateInput
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<DateInputRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <DateInput ref={ref} />
 * ```
 */
export interface DateInputProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onInput'
  | 'onChange'
  | 'onFocus'
  | 'onBlur'
  | 'onClear'
  | 'onShow'
  | 'onAfterShow'
  | 'onHide'
  | 'onAfterHide'
  | 'onInvalid'
  | 'dir'
> {
  /** The name of the form control, submitted with form data */
  name?: string;

  /** The current value; ISO date or range */
  value?: string;

  /** Pick a single day or a range */
  mode?: 'single' | 'range';

  /** The input label (use the label slot for HTML) */
  label?: string;

  /** The hint text (use the hint slot for HTML) */
  hint?: string;

  /** Size of the control */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';

  /** The visual appearance */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /** Fully rounds the ends of the field */
  pill?: boolean;

  /** The form cannot be submitted without a date */
  required?: boolean;

  /** Shows the date but lets nobody change it */
  readonly?: boolean;

  /** Disables the input */
  disabled?: boolean;

  /** Autofill hint for the browser, such as "bday" */
  autocomplete?: string;

  /** Adds a button that empties the field once it has a date */
  'with-clear'?: boolean;

  /** First day that can be picked */
  min?: string;

  /** Last day that can be picked */
  max?: string;

  /** Date to treat as today (YYYY-MM-DD) */
  today?: string;

  /** Weekday the calendar rows start with */
  'first-day-of-week'?:
    'auto' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

  /** Days to block, as YYYY-MM-DD separated by spaces */
  'disabled-dates'?: string;

  /** Weekdays to block, such as "sat sun" */
  'disabled-days-of-week'?: string;

  /** Blocks every day before today */
  'disable-past'?: boolean;

  /** Blocks every day after today */
  'disable-future'?: boolean;

  /** Fewest days a range may span; 0 allows any */
  'min-range'?: number;

  /** Most days a range may span; 0 allows any */
  'max-range'?: number;

  /** How many months the calendar shows at once */
  months?: '1' | '2';

  /** How far the arrows move: all visible months or a single one */
  'page-by'?: 'months' | 'single';

  /** Fills the calendar grid with days of the months before and after */
  'with-outside-days'?: boolean;

  /** Adds the ISO week number to each calendar row */
  'with-week-numbers'?: boolean;

  /** Length of the weekday names in the calendar */
  'weekday-format'?: 'narrow' | 'short' | 'long';

  /** Opens or closes the calendar */
  open?: boolean;

  /** Side of the field the calendar opens on */
  placement?:
    'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end';

  /** Gap between field and calendar, in pixels */
  distance?: number;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Blocks each day of the popup calendar it returns true for, on top of min, max and the other disabling props. A typed date is not checked, so validate it as well */
  isDateDisabled?: WaDateInput['isDateDisabled'];

  /** Returns what a day in the popup calendar shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date */
  dayContent?: WaDateInput['dayContent'];

  onInput?: (event: InputEvent) => void;

  onChange?: (event: Event) => void;

  onFocus?: (event: FocusEvent) => void;

  onBlur?: (event: FocusEvent) => void;

  onClear?: (event: WaClearEvent) => void;

  onShow?: (event: WaShowEvent) => void;

  onAfterShow?: (event: WaAfterShowEvent) => void;

  onHide?: (event: WaHideEvent) => void;

  onAfterHide?: (event: WaAfterHideEvent) => void;

  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface DateInputRef {
  focus: (options?: FocusOptions) => void;

  blur: () => void;

  show: () => void;

  hide: () => void;

  clear: () => void;

  setCustomValidity: (message: string) => void;

  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (state: string | File | FormData | null) => void;

  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => void;
  /** Reference to the underlying HTML element */
  element: WaDateInput | null;
}

export const DateInput = forwardRef<DateInputRef, DateInputProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onFocus,
      onBlur,
      onClear,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onInvalid,
      isDateDisabled,
      dayContent,
      value,
      ...props
    },
    ref
  ) => {
    const dateinputRef = useRef<WaDateInput | null>(null);
    const setDateInputRef = useCallback((el: WaDateInput | null) => {
      dateinputRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.focus === 'function'
          ) {
            dateinputRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.blur === 'function'
          ) {
            dateinputRef.current.blur();
          }
        },
        show: () => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.show === 'function'
          ) {
            dateinputRef.current.show();
          }
        },
        hide: () => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.hide === 'function'
          ) {
            dateinputRef.current.hide();
          }
        },
        clear: () => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.clear === 'function'
          ) {
            dateinputRef.current.clear();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.setCustomValidity === 'function'
          ) {
            dateinputRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (state: string | File | FormData | null) => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.formStateRestoreCallback === 'function'
          ) {
            dateinputRef.current.formStateRestoreCallback(state);
          }
        },
        resetValidity: () => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.resetValidity === 'function'
          ) {
            dateinputRef.current.resetValidity();
          }
        },
        get element() {
          return dateinputRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = dateinputRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleWaClear = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e as WaClearEvent);
      };

      const handleWaShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onShow) onShow(e as WaShowEvent);
      };

      const handleWaAfterShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterShow) onAfterShow(e as WaAfterShowEvent);
      };

      const handleWaHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onHide) onHide(e as WaHideEvent);
      };

      const handleWaAfterHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterHide) onAfterHide(e as WaAfterHideEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-clear', handleWaClear);
      el.addEventListener('wa-show', handleWaShow);
      el.addEventListener('wa-after-show', handleWaAfterShow);
      el.addEventListener('wa-hide', handleWaHide);
      el.addEventListener('wa-after-hide', handleWaAfterHide);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-clear', handleWaClear);
        el.removeEventListener('wa-show', handleWaShow);
        el.removeEventListener('wa-after-show', handleWaAfterShow);
        el.removeEventListener('wa-hide', handleWaHide);
        el.removeEventListener('wa-after-hide', handleWaAfterHide);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [
      onInput,
      onChange,
      onFocus,
      onBlur,
      onClear,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onInvalid,
    ]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = dateinputRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    const isDateDisabledSet = useRef(false);
    useEffect(() => {
      const el = dateinputRef.current;
      if (!el) return;
      if (isDateDisabled !== undefined) {
        el.isDateDisabled = isDateDisabled;
        isDateDisabledSet.current = true;
      } else if (isDateDisabledSet.current) {
        restoreProperty(el, 'isDateDisabled');
        isDateDisabledSet.current = false;
      }
    }, [isDateDisabled]);

    const dayContentSet = useRef(false);
    useEffect(() => {
      const el = dateinputRef.current;
      if (!el) return;
      if (dayContent !== undefined) {
        el.dayContent = dayContent;
        dayContentSet.current = true;
      } else if (dayContentSet.current) {
        restoreProperty(el, 'dayContent');
        dayContentSet.current = false;
      }
    }, [dayContent]);

    return (
      <wa-date-input
        ref={setDateInputRef}
        class={clsx('DateInput', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-date-input>
    );
  }
);

DateInput.displayName = 'DateInput';
