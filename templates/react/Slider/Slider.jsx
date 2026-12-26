import React from 'react';
import clsx from 'clsx';
import './Slider.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/slider/slider.js'));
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
  ({ className, onChange, onInvalid, valueFormatter, ...props }, ref) => {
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

      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onChange, onInvalid]);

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

    return (
      <wa-slider ref={sliderRef} class={clsx('Slider', className)} {...props} />
    );
  }
);

Slider.displayName = 'Slider';
