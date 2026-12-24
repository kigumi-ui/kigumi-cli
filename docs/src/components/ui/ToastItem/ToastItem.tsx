import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/toast-item/toast-item.js';
import './ToastItem.css';
import type { WaAfterHideEvent } from '@awesome.me/webawesome-pro/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome-pro/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome-pro/dist/events/hide.js';
import type { WaShowEvent } from '@awesome.me/webawesome-pro/dist/events/show.js';

/**
 * A single notification banner that can be stacked inside a Toast container
 *
 * @example
 * ```tsx
 * // Basic usage inside a Toast
 * <Toast>
 *   <ToastItem variant="success">File saved successfully!</ToastItem>
 * </Toast>
 *
 * // With icon and custom duration
 * <ToastItem variant="danger" duration={10000}>
 *   <wa-icon slot="icon" name="triangle-exclamation" />
 *   Something went wrong
 * </ToastItem>
 *
 * // With ref to hide programmatically
 * const itemRef = useRef<ToastItemRef>(null);
 * <ToastItem ref={itemRef}>
 *   Dismissible notification
 * </ToastItem>
 * ```
 */
export interface ToastItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onShow' | 'onHide' | 'dir'
> {
  /** Colour scheme reflecting the notification intent */
  variant?: 'brand' | 'success' | 'warning' | 'danger' | 'neutral';

  /**
   * Controls the overall dimensions of the notification
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Milliseconds before auto-dismiss. Use 0 to keep it visible until closed. */
  duration?: number;

  /** Fires when the reveal transition starts. */
  onShow?: (event: WaShowEvent) => void;

  /** Fires once the reveal transition has finished. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Fires when the dismiss transition starts. */
  onHide?: (event: WaHideEvent) => void;

  /** Fires once the dismiss transition has finished. */
  onAfterHide?: (event: WaAfterHideEvent) => void;
}

export interface ToastItemRef {
  /** Hides the toast item with animation and removes it from the DOM */
  hide: () => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const ToastItem = forwardRef<ToastItemRef, ToastItemProps>(
  (
    { children, className, onShow, onAfterShow, onHide, onAfterHide, ...props },
    ref
  ) => {
    const toastItemRef = useRef<
      HTMLElement & {
        hide?: () => void;
      }
    >(null);

    const setToastItemRef = useCallback((el: typeof toastItemRef.current) => {
      toastItemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        hide: () => toastItemRef.current?.hide?.(),
        get element() {
          return toastItemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      const el = toastItemRef.current;
      if (!el) return;

      const handleShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onShow?.(e as WaShowEvent);
      };
      const handleAfterShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onAfterShow?.(e as WaAfterShowEvent);
      };
      const handleHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onHide?.(e as WaHideEvent);
      };
      const handleAfterHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        onAfterHide?.(e as WaAfterHideEvent);
      };

      el.addEventListener('wa-show', handleShow);
      el.addEventListener('wa-after-show', handleAfterShow);
      el.addEventListener('wa-hide', handleHide);
      el.addEventListener('wa-after-hide', handleAfterHide);

      return () => {
        el.removeEventListener('wa-show', handleShow);
        el.removeEventListener('wa-after-show', handleAfterShow);
        el.removeEventListener('wa-hide', handleHide);
        el.removeEventListener('wa-after-hide', handleAfterHide);
      };
    }, [onShow, onAfterShow, onHide, onAfterHide]);

    return (
      <wa-toast-item
        ref={setToastItemRef}
        class={clsx('ToastItem', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-toast-item>
    );
  }
);

ToastItem.displayName = 'ToastItem';
