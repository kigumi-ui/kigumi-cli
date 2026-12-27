import React, { useRef, useImperativeHandle, useEffect } from 'react';
import clsx from 'clsx';
import './ZoomableFrame.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/zoomable-frame/zoomable-frame.js'));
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

export const ZoomableFrame = React.forwardRef(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const frameRef = useRef(null);

    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => frameRef.current?.zoomIn?.(),
        zoomOut: () => frameRef.current?.zoomOut?.(),
        get contentDocument() {
          return frameRef.current?.contentDocument ?? null;
        },
        get contentWindow() {
          return frameRef.current?.contentWindow ?? null;
        },
        get element() {
          return frameRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = frameRef.current;
      if (!el) return;

      const handleLoad = (e) => {
        if (e.target !== e.currentTarget) return;
        onLoad?.(e);
      };
      const handleError = (e) => {
        if (e.target !== e.currentTarget) return;
        onError?.(e);
      };

      el.addEventListener('load', handleLoad);
      el.addEventListener('error', handleError);

      return () => {
        el.removeEventListener('load', handleLoad);
        el.removeEventListener('error', handleError);
      };
    }, [onLoad, onError]);

    return (
      <wa-zoomable-frame
        ref={frameRef}
        class={clsx('ZoomableFrame', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-zoomable-frame>
    );
  }
);

ZoomableFrame.displayName = 'ZoomableFrame';
