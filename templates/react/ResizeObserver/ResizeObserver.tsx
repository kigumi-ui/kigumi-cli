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
import type WaResizeObserver from '@awesome.me/webawesome/dist/components/resize-observer/resize-observer.js';
import type { WaResizeEvent } from '@awesome.me/webawesome/dist/events/resize.js';
import './ResizeObserver.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/resize-observer/resize-observer.js'));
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
 * Reports changes to the dimensions of an element
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ResizeObserver />
 *
 * // With event handlers
 * <ResizeObserver
 *   onResize={(e) => console.log(e)} />
 *
 * ```
 */
export interface ResizeObserverProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onResize' | 'dir'
> {
  /** Disables the observer */
  disabled?: boolean;

  /** Emitted when the element is resized. */
  onResize?: (event: WaResizeEvent) => void;
}

export interface ResizeObserverRef {
  /** Reference to the underlying HTML element */
  element: WaResizeObserver | null;
}

export const ResizeObserver = forwardRef<
  ResizeObserverRef,
  ResizeObserverProps
>(({ children, className, onResize, ...props }, ref) => {
  const resizeobserverRef = useRef<WaResizeObserver | null>(null);
  const setResizeObserverRef = useCallback((el: WaResizeObserver | null) => {
    resizeobserverRef.current = el;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      get element() {
        return resizeobserverRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    ensureLoaded();
    const el = resizeobserverRef.current;
    if (!el) return;

    const handleWaResize = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      if (onResize) onResize(e as WaResizeEvent);
    };

    el.addEventListener('wa-resize', handleWaResize);

    return () => {
      el.removeEventListener('wa-resize', handleWaResize);
    };
  }, [onResize]);

  return (
    <wa-resize-observer
      ref={setResizeObserverRef}
      class={clsx('ResizeObserver', className)}
      {...hostProps({ suppressHydrationWarning: true, ...props })}
    >
      {children}
    </wa-resize-observer>
  );
});

ResizeObserver.displayName = 'ResizeObserver';
