import React from 'react';
import clsx from 'clsx';
import './NumberTicker.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js'));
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
 * Runs a number up or down to its value once it scrolls into view
 *
 * @example
 * ```jsx
 * const ref = useRef(null);
 *
 * <NumberTicker ref={ref} value={12000} />
 * <button onClick={() => ref.current?.restart()}>Run again</button>
 * ```
 */
export const NumberTicker = React.forwardRef(
  ({ children, className, onFinish, valueFormatter, ...props }, ref) => {
    const numberTickerRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        restart: () => numberTickerRef.current?.restart?.(),
        get element() {
          return numberTickerRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = numberTickerRef.current;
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
      const el = numberTickerRef.current;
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
      <wa-number-ticker
        ref={numberTickerRef}
        class={clsx('NumberTicker', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-number-ticker>
    );
  }
);

NumberTicker.displayName = 'NumberTicker';
