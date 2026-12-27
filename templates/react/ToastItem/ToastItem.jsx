import React from 'react';
import clsx from 'clsx';
import './ToastItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/toast-item/toast-item.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || KEEPS_FALSE.test(name)
    )
  );
}

/**
 * A single notification banner that can be stacked inside a Toast container
 *
 * @example
 * ```jsx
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
 * ```
 *
 * @typedef {Object} ToastItemProps
 * @property {string} [variant] - Colour scheme reflecting the notification intent: brand | success | warning | danger | neutral
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - Overall dimensions of the notification. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {number} [duration] - Milliseconds before auto-dismiss. Use 0 to keep visible.
 * @property {function} [onShow] - Fires when the reveal transition starts
 * @property {function} [onAfterShow] - Fires once the reveal transition has finished
 * @property {function} [onHide] - Fires when the dismiss transition starts
 * @property {function} [onAfterHide] - Fires once the dismiss transition has finished
 */

export const ToastItem = React.forwardRef(
  (
    { children, className, onShow, onAfterShow, onHide, onAfterHide, ...props },
    ref
  ) => {
    const toastItemRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        hide: () => toastItemRef.current?.hide?.(),
        get element() {
          return toastItemRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = toastItemRef.current;
      if (!el) return;

      const handleShow = (e) => {
        if (e.target !== e.currentTarget) return;
        onShow?.(e);
      };
      const handleAfterShow = (e) => {
        if (e.target !== e.currentTarget) return;
        onAfterShow?.(e);
      };
      const handleHide = (e) => {
        if (e.target !== e.currentTarget) return;
        onHide?.(e);
      };
      const handleAfterHide = (e) => {
        if (e.target !== e.currentTarget) return;
        onAfterHide?.(e);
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
        ref={toastItemRef}
        class={clsx('ToastItem', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-toast-item>
    );
  }
);

ToastItem.displayName = 'ToastItem';
