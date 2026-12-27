import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  version,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaNumberTicker from '@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js';
import type { WaFinishEvent } from '@awesome.me/webawesome/dist/events/finish.js';
import './NumberTicker.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/number-ticker/number-ticker.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props: Record<string, unknown>): Record<string, unknown> {
  if (Number.parseInt(version, 10) >= 19) return props;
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
function restoreProperty<E extends HTMLElement>(el: E, name: keyof E): void {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = (document.createElement(el.localName) as E)[name];
  }
}

/**
 * Runs a number up or down to its value once it scrolls into view
 *
 * @example
 * ```tsx
 * // Basic usage
 * <NumberTicker />
 *
 * // With event handlers
 * <NumberTicker
 *   onFinish={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<NumberTickerRef>(null);
 * <button onClick={() => ref.current?.restart()}>Call Method</button>
 * <NumberTicker ref={ref} />
 * ```
 */
export interface NumberTickerProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onFinish' | 'dir'
> {
  /** Number to arrive at; a later change runs from the number on show to the new one */
  value?: number;

  /** Number the first run and restart() begin with */
  'start-value'?: number;

  /** Longest time a run takes, in milliseconds; 0 shows the value at once */
  duration?: number;

  /** Milliseconds to wait before a run that begins at start-value */
  delay?: number;

  /** Pace of the run, as a CSS easing function */
  easing?: string;

  /** Runs straight away, also while out of view */
  eager?: boolean;

  /** Shows the number as a plain number, an amount of money or a percentage (0.5 is 50%) */
  type?: 'currency' | 'decimal' | 'percent';

  /** Leaves out thousands separators */
  'without-grouping'?: boolean;

  /** ISO 4217 code of the currency, such as EUR */
  currency?: string;

  /** Writes the currency as a symbol, a code or a name */
  'currency-display'?: 'symbol' | 'narrowSymbol' | 'code' | 'name';

  /** Fewest digits before the decimal point, from 1 to 21 */
  'minimum-integer-digits'?: number;

  /** Fewest digits after the decimal point, from 0 to 100; also the most when maximum-fraction-digits is unset */
  'minimum-fraction-digits'?: number;

  /** Most digits after the decimal point, from 0 to 100; also the fewest when minimum-fraction-digits is unset */
  'maximum-fraction-digits'?: number;

  /** Fewest significant digits, from 1 to 21 */
  'minimum-significant-digits'?: number;

  /** Most significant digits, from 1 to 21 */
  'maximum-significant-digits'?: number;

  /** Turns the number into the text on show, also while it runs, so round it; type, currency and the digit props no longer apply */
  valueFormatter?: WaNumberTicker['valueFormatter'];

  /** Emitted when the ticker finishes counting. */
  onFinish?: (event: WaFinishEvent) => void;
}

export interface NumberTickerRef {
  /** Plays the ticker again from `startValue` to `value`. */
  restart: () => void;
  /** Reference to the underlying HTML element */
  element: WaNumberTicker | null;
}

export const NumberTicker = forwardRef<NumberTickerRef, NumberTickerProps>(
  ({ children, className, onFinish, valueFormatter, ...props }, ref) => {
    const numbertickerRef = useRef<WaNumberTicker | null>(null);
    const setNumberTickerRef = useCallback((el: WaNumberTicker | null) => {
      numbertickerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        restart: () => {
          if (
            numbertickerRef.current &&
            typeof numbertickerRef.current.restart === 'function'
          ) {
            numbertickerRef.current.restart();
          }
        },
        get element() {
          return numbertickerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = numbertickerRef.current;
      if (!el) return;

      const handleWaFinish = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFinish) onFinish(e as WaFinishEvent);
      };

      el.addEventListener('wa-finish', handleWaFinish);

      return () => {
        el.removeEventListener('wa-finish', handleWaFinish);
      };
    }, [onFinish]);

    const valueFormatterSet = useRef(false);
    useEffect(() => {
      const el = numbertickerRef.current;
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
        ref={setNumberTickerRef}
        class={clsx('NumberTicker', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-number-ticker>
    );
  }
);

NumberTicker.displayName = 'NumberTicker';
