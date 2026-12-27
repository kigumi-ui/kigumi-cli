import React from 'react';
import clsx from 'clsx';
import './Ambiance.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/ambiance/ambiance.js'));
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
 * Reads the colors of an image inside it, so everything around the image can match it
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
        {...hostProps(props)}
      >
        {children}
      </wa-ambiance>
    );
  }
);

Ambiance.displayName = 'Ambiance';
