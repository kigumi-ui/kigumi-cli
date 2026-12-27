import React from 'react';
import clsx from 'clsx';
import './DatePicker.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-picker/date-picker.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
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
function restoreProperty(el, name) {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = document.createElement(el.localName)[name];
  }
}

/**
 * A calendar on the page to pick a day or a range from
 *
 * @example
 * ```jsx
 * // Basic usage
 * <DatePicker value="2026-07-02" />
 *
 * // Range selection
 * <DatePicker mode="range" onChange={(e) => console.log(e.target.value)} />
 *
 * // Using ref methods
 * const pickerRef = React.useRef(null);
 * <button onClick={() => pickerRef.current?.goToToday()}>Today</button>
 * <DatePicker ref={pickerRef} />
 * ```
 *
 * @typedef {Object} DatePickerProps
 * @property {string} [mode] - Pick a single day or a range: single | range
 * @property {string} [value] - Chosen day (YYYY-MM-DD), or range (YYYY-MM-DD/YYYY-MM-DD)
 * @property {string} [min] - First day that can be picked (YYYY-MM-DD)
 * @property {string} [max] - Last day that can be picked (YYYY-MM-DD)
 * @property {string} [today] - Date to treat as today (YYYY-MM-DD)
 * @property {string} [focused-date] - Day the keyboard focus is on (YYYY-MM-DD)
 * @property {string} [view] - Grid on show: days, months or years: months | days | years
 * @property {string} [months] - How many months to show at once: 1 | 2
 * @property {string} [page-by] - How far the arrows move: all visible months or a single one
 * @property {string} [first-day-of-week] - Weekday the rows start with
 * @property {boolean} [with-outside-days] - Fills the grid with days of the months before and after
 * @property {boolean} [with-week-numbers] - Adds the ISO week number to each row
 * @property {string} [weekday-format] - Length of the weekday names: narrow | short | long
 * @property {boolean} [disabled] - Turns the calendar off
 * @property {boolean} [readonly] - Shows the chosen date but lets nobody change it
 * @property {string} [disabled-dates] - Days to block, as YYYY-MM-DD separated by spaces
 * @property {string} [disabled-days-of-week] - Weekdays to block, such as "sat sun"
 * @property {boolean} [disable-past] - Blocks every day before today
 * @property {boolean} [disable-future] - Blocks every day after today
 * @property {number} [min-range] - Fewest days a range may span; 0 allows any
 * @property {number} [max-range] - Most days a range may span; 0 allows any
 * @property {string} [size] - Size of the control: xs | s | m | l | xl
 * @property {string} [locale] - A BCP-47 locale override
 * @property {function} [isDateDisabled] - Blocks each day it returns true for
 * @property {function} [dayContent] - Returns what a day shows in place of its number: trusted HTML, a Lit template, or null
 * @property {function} [onInput] - Fires while the user picks
 * @property {function} [onChange] - Fires when a date or a whole range is chosen
 * @property {function} [onFocusDay] - Fires when another day becomes the active one
 * @property {function} [onViewChange] - Fires on a change to the day, month or year grid
 */

export const DatePicker = React.forwardRef(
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
    const datepickerRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => {
          if (
            datepickerRef.current &&
            typeof datepickerRef.current.focus === 'function'
          ) {
            datepickerRef.current.focus(options);
          }
        },
        goToDate: (date) => {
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

    React.useEffect(() => {
      ensureLoaded();
      const el = datepickerRef.current;
      if (!el) return;

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocusDay = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocusDay) onFocusDay(e);
      };

      const handleViewChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onViewChange) onViewChange(e);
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

    // `isDateDisabled` and `dayContent` have no attribute: they are set on the element itself.
    const isDateDisabledSet = React.useRef(false);
    React.useEffect(() => {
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

    const dayContentSet = React.useRef(false);
    React.useEffect(() => {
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
        ref={datepickerRef}
        class={clsx('DatePicker', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-date-picker>
    );
  }
);

DatePicker.displayName = 'DatePicker';
