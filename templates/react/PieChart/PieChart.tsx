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
import type WaPieChart from '@awesome.me/webawesome/dist/components/pie-chart/pie-chart.js';
import './PieChart.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/pie-chart/pie-chart.js'));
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
 * Divides a circle into wedges that represent each category's share of the whole
 *
 * @example
 * ```tsx
 * // Basic usage
 * <PieChart />
 *
 * // With event handlers
 * <PieChart />
 *
 * ```
 */
export interface PieChartProps extends Omit<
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

export interface PieChartRef {
  /** Reference to the underlying HTML element */
  element: WaPieChart | null;
}

export const PieChart = forwardRef<PieChartRef, PieChartProps>(
  ({ children, className, ...props }, ref) => {
    const piechartRef = useRef<WaPieChart | null>(null);
    const setPieChartRef = useCallback((el: WaPieChart | null) => {
      piechartRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return piechartRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-pie-chart
        ref={setPieChartRef}
        class={clsx('PieChart', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-pie-chart>
    );
  }
);

PieChart.displayName = 'PieChart';
