import React from 'react';
import clsx from 'clsx';
import './Input.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/input/input.js'));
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
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default. Web Awesome reads these by value, not
 * presence, and React would write a DOM property or a bare attribute.
 *
 * @param {Element} el
 * @param {string} name
 * @param {boolean | undefined} value
 * @param {Object} keywords - the attribute values for true and for false
 * @param {string} keywords.true
 * @param {string} keywords.false
 */
function setEnumeratedAttribute(el, name, value, keywords) {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value ? keywords.true : keywords.false);
}

/**
 * Inputs collect data from the user
 *
 * @example
 * ```jsx
 * // Basic usage
 * <Input label="Email" type="email" placeholder="Enter email" />
 * <Input type="password" password-toggle />
 * <Input with-clear hint="Help text" />
 *
 * // With event handlers
 * <Input
 *   label="Name"
 *   onInput={(e) => console.log(e.target.value)}
 *   onChange={(e) => console.log('Changed:', e.target.value)}
 * />
 *
 * // With ref methods
 * const inputRef = React.useRef(null);
 * <button onClick={() => inputRef.current?.focus()}>Focus Input</button>
 * <Input ref={inputRef} label="Focusable" />
 * ```
 *
 * @typedef {Object} InputProps
 * @property {string} [type] - Input type: text | email | password | number | date | tel | url | search
 * @property {string} [label] - Accessible label
 * @property {string} [hint] - Descriptive hint text
 * @property {string} [placeholder] - Placeholder text
 * @property {string} [value] - Input value
 * @property {string} [appearance] - Visual appearance: filled | filled-outlined | outlined
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - Input size. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {boolean} [pill] - Rounded edges
 * @property {boolean} [disabled] - Disables the input
 * @property {boolean} [with-clear] - Adds clear button
 * @property {boolean} [password-toggle] - Adds password toggle
 * @property {boolean} [password-visible] - Shows password as plain text
 * @property {boolean} [readonly] - Makes the input readonly
 * @property {boolean} [required] - Makes the input required
 * @property {string} [name] - Name for form submission
 * @property {string} [pattern] - Regular expression pattern
 * @property {number} [minlength] - Minimum string length
 * @property {number} [maxlength] - Maximum string length
 * @property {string} [min] - Minimum value (numeric/date types)
 * @property {string} [max] - Maximum value (numeric/date types)
 * @property {string} [step] - Step increment
 * @property {boolean} [without-spin-buttons] - Hides spin buttons
 * @property {string} [autocomplete] - Hint for autocomplete
 * @property {string} [autocapitalize] - Capitalization hint
 * @property {boolean} [autocorrect] - Turns autocorrect on or off; the browser decides when unset
 * @property {boolean} [spellcheck] - Turns spell checking on or off; on when unset
 * @property {boolean} [autofocus] - Auto-focus on page load
 * @property {string} [inputmode] - Virtual keyboard hint
 * @property {string} [enterkeyhint] - Enter key label hint
 * @property {string} [title] - Native tooltip text, shown on hover
 * @property {string} [custom-error] - Custom validation message; the control is invalid while it is set
 * @property {function} [onBlur] - Event fired when input loses focus
 * @property {function} [onFocus] - Event fired when input gains focus
 * @property {function} [onInput] - Event fired when value changes
 * @property {function} [onChange] - Event fired when value is committed
 * @property {function} [onClear] - Event fired when clear button is activated
 * @property {function} [onInvalid] - Called when validation fails
 */

export const Input = React.forwardRef(
  (
    {
      children,
      className,
      onBlur,
      onFocus,
      onInput,
      onChange,
      autocorrect,
      spellcheck,
      onClear,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.focus === 'function'
          ) {
            inputRef.current.focus();
          }
        },
        blur: () => {
          if (inputRef.current && typeof inputRef.current.blur === 'function') {
            inputRef.current.blur();
          }
        },
        select: () => {
          if (
            inputRef.current &&
            typeof inputRef.current.select === 'function'
          ) {
            inputRef.current.select();
          }
        },
        setSelectionRange: (start, end) => {
          if (
            inputRef.current &&
            typeof inputRef.current.setSelectionRange === 'function'
          ) {
            inputRef.current.setSelectionRange(start, end);
          }
        },
        get element() {
          return inputRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = inputRef.current;
      if (!el) return;

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleClear = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e);
      };

      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('wa-clear', handleClear);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-clear', handleClear);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onBlur, onFocus, onInput, onChange, onClear, onInvalid]);

    React.useEffect(() => {
      const el = inputRef.current;
      if (!el) return;
      setEnumeratedAttribute(el, 'autocorrect', autocorrect, {
        true: 'on',
        false: 'off',
      });
      setEnumeratedAttribute(el, 'spellcheck', spellcheck, {
        true: 'true',
        false: 'false',
      });
    }, [autocorrect, spellcheck]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = inputRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-input
        ref={inputRef}
        class={clsx('Input', className)}
        {...hostProps({ ...props, value })}
      >
        {children}
      </wa-input>
    );
  }
);

Input.displayName = 'Input';
