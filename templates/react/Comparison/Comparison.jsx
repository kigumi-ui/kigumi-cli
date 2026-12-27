import React from 'react';
import clsx from 'clsx';
import './Comparison.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/comparison/comparison.js'));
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
 * Compare visual differences between similar content with a sliding panel
 *
 * @example
 * ```jsx
 * <Comparison position={50}>
 *   <img slot="before" src="before.jpg" alt="Before" />
 *   <img slot="after" src="after.jpg" alt="After" />
 * </Comparison>
 * ```
 */
export const Comparison = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-comparison
        ref={ref}
        class={clsx('Comparison', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-comparison>
    );
  }
);

Comparison.displayName = 'Comparison';
