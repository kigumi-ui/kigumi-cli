import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaDatePicker from '@awesome.me/webawesome-pro/dist/components/date-picker/date-picker.js';
import '@awesome.me/webawesome-pro/dist/components/date-picker/date-picker.js';
import './DatePicker.css';
import type { WaFocusDayEvent } from '@awesome.me/webawesome-pro/dist/events/focus-day.js';
import type { WaViewChangeEvent } from '@awesome.me/webawesome-pro/dist/events/view-change.js';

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
 * <DatePicker value="2026-07-02" />
 * <DatePicker mode="range" onChange={(e) => console.log(e.target.value)} />
 * ```
 */
export interface DatePickerProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onInput' | 'onChange' | 'dir'
> {
  /** The selection mode */
  mode?: 'single' | 'range';

  /** The selected date(s) in ISO format */
  value?: string;

  /** The earliest selectable date (YYYY-MM-DD) */
  min?: string;

  /** The latest selectable date (YYYY-MM-DD) */
  max?: string;

  /** Date to treat as today (YYYY-MM-DD) */
  today?: string;

  /** The currently focused date */
  'focused-date'?: string;

  /** The current calendar view */
  view?: 'months' | 'days' | 'years';

  /** How many months to show at once */
  months?: '1' | '2';

  /** Whether prev/next advances by the visible range or one month */
  'page-by'?: 'single' | 'months';

  /** Weekday the rows start with */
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

  /** Fires while the user picks, in range mode already on the first day. */
  onInput?: (event: InputEvent) => void;

  /** Fires when a date or a whole range is chosen. */
  onChange?: (event: Event) => void;

  /** Fires when another day gets the focus or the pointer. */
  onFocusDay?: (event: WaFocusDayEvent) => void;

  /** Fires on a change to the day, month or year grid. */
  onViewChange?: (event: WaViewChangeEvent) => void;
}

export interface DatePickerRef {
  /** Moves focus to the active day. */
  focus: (options?: FocusOptions) => void;

  /** Shows the month of a date and makes that day the active one. */
  goToDate: (date: string | Date) => void;

  /** Equivalent to `goToDate(today)`. */
  goToToday: () => void;

  /** Removes the selection and fires onInput and onChange. */
  clear: () => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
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
    const datepickerRef = useRef<
      HTMLElement & {
        focus?: (options?: FocusOptions) => void;
        goToDate?: (date: string | Date) => void;
        goToToday?: () => void;
        clear?: () => void;
      }
    >(null);

    const setDatepickerRef = useCallback((el: typeof datepickerRef.current) => {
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

      const handleFocusDay = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocusDay) onFocusDay(e as WaFocusDayEvent);
      };

      const handleViewChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onViewChange) onViewChange(e as WaViewChangeEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('wa-focus-day', handleFocusDay);
      el.addEventListener('wa-view-change', handleViewChange);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-focus-day', handleFocusDay);
        el.removeEventListener('wa-view-change', handleViewChange);
      };
    }, [onInput, onChange, onFocusDay, onViewChange]);

    const isDateDisabledSet = useRef(false);
    useEffect(() => {
      const el = datepickerRef.current as WaDatePicker | null;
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
      const el = datepickerRef.current as WaDatePicker | null;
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
        ref={setDatepickerRef}
        class={clsx('DatePicker', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-date-picker>
    );
  }
);

DatePicker.displayName = 'DatePicker';
