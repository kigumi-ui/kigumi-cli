import React from 'react';
import clsx from 'clsx';
import './Checkbox.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/checkbox/checkbox.js'));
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
 * Checkboxes allow the user to toggle an option on or off
 *
 * @example
 * ```jsx
 * <Checkbox checked>Remember me</Checkbox>
 * <Checkbox indeterminate>Select all</Checkbox>
 * ```
 *
 * @typedef {Object} CheckboxProps
 * @property {boolean} [checked] - Checked state
 * @property {boolean} [disabled] - Disabled state
 * @property {string} [hint] - Helper text
 * @property {boolean} [indeterminate] - Mixed state
 * @property {string} [name] - Form field name
 * @property {boolean} [required] - Required field
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - Checkbox size. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {string} [value] - Form value
 * @property {string} [title] - Native tooltip text, shown on hover
 * @property {string} [custom-error] - Custom validation message; the control is invalid while it is set
 * @property {(event: import('@awesome.me/webawesome/dist/events/invalid.js').WaInvalidEvent) => void} [onInvalid] - Invalid handler
 * @property {function} [onChange] - Called when the user commits a new value
 * @property {function} [onBlur] - Called when the control loses focus
 * @property {function} [onFocus] - Called when the control receives focus
 * @property {function} [onInput] - Called on every change the user makes
 */

export const Checkbox = React.forwardRef(
  (
    {
      children,
      className,
      onInvalid,
      onChange,
      onBlur,
      onFocus,
      onInput,
      checked,
      ...props
    },
    ref
  ) => {
    const checkboxRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => {
          checkboxRef.current?.focus?.(options);
        },
        blur: () => {
          checkboxRef.current?.blur?.();
        },
        click: () => {
          checkboxRef.current?.click?.();
        },
        setCustomValidity: (message) => {
          checkboxRef.current?.setCustomValidity?.(message);
        },
        get element() {
          return checkboxRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = checkboxRef.current;
      if (!el) return;

      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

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

      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('change', handleChange);
      el.addEventListener('blur', handleBlur);
      el.addEventListener('focus', handleFocus);
      el.addEventListener('input', handleInput);

      return () => {
        el.removeEventListener('wa-invalid', handleInvalid);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('focus', handleFocus);
        el.removeEventListener('input', handleInput);
      };
    }, [onInvalid, onChange, onBlur, onFocus, onInput]);

    // React 18 writes `checked` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = checkboxRef.current;
      if (el && 'checked' in el && checked != null && el.checked !== checked)
        el.checked = checked;
    }, [checked]);

    return (
      <wa-checkbox
        ref={checkboxRef}
        class={clsx('Checkbox', className)}
        {...hostProps({ ...props, checked })}
      >
        {children}
      </wa-checkbox>
    );
  }
);

Checkbox.displayName = 'Checkbox';
