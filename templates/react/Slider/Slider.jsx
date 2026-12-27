import React from 'react';
import clsx from 'clsx';
import './Slider.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/slider/slider.js'));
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

export const Slider = React.forwardRef(
  (
    {
      className,
      onChange,
      onInvalid,
      onBlur,
      onFocus,
      onInput,
      valueFormatter,
      value,
      ...props
    },
    ref
  ) => {
    const sliderRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: (options) => sliderRef.current?.focus?.(options),
        blur: () => sliderRef.current?.blur?.(),
        stepUp: () => sliderRef.current?.stepUp?.(),
        stepDown: () => sliderRef.current?.stepDown?.(),
        get element() {
          return sliderRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = sliderRef.current;
      if (!el) return;

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onChange?.(e);
      };
      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        onInvalid?.(e);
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

      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('blur', handleBlur);
      el.addEventListener('focus', handleFocus);
      el.addEventListener('input', handleInput);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleInvalid);
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('focus', handleFocus);
        el.removeEventListener('input', handleInput);
      };
    }, [onChange, onInvalid, onBlur, onFocus, onInput]);

    // `valueFormatter` has no attribute: it is set on the element itself.
    const valueFormatterSet = React.useRef(false);
    React.useEffect(() => {
      const el = sliderRef.current;
      if (!el) return;
      if (valueFormatter !== undefined) {
        el.valueFormatter = valueFormatter;
        valueFormatterSet.current = true;
      } else if (valueFormatterSet.current) {
        restoreProperty(el, 'valueFormatter');
        valueFormatterSet.current = false;
      }
    }, [valueFormatter]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = sliderRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-slider
        ref={sliderRef}
        class={clsx('Slider', className)}
        {...hostProps({ ...props, value })}
      />
    );
  }
);

Slider.displayName = 'Slider';
