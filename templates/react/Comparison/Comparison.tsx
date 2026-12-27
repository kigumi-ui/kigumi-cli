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
import type WaComparison from '@awesome.me/webawesome/dist/components/comparison/comparison.js';
import './Comparison.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/comparison/comparison.js'));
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
 * Compare visual differences between similar content with a sliding panel
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Comparison />
 *
 * // With event handlers
 * <Comparison
 *   onChange={(e) => console.log(e)} />
 *
 * ```
 */
export interface ComparisonProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onChange' | 'dir'
> {
  /** Divider location as percentage (0-100) */
  position?: number;

  /** Emitted when the position changes. */
  onChange?: (event: Event) => void;
}

export interface ComparisonRef {
  /** Reference to the underlying HTML element */
  element: WaComparison | null;
}

export const Comparison = forwardRef<ComparisonRef, ComparisonProps>(
  ({ children, className, onChange, ...props }, ref) => {
    const comparisonRef = useRef<WaComparison | null>(null);
    const setComparisonRef = useCallback((el: WaComparison | null) => {
      comparisonRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return comparisonRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = comparisonRef.current;
      if (!el) return;

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      el.addEventListener('change', handleChange);

      return () => {
        el.removeEventListener('change', handleChange);
      };
    }, [onChange]);

    return (
      <wa-comparison
        ref={setComparisonRef}
        class={clsx('Comparison', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-comparison>
    );
  }
);

Comparison.displayName = 'Comparison';
