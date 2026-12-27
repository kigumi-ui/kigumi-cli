import React from 'react';
import clsx from 'clsx';
import './Callout.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/callout/callout.js'));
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
 * @typedef {Object} CalloutProps
 * @property {'accent' | 'filled' | 'outlined' | 'plain' | 'filled-outlined'} [appearance] - The callout's visual appearance
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - The callout's size. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {'brand' | 'neutral' | 'success' | 'warning' | 'danger'} [variant] - The callout's theme variant
 * @property {React.ReactNode} [children] - The callout's content
 * @property {string} [className] - Additional CSS classes
 */

export const Callout = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-callout
        ref={ref}
        class={clsx('Callout', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-callout>
    );
  }
);

Callout.displayName = 'Callout';
