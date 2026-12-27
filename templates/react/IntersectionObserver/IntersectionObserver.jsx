import React from 'react';
import clsx from 'clsx';
import './IntersectionObserver.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/intersection-observer/intersection-observer.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, as React 19 does.
 */
function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || /^(aria|data)-/.test(name)
    )
  );
}

export const IntersectionObserver = React.forwardRef(
  ({ children, className, onIntersect, ...props }, ref) => {
    const observerRef = React.useRef(null);

    React.useEffect(() => {
      ensureLoaded();
      const el = observerRef.current;
      if (!el) return;

      const handleIntersect = (e) => {
        if (e.target !== e.currentTarget) return;
        onIntersect?.(e);
      };
      el.addEventListener('wa-intersect', handleIntersect);

      return () => {
        el.removeEventListener('wa-intersect', handleIntersect);
      };
    }, [onIntersect]);

    return (
      <wa-intersection-observer
        ref={(node) => {
          observerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        class={clsx('IntersectionObserver', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-intersection-observer>
    );
  }
);

IntersectionObserver.displayName = 'IntersectionObserver';
