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
import type WaPolarAreaChart from '@awesome.me/webawesome/dist/components/polar-area-chart/polar-area-chart.js';
import './PolarAreaChart.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/polar-area-chart/polar-area-chart.js'));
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
 * Arranges segments of equal angle but varying radius around a central point
 *
 * @example
 * ```tsx
 * // Basic usage
 * <PolarAreaChart />
 *
 * // With event handlers
 * <PolarAreaChart />
 *
 * ```
 */
export interface PolarAreaChartProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Accessible name announced by assistive technology */
  label?: string;

  /** Extended accessible description for the chart */
  description?: string;

  /** Side of the chart the legend sits on */
  'legend-position'?: 'top' | 'right' | 'bottom' | 'left' | 'start' | 'end';

  /** Disables entrance and update motion effects */
  'without-animation'?: boolean;

  /** Hides the dataset legend entirely */
  'without-legend'?: boolean;

  /** Prevents hover tooltips from appearing on data points */
  'without-tooltip'?: boolean;
}

export interface PolarAreaChartRef {
  /** Reference to the underlying HTML element */
  element: WaPolarAreaChart | null;
}

export const PolarAreaChart = forwardRef<
  PolarAreaChartRef,
  PolarAreaChartProps
>(({ children, className, ...props }, ref) => {
  const polarareachartRef = useRef<WaPolarAreaChart | null>(null);
  const setPolarAreaChartRef = useCallback((el: WaPolarAreaChart | null) => {
    polarareachartRef.current = el;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      get element() {
        return polarareachartRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    ensureLoaded();
  }, []);

  return (
    <wa-polar-area-chart
      ref={setPolarAreaChartRef}
      class={clsx('PolarAreaChart', className)}
      {...hostProps({ suppressHydrationWarning: true, ...props })}
    >
      {children}
    </wa-polar-area-chart>
  );
});

PolarAreaChart.displayName = 'PolarAreaChart';
