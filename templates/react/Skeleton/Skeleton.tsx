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
import type WaSkeleton from '@awesome.me/webawesome/dist/components/skeleton/skeleton.js';
import './Skeleton.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/skeleton/skeleton.js'));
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
 * Skeletons are used to provide a visual representation of where content will eventually load
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Skeleton />
 *
 * // With event handlers
 * <Skeleton />
 *
 * ```
 */
export interface SkeletonProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Animation effect */
  effect?: 'pulse' | 'sheen' | 'none';
}

export interface SkeletonRef {
  /** Reference to the underlying HTML element */
  element: WaSkeleton | null;
}

export const Skeleton = forwardRef<SkeletonRef, SkeletonProps>(
  ({ children, className, ...props }, ref) => {
    const skeletonRef = useRef<WaSkeleton | null>(null);
    const setSkeletonRef = useCallback((el: WaSkeleton | null) => {
      skeletonRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return skeletonRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-skeleton
        ref={setSkeletonRef}
        class={clsx('Skeleton', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-skeleton>
    );
  }
);

Skeleton.displayName = 'Skeleton';
