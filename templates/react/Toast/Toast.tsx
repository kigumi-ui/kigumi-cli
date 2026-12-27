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
import type WaToast from '@awesome.me/webawesome/dist/components/toast/toast.js';
import type WaToastItem from '@awesome.me/webawesome/dist/components/toast-item/toast-item.js';
import type { ToastCreateOptions } from '@awesome.me/webawesome/dist/components/toast/toast.js';
import './Toast.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/toast/toast.js'));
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
 * Container that manages and stacks lightweight notification banners at a chosen screen edge
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Toast />
 *
 * // With event handlers
 * <Toast />
 *
 * ```
 */
export interface ToastProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** Screen corner or edge where notifications are anchored */
  placement?:
    | 'top-start'
    | 'top-center'
    | 'top-end'
    | 'bottom-start'
    | 'bottom-center'
    | 'bottom-end';
}

export interface ToastRef {
  /** Creates a toast notification programmatically and adds it to the stack. Returns a reference to the created toast
item element. */
  create: (
    message: string,
    options?: ToastCreateOptions
  ) => Promise<WaToastItem> | undefined;
  /** Reference to the underlying HTML element */
  element: WaToast | null;
}

export const Toast = forwardRef<ToastRef, ToastProps>(
  ({ children, className, ...props }, ref) => {
    const toastRef = useRef<WaToast | null>(null);
    const setToastRef = useCallback((el: WaToast | null) => {
      toastRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        create: (message: string, options?: ToastCreateOptions) => {
          if (
            toastRef.current &&
            typeof toastRef.current.create === 'function'
          ) {
            return toastRef.current.create(message, options);
          }
          return undefined;
        },
        get element() {
          return toastRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-toast
        ref={setToastRef}
        class={clsx('Toast', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-toast>
    );
  }
);

Toast.displayName = 'Toast';
