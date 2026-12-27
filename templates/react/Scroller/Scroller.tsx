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
import type WaScroller from '@awesome.me/webawesome/dist/components/scroller/scroller.js';
import './Scroller.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/scroller/scroller.js'));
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
 * Adds a scrollable container with optional shadow indicators
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Scroller />
 *
 * // With event handlers
 * <Scroller />
 *
 * ```
 */
export interface ScrollerProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Scroll direction */
  orientation?: 'horizontal' | 'vertical';

  /**
   * Has no effect: wa-scroller does not declare it
   *
   * @deprecated The scroll shadows show by default; set without-shadow to hide them. Removed in the next major.
   */
  'with-scroll-indicator'?: boolean;

  /** Hides the scrollbar */
  'without-scrollbar'?: boolean;

  /** Hides shadow indicators */
  'without-shadow'?: boolean;
}

export interface ScrollerRef {
  /** Reference to the underlying HTML element */
  element: WaScroller | null;
}

export const Scroller = forwardRef<ScrollerRef, ScrollerProps>(
  ({ children, className, ...props }, ref) => {
    const scrollerRef = useRef<WaScroller | null>(null);
    const setScrollerRef = useCallback((el: WaScroller | null) => {
      scrollerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return scrollerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-scroller
        ref={setScrollerRef}
        class={clsx('Scroller', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-scroller>
    );
  }
);

Scroller.displayName = 'Scroller';
