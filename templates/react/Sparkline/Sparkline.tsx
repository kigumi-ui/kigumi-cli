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
import type WaSparkline from '@awesome.me/webawesome/dist/components/sparkline/sparkline.js';
import './Sparkline.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/sparkline/sparkline.js'));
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
 * Sparklines are small inline data visualizations for showing trends
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Sparkline />
 *
 * // With event handlers
 * <Sparkline />
 *
 * ```
 */
export interface SparklineProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Space-separated numeric data points */
  data?: string;

  /** An accessible label for assistive devices */
  label?: string;

  /** Look of the line */
  appearance?: 'gradient' | 'line' | 'solid';

  /** Trend direction, used for coloring */
  trend?: 'positive' | 'negative' | 'neutral';

  /** Interpolation curve style */
  curve?: 'linear' | 'natural' | 'step';
}

export interface SparklineRef {
  /** Reference to the underlying HTML element */
  element: WaSparkline | null;
}

export const Sparkline = forwardRef<SparklineRef, SparklineProps>(
  ({ children, className, ...props }, ref) => {
    const sparklineRef = useRef<WaSparkline | null>(null);
    const setSparklineRef = useCallback((el: WaSparkline | null) => {
      sparklineRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return sparklineRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-sparkline
        ref={setSparklineRef}
        class={clsx('Sparkline', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-sparkline>
    );
  }
);

Sparkline.displayName = 'Sparkline';
