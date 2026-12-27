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
import type WaSpinner from '@awesome.me/webawesome/dist/components/spinner/spinner.js';
import './Spinner.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/spinner/spinner.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, as React 19 does.
 */
function hostProps(props: Record<string, unknown>): Record<string, unknown> {
  if (Number.parseInt(version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || /^(aria|data)-/.test(name)
    )
  );
}

/**
 * Spinners are used to show the progress of an indeterminate operation
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Spinner />
 *
 * // With event handlers
 * <Spinner />
 *
 * ```
 */
export type SpinnerProps = Omit<HTMLAttributes<HTMLElement>, 'dir'>;

export interface SpinnerRef {
  /** Reference to the underlying HTML element */
  element: WaSpinner | null;
}

export const Spinner = forwardRef<SpinnerRef, SpinnerProps>(
  ({ children, className, ...props }, ref) => {
    const spinnerRef = useRef<WaSpinner | null>(null);
    const setSpinnerRef = useCallback((el: WaSpinner | null) => {
      spinnerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return spinnerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-spinner
        ref={setSpinnerRef}
        class={clsx('Spinner', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-spinner>
    );
  }
);

Spinner.displayName = 'Spinner';
