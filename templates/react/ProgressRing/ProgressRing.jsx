import React from 'react';
import clsx from 'clsx';
import './ProgressRing.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/progress-ring/progress-ring.js'));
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

export const ProgressRing = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-progress-ring
        ref={ref}
        class={clsx('ProgressRing', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-progress-ring>
    );
  }
);

ProgressRing.displayName = 'ProgressRing';
