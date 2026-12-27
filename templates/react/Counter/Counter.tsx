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
import type WaCounter from '@awesome.me/webawesome/dist/components/counter/counter.js';
import type { WaFinishEvent } from '@awesome.me/webawesome/dist/events/finish.js';
import './Counter.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/counter/counter.js'));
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
 * Write a date as text: a new `Date` for the same moment then leaves the
 * element alone. An invalid one stays readable rather than throwing.
 */
function dateAttribute(date: string | Date | undefined): string | undefined {
  if (!(date instanceof Date)) return date;
  return Number.isNaN(date.getTime()) ? String(date) : date.toISOString();
}

/**
 * Shows the time left until a date, or the time since one, in units from years to seconds
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Counter />
 *
 * // With event handlers
 * <Counter
 *   onFinish={(e) => console.log(e)} />
 *
 * ```
 */
export interface CounterProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onFinish' | 'dir'
> {
  /** Moment to count to or from, as a Date or as text; write text in ISO 8601 with a time zone. Without it, duration applies */
  date?: string | Date;

  /** Length of a countdown without a date, in milliseconds; it starts when the counter appears and starts over when the value changes */
  duration?: number;

  /** Counts down to the date, or up from it */
  direction?: 'down' | 'up';

  /** Accessible name, such as what the countdown is for */
  label?: string;

  /** Biggest unit on show; longer times count on in it, such as 36 hours with hours */
  'largest-unit'?:
    'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds';

  /** Smallest unit on show; anything below it is left out */
  'smallest-unit'?:
    'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds';

  /** Length of the unit names */
  format?: 'long' | 'short' | 'narrow';

  /** Shows the numbers without their unit names */
  'without-labels'?: boolean;

  /** Text between two units, such as a colon */
  delimiter?: string;

  /** Holds the count; it goes on from the same reading when turned off */
  paused?: boolean;

  /** Turns the number of a unit into the text on show, given the number and its unit; without it, numbers have two digits. Screen readers announce the plain number */
  valueFormatter?: WaCounter['valueFormatter'];

  /** Emitted when a running countdown reaches zero. Not emitted when the date had already passed. */
  onFinish?: (event: WaFinishEvent) => void;
}

export interface CounterRef {
  /** Reference to the underlying HTML element */
  element: WaCounter | null;
}

export const Counter = forwardRef<CounterRef, CounterProps>(
  ({ children, className, onFinish, valueFormatter, date, ...props }, ref) => {
    const counterRef = useRef<WaCounter | null>(null);
    const setCounterRef = useCallback((el: WaCounter | null) => {
      counterRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return counterRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = counterRef.current;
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
        ref={setCounterRef}
        class={clsx('Counter', className)}
        {...hostProps({
          suppressHydrationWarning: true,
          ...props,
          date: dateAttribute(date),
        })}
      >
        {children}
      </wa-counter>
    );
  }
);

Counter.displayName = 'Counter';
