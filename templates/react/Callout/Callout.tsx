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
import type WaCallout from '@awesome.me/webawesome/dist/components/callout/callout.js';
import './Callout.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/callout/callout.js'));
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
 * Callouts are used to display important messages inline
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Callout />
 *
 * // With event handlers
 * <Callout />
 *
 * ```
 */
export interface CalloutProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** The callout's visual appearance */
  appearance?: 'accent' | 'filled' | 'outlined' | 'plain' | 'filled-outlined';

  /**
   * The callout's size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** The callout's theme variant */
  variant?: 'brand' | 'neutral' | 'success' | 'warning' | 'danger';
}

export interface CalloutRef {
  /** Reference to the underlying HTML element */
  element: WaCallout | null;
}

export const Callout = forwardRef<CalloutRef, CalloutProps>(
  ({ children, className, ...props }, ref) => {
    const calloutRef = useRef<WaCallout | null>(null);
    const setCalloutRef = useCallback((el: WaCallout | null) => {
      calloutRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return calloutRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-callout
        ref={setCalloutRef}
        class={clsx('Callout', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-callout>
    );
  }
);

Callout.displayName = 'Callout';
