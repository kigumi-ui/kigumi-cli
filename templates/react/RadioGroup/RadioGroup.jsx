import React from 'react';
import clsx from 'clsx';
import './RadioGroup.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/radio-group/radio-group.js'));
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
 * @typedef {Object} RadioGroupProps
 * @property {string} [label] - Group label
 * @property {string} [hint] - Hint text
 * @property {string} [name] - Form field name
 * @property {string} [value] - Selected value
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - Radio size. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {boolean} [required] - Makes selection required
 * @property {string} [orientation] - Layout direction: horizontal | vertical
 * @property {boolean} [disabled] - Disables the group
 * @property {boolean} [invalid] - Deprecated: The invalid state follows required and custom-error; style it with the :state(user-invalid) selector. Removed in the next major.
 * @property {string} [help-text] - Deprecated: Use hint instead. Removed in the next major.
 * @property {string} [custom-error] - Custom validation message; the control is invalid while it is set
 */

export const RadioGroup = React.forwardRef(
  (
    { children, className, onChange, onInvalid, onInput, value, ...props },
    ref
  ) => {
    const groupRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => groupRef.current?.focus?.(options),
        get element() {
          return groupRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = groupRef.current;
      if (!el) return;

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onChange?.(e);
      };
      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        onInvalid?.(e);
      };

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('input', handleInput);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleInvalid);
        el.removeEventListener('input', handleInput);
      };
    }, [onChange, onInvalid, onInput]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = groupRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-radio-group
        ref={groupRef}
        class={clsx('RadioGroup', className)}
        {...hostProps({ ...props, value })}
      >
        {children}
      </wa-radio-group>
    );
  }
);

RadioGroup.displayName = 'RadioGroup';
