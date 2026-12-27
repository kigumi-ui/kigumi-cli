import React from 'react';
import clsx from 'clsx';
import './Switch.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/switch/switch.js'));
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

export const Switch = React.forwardRef(
  (
    {
      children,
      className,
      onChange,
      onInvalid,
      onInput,
      onBlur,
      onFocus,
      checked,
      ...props
    },
    ref
  ) => {
    const switchRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => switchRef.current?.focus?.(options),
        blur: () => switchRef.current?.blur?.(),
        click: () => switchRef.current?.click?.(),
        get element() {
          return switchRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = switchRef.current;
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

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('input', handleInput);
      el.addEventListener('blur', handleBlur);
      el.addEventListener('focus', handleFocus);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleInvalid);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('focus', handleFocus);
      };
    }, [onChange, onInvalid, onInput, onBlur, onFocus]);

    // React 18 writes `checked` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = switchRef.current;
      if (el && 'checked' in el && checked != null && el.checked !== checked)
        el.checked = checked;
    }, [checked]);

    return (
      <wa-switch
        ref={switchRef}
        class={clsx('Switch', className)}
        {...hostProps({ ...props, checked })}
      >
        {children}
      </wa-switch>
    );
  }
);

Switch.displayName = 'Switch';
