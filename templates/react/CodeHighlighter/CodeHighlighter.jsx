import React from 'react';
import clsx from 'clsx';
import './CodeHighlighter.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/code-highlighter/code-highlighter.js'));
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
        {...hostProps(props)}
      >
        {children}
      </wa-code-highlighter>
    );
  }
);

CodeHighlighter.displayName = 'CodeHighlighter';
