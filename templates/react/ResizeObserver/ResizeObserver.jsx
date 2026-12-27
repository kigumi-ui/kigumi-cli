import React from 'react';
import clsx from 'clsx';
import './ResizeObserver.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/resize-observer/resize-observer.js'));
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

export const ResizeObserver = React.forwardRef(
  ({ children, className, onResize, ...props }, ref) => {
    const observerRef = React.useRef(null);

    React.useEffect(() => {
      ensureLoaded();
      const el = observerRef.current;
      if (!el) return;

      const handleResize = (e) => {
        if (e.target !== e.currentTarget) return;
        onResize?.(e);
      };
      el.addEventListener('wa-resize', handleResize);

      return () => {
        el.removeEventListener('wa-resize', handleResize);
      };
    }, [onResize]);

    return (
      <wa-resize-observer
        ref={(node) => {
          observerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        class={clsx('ResizeObserver', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-resize-observer>
    );
  }
);

ResizeObserver.displayName = 'ResizeObserver';
