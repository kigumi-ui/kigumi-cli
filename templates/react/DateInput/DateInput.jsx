import React from 'react';
import clsx from 'clsx';
import './DateInput.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/date-input/date-input.js'));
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
 * A segmented date field with an optional popup calendar, for use in forms
 *
 * @example
 * ```jsx
 * // Basic usage
 * <DateInput label="Start date" name="start" />
 *
 * // Required with a range
 * <DateInput label="Trip" mode="range" required with-clear />
 *
 * // Using ref methods
 * const inputRef = React.useRef(null);
 * <button onClick={() => inputRef.current?.show()}>Open calendar</button>
 * <DateInput ref={inputRef} />
 * ```
 *
 * @typedef {Object} DateInputProps
 * @property {string} [name] - The name of the form control, submitted with form data
 * @property {string} [value] - The current value; ISO date or range
 * @property {string} [mode] - Pick a single day or a range: single | range
 * @property {string} [label] - The input label (use the label slot for HTML)
 * @property {string} [hint] - The hint text (use the hint slot for HTML)
 * @property {string} [size] - Size of the control: xs | s | m | l | xl
 * @property {string} [appearance] - The visual appearance: filled | outlined | filled-outlined
 * @property {boolean} [pill] - Fully rounds the ends of the field
 * @property {boolean} [required] - The form cannot be submitted without a date
 * @property {boolean} [readonly] - Shows the date but lets nobody change it
 * @property {boolean} [disabled] - Disables the input
 * @property {string} [autocomplete] - Autofill hint for the browser, such as "bday"
 * @property {boolean} [with-clear] - Adds a button that empties the field once it has a date
 * @property {string} [min] - First day that can be picked
 * @property {string} [max] - Last day that can be picked
 * @property {string} [today] - Date to treat as today (YYYY-MM-DD)
 * @property {string} [first-day-of-week] - Weekday the calendar rows start with
 * @property {string} [disabled-dates] - Days to block, as YYYY-MM-DD separated by spaces
 * @property {string} [disabled-days-of-week] - Weekdays to block, such as "sat sun"
 * @property {boolean} [disable-past] - Blocks every day before today
 * @property {boolean} [disable-future] - Blocks every day after today
 * @property {number} [min-range] - Fewest days a range may span; 0 allows any
 * @property {number} [max-range] - Most days a range may span; 0 allows any
 * @property {string} [months] - How many months the calendar shows at once: 1 | 2
 * @property {string} [page-by] - How far the arrows move: all visible months or a single one
 * @property {boolean} [with-outside-days] - Fills the calendar grid with days of the months before and after
 * @property {boolean} [with-week-numbers] - Adds the ISO week number to each calendar row
 * @property {string} [weekday-format] - Length of the weekday names in the calendar
 * @property {boolean} [open] - Opens or closes the calendar
 * @property {string} [placement] - Side of the field the calendar opens on
 * @property {number} [distance] - Gap between field and calendar, in pixels
 * @property {string} [custom-error] - Custom validation message; the control is invalid while it is set
 * @property {function} [isDateDisabled] - Blocks each day of the popup calendar it returns true for; a typed date is not checked
 * @property {function} [dayContent] - Returns what a day in the popup calendar shows in place of its number: trusted HTML, a Lit template, or null
 * @property {function} [onInput] - Fires on each edit, also before the date is complete
 * @property {function} [onChange] - Fires as soon as a complete date is entered, picked or removed
 * @property {function} [onFocus] - Event fired when the control receives focus
 * @property {function} [onBlur] - Event fired when the control loses focus
 * @property {function} [onClear] - Event fired when the clear button is activated
 * @property {function} [onShow] - Event fired when the popup is about to open
 * @property {function} [onAfterShow] - Event fired after the popup opens
 * @property {function} [onHide] - Event fired when the popup is about to close
 * @property {function} [onAfterHide] - Event fired after the popup closes
 * @property {function} [onInvalid] - Event fired when constraints aren't satisfied
 */

export const DateInput = React.forwardRef(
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
    const dateinputRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => {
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
        /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
        formStateRestoreCallback: (state) => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.formStateRestoreCallback === 'function'
          ) {
            dateinputRef.current.formStateRestoreCallback(state);
          }
        },
        setCustomValidity: (message) => {
          if (
            dateinputRef.current &&
            typeof dateinputRef.current.setCustomValidity === 'function'
          ) {
            dateinputRef.current.setCustomValidity(message);
          }
        },
        /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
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

    React.useEffect(() => {
      ensureLoaded();
      const el = dateinputRef.current;
      if (!el) return;

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleClear = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e);
      };

      const handleShow = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onShow) onShow(e);
      };

      const handleAfterShow = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterShow) onAfterShow(e);
      };

      const handleHide = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onHide) onHide(e);
      };

      const handleAfterHide = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterHide) onAfterHide(e);
      };

      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-clear', handleClear);
      el.addEventListener('wa-show', handleShow);
      el.addEventListener('wa-after-show', handleAfterShow);
      el.addEventListener('wa-hide', handleHide);
      el.addEventListener('wa-after-hide', handleAfterHide);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-clear', handleClear);
        el.removeEventListener('wa-show', handleShow);
        el.removeEventListener('wa-after-show', handleAfterShow);
        el.removeEventListener('wa-hide', handleHide);
        el.removeEventListener('wa-after-hide', handleAfterHide);
        el.removeEventListener('wa-invalid', handleInvalid);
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

    // `isDateDisabled` and `dayContent` have no attribute: they are set on the element itself.
    const isDateDisabledSet = React.useRef(false);
    React.useEffect(() => {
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

    const dayContentSet = React.useRef(false);
    React.useEffect(() => {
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

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = dateinputRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-date-input
        ref={dateinputRef}
        class={clsx('DateInput', className)}
        {...hostProps({ ...props, value })}
      >
        {children}
      </wa-date-input>
    );
  }
);

DateInput.displayName = 'DateInput';
