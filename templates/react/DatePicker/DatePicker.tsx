import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaDatePicker from '@awesome.me/webawesome/dist/components/date-picker/date-picker.js';
import type { WaFocusDayEvent } from '@awesome.me/webawesome/dist/events/focus-day.js';
import type { WaViewChangeEvent } from '@awesome.me/webawesome/dist/events/view-change.js';
import './DatePicker.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-picker/date-picker.js'));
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
 * An inline calendar for selecting a single date or a date range
 *
 * @example
 * ```tsx
 * // Basic usage
 * <DatePicker />
 *
 * // With event handlers
 * <DatePicker
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<DatePickerRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <DatePicker ref={ref} />
 * ```
 */
export interface DatePickerProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onInput' | 'onChange' | 'onFocusDay' | 'onViewChange' | 'dir'
> {
  /** The selection mode */
  mode?: 'single' | 'range';

  /** The selected date(s) in ISO format */
  value?: string;

  /** The earliest selectable date (YYYY-MM-DD) */
  min?: string;

  /** The latest selectable date (YYYY-MM-DD) */
  max?: string;

  /** Overrides the date considered "today" */
  today?: string;

  /** The currently focused date */
  'focused-date'?: string;

  /** The current calendar view */
  view?: 'months' | 'days' | 'years';

  /** The number of months rendered side-by-side */
  months?: '1' | '2';

  /** Whether prev/next advances by the visible range or one month */
  'page-by'?: 'single' | 'months';

  /** The first day of the week */
  'first-day-of-week'?:
    'auto' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

  /** Show leading/trailing days from adjacent months */
  'with-outside-days'?: boolean;

  /** Show the ISO week-number column */
  'with-week-numbers'?: boolean;

  /** The weekday header format */
  'weekday-format'?: 'narrow' | 'short' | 'long';

  /** Disables the entire picker */
  disabled?: boolean;

  /** Displays the value without allowing changes */
  readonly?: boolean;

  /** Whitespace-separated ISO dates to disable */
  'disabled-dates'?: string;

  /** Space-separated 3-letter weekday names to disable */
  'disabled-days-of-week'?: string;

  /** Disable all dates before today */
  'disable-past'?: boolean;

  /** Disable all dates after today */
  'disable-future'?: boolean;

  /** Minimum range length in days (range mode); 0 disables the check */
  'min-range'?: number;

  /** Maximum range length in days (range mode); 0 disables the check */
  'max-range'?: number;

  /** The visual size */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';

  /** A BCP-47 locale override */
  locale?: string;

  /** Blocks each day it returns true for, on top of min, max and the other disabling props */
  isDateDisabled?: WaDatePicker['isDateDisabled'];

  /** Returns what a day shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date */
  dayContent?: WaDatePicker['dayContent'];

  onInput?: (event: InputEvent) => void;

  onChange?: (event: Event) => void;

  onFocusDay?: (event: WaFocusDayEvent) => void;

  onViewChange?: (event: WaViewChangeEvent) => void;
}

export interface DatePickerRef {
  focus: (options?: FocusOptions) => void;

  goToDate: (date: string | Date) => void;

  goToToday: () => void;

  clear: () => void;
  /** Reference to the underlying HTML element */
  element: WaDatePicker | null;
}

export const DatePicker = forwardRef<DatePickerRef, DatePickerProps>(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onFocusDay,
      onViewChange,
      isDateDisabled,
      dayContent,
      ...props
    },
    ref
  ) => {
    const datepickerRef = useRef<WaDatePicker | null>(null);
    const setDatePickerRef = useCallback((el: WaDatePicker | null) => {
      datepickerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            datepickerRef.current &&
            typeof datepickerRef.current.focus === 'function'
          ) {
            datepickerRef.current.focus(options);
          }
        },
        goToDate: (date: string | Date) => {
          if (
            datepickerRef.current &&
            typeof datepickerRef.current.goToDate === 'function'
          ) {
            datepickerRef.current.goToDate(date);
          }
        },
        goToToday: () => {
          if (
            datepickerRef.current &&
            typeof datepickerRef.current.goToToday === 'function'
          ) {
            datepickerRef.current.goToToday();
          }
        },
        clear: () => {
          if (
            datepickerRef.current &&
            typeof datepickerRef.current.clear === 'function'
          ) {
            datepickerRef.current.clear();
          }
        },
        get element() {
          return datepickerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = datepickerRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleWaFocusDay = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocusDay) onFocusDay(e as WaFocusDayEvent);
      };

      const handleWaViewChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onViewChange) onViewChange(e as WaViewChangeEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('wa-focus-day', handleWaFocusDay);
      el.addEventListener('wa-view-change', handleWaViewChange);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-focus-day', handleWaFocusDay);
        el.removeEventListener('wa-view-change', handleWaViewChange);
      };
    }, [onInput, onChange, onFocusDay, onViewChange]);

    const isDateDisabledSet = useRef(false);
    useEffect(() => {
      const el = datepickerRef.current;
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
      const el = datepickerRef.current;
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
      <wa-date-picker
        ref={setDatePickerRef}
        class={clsx('DatePicker', className)}
        {...({ suppressHydrationWarning: true, ...props } as Record<
          string,
          unknown
        >)}
      >
        {children}
      </wa-date-picker>
    );
  }
);

DatePicker.displayName = 'DatePicker';
