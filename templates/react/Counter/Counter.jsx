import React from 'react';
import clsx from 'clsx';
import './Counter.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/counter/counter.js'));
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
 * Write a date as text: a new `Date` for the same moment then leaves the
 * element alone. An invalid one stays readable rather than throwing.
 */
function dateAttribute(date) {
  if (!(date instanceof Date)) return date;
  return Number.isNaN(date.getTime()) ? String(date) : date.toISOString();
}

/**
 * Shows the time left until a date, or the time since one, in units from years to seconds
 *
 * @example
 * ```jsx
 * <Counter label="Sale ends in" date={saleEnds} onFinish={closeSale} />
 * ```
 */
export const Counter = React.forwardRef(
  ({ children, className, onFinish, valueFormatter, date, ...props }, ref) => {
    const counterRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return counterRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = counterRef.current;
      if (!el) return;

      const handleFinish = (e) => {
        if (e.target !== e.currentTarget) return;
        onFinish?.(e);
      };

      el.addEventListener('wa-finish', handleFinish);

      return () => {
        el.removeEventListener('wa-finish', handleFinish);
      };
    }, [onFinish]);

    // `valueFormatter` has no attribute: it is set on the element itself.
    const valueFormatterSet = React.useRef(false);
    React.useEffect(() => {
      const el = counterRef.current;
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
      <wa-counter
        ref={counterRef}
        class={clsx('Counter', className)}
        {...hostProps(props)}
        date={dateAttribute(date)}
      >
        {children}
      </wa-counter>
    );
  }
);

Counter.displayName = 'Counter';
