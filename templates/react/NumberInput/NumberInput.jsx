import React from 'react';
import clsx from 'clsx';
import './NumberInput.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-input/number-input.js'));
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
 * Number inputs allow users to enter numeric values with optional step controls
 *
 * @example
 * ```jsx
 * // Basic usage
 * <NumberInput label="Quantity" min={0} max={100} />
 * <NumberInput step={0.1} value={5.5} />
 * <NumberInput without-steppers />
 *
 * // With event handlers
 * <NumberInput
 *   label="Amount"
 *   onInput={(e) => console.log('Value changed')}
 *   onChange={(e) => console.log('Value committed')}
 * />
 *
 * // With ref methods
 * const numberInputRef = React.useRef(null);
 * <button onClick={() => numberInputRef.current?.focus()}>Focus</button>
 * <NumberInput ref={numberInputRef} label="Number" />
 * ```
 *
 * @typedef {Object} NumberInputProps
 * @property {string} [label] - Accessible label
 * @property {string} [hint] - Descriptive hint text
 * @property {number} [value] - Current value
 * @property {number} [min] - Minimum value
 * @property {number} [max] - Maximum value
 * @property {number} [step] - Step increment
 * @property {string} [placeholder] - Placeholder text
 * @property {string} [appearance] - Visual appearance: filled | outlined | filled-outlined
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - Input size. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {boolean} [pill] - Gives the input rounded edges
 * @property {boolean} [disabled] - Disables the input
 * @property {boolean} [required] - Makes field mandatory
 * @property {boolean} [without-steppers] - Hides the stepper buttons
 * @property {string} [title] - Native tooltip text, shown on hover
 * @property {string} [name] - The name of the control, submitted with form data
 * @property {boolean} [readonly] - Makes the input readonly
 * @property {string} [autocomplete] - Hint for browser autofill
 * @property {boolean} [autofocus] - Focuses the control on page load
 * @property {string} [enterkeyhint] - Hint for Enter key label on virtual keyboards: enter | done | go | next | previous | search | send
 * @property {string} [inputmode] - Hint for virtual keyboard type: numeric | decimal
 * @property {string} [custom-error] - Custom validation message; the control is invalid while it is set
 * @property {function} [onBlur] - Event fired when input loses focus
 * @property {function} [onFocus] - Event fired when input gains focus
 * @property {function} [onInput] - Event fired when value changes
 * @property {function} [onChange] - Event fired when value is committed
 * @property {function} [onBeforeinput] - Called before the value changes; preventDefault() stops the change
 * @property {function} [onInvalid] - Called when validation fails
 */

export const NumberInput = React.forwardRef(
  (
    {
      children,
      className,
      onBlur,
      onFocus,
      onInput,
      onChange,
      onBeforeinput,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const numberInputRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          if (
            numberInputRef.current &&
            typeof numberInputRef.current.focus === 'function'
          ) {
            numberInputRef.current.focus();
          }
        },
        blur: () => {
          if (
            numberInputRef.current &&
            typeof numberInputRef.current.blur === 'function'
          ) {
            numberInputRef.current.blur();
          }
        },
        select: () => {
          if (
            numberInputRef.current &&
            typeof numberInputRef.current.select === 'function'
          ) {
            numberInputRef.current.select();
          }
        },
        setSelectionRange: (start, end) => {
          if (
            numberInputRef.current &&
            typeof numberInputRef.current.setSelectionRange === 'function'
          ) {
            numberInputRef.current.setSelectionRange(start, end);
          }
        },
        get element() {
          return numberInputRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = numberInputRef.current;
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

      const handleBeforeinput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBeforeinput) onBeforeinput(e);
      };

      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('beforeinput', handleBeforeinput);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('beforeinput', handleBeforeinput);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onBlur, onFocus, onInput, onChange, onBeforeinput, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = numberInputRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-number-input
        ref={numberInputRef}
        class={clsx('NumberInput', className)}
        {...hostProps({ ...props, value })}
      >
        {children}
      </wa-number-input>
    );
  }
);

NumberInput.displayName = 'NumberInput';
