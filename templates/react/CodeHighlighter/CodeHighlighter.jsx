import React from 'react';
import clsx from 'clsx';
import './CodeHighlighter.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/code-highlighter/code-highlighter.js'));
}

/**
 * Shows a piece of code in color, with a button that copies it
 *
 * @example
 * ```jsx
 * <CodeHighlighter language="js" code={`const answer = 42;`} />
 * ```
 */
export const CodeHighlighter = React.forwardRef(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const codeHighlighterRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return codeHighlighterRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = codeHighlighterRef.current;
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
      <wa-code-highlighter
        ref={codeHighlighterRef}
        class={clsx('CodeHighlighter', className)}
        {...props}
      >
        {children}
      </wa-code-highlighter>
    );
  }
);

CodeHighlighter.displayName = 'CodeHighlighter';
