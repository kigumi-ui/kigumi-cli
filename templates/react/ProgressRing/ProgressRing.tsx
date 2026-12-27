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
import type WaProgressRing from '@awesome.me/webawesome/dist/components/progress-ring/progress-ring.js';
import './ProgressRing.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/progress-ring/progress-ring.js'));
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
 * Progress rings are used to show the completion of a task in a circular format
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ProgressRing />
 *
 * // With event handlers
 * <ProgressRing />
 *
 * ```
 */
export interface ProgressRingProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Current progress (0-100) */
  value?: number;

  /** Accessible label */
  label?: string;
}

export interface ProgressRingRef {
  /** Reference to the underlying HTML element */
  element: WaProgressRing | null;
}

export const ProgressRing = forwardRef<ProgressRingRef, ProgressRingProps>(
  ({ children, className, ...props }, ref) => {
    const progressringRef = useRef<WaProgressRing | null>(null);
    const setProgressRingRef = useCallback((el: WaProgressRing | null) => {
      progressringRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return progressringRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-progress-ring
        ref={setProgressRingRef}
        class={clsx('ProgressRing', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-progress-ring>
    );
  }
);

ProgressRing.displayName = 'ProgressRing';
