import React from 'react';
import clsx from 'clsx';
import './Scroller.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/scroller/scroller.js'));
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
 * @typedef {Object} ScrollerProps
 * @property {string} [orientation] - Scroll direction: horizontal | vertical
 * @property {boolean} [with-scroll-indicator] - Deprecated: The scroll shadows show by default; set without-shadow to hide them. Removed in the next major.
 * @property {boolean} [without-scrollbar] - Hides the scrollbar
 * @property {boolean} [without-shadow] - Hides shadow indicators
 */

export const Scroller = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-scroller
        ref={ref}
        class={clsx('Scroller', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-scroller>
    );
  }
);

Scroller.displayName = 'Scroller';
