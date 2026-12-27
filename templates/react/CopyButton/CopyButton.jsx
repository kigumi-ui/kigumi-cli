import React from 'react';
import clsx from 'clsx';
import './CopyButton.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/copy-button/copy-button.js'));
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
 * Copies text data to the clipboard when clicked
 *
 * @example
 * ```jsx
 * <CopyButton value="Text to copy" />
 * <CopyButton from=".code-block" copy-label="Copy code" />
 * ```
 */
export const CopyButton = React.forwardRef(
  ({ children, className, onCopy, onError, ...props }, ref) => {
    const internalRef = React.useRef(null);
    const elementRef = ref || internalRef;

    React.useEffect(() => {
      ensureLoaded();
      const el = elementRef.current;
      if (!el) return;

      const handleCopy = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onCopy) onCopy(e);
      };

      const handleError = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onError) onError(e);
      };

      el.addEventListener('wa-copy', handleCopy);
      el.addEventListener('wa-error', handleError);

      return () => {
        el.removeEventListener('wa-copy', handleCopy);
        el.removeEventListener('wa-error', handleError);
      };
    }, [elementRef, onCopy, onError]);

    return (
      <wa-copy-button
        ref={elementRef}
        class={clsx('CopyButton', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-copy-button>
    );
  }
);

CopyButton.displayName = 'CopyButton';
