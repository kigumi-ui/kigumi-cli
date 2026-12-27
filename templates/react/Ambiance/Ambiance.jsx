import React from 'react';
import clsx from 'clsx';
import './Ambiance.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/ambiance/ambiance.js'));
}

/**
 * Takes colors from an image inside it and hands them to its content as CSS custom properties
 *
 * @example
 * ```jsx
 * // .album { background: var(--ambiance-1); color: var(--ambiance-on-1); }
 * <Ambiance>
 *   <div className="album">
 *     <img src="/cover.jpg" alt="Album cover" />
 *   </div>
 * </Ambiance>
 * ```
 */
export const Ambiance = React.forwardRef(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const ambianceRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return ambianceRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = ambianceRef.current;
      if (!el) return;

      const handleLoad = (e) => {
        if (e.target !== e.currentTarget) return;
        onLoad?.(e);
      };
      const handleError = (e) => {
        if (e.target !== e.currentTarget) return;
        onError?.(e);
      };

      el.addEventListener('wa-load', handleLoad);
      el.addEventListener('wa-error', handleError);

      return () => {
        el.removeEventListener('wa-load', handleLoad);
        el.removeEventListener('wa-error', handleError);
      };
    }, [onLoad, onError]);

    return (
      <wa-ambiance
        ref={ambianceRef}
        class={clsx('Ambiance', className)}
        {...props}
      >
        {children}
      </wa-ambiance>
    );
  }
);

Ambiance.displayName = 'Ambiance';
