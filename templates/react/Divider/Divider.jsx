import React from 'react';
import clsx from 'clsx';
import './Divider.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/divider/divider.js'));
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
 * @typedef {Object} DividerProps
 * @property {'horizontal' | 'vertical'} [orientation] - Sets the divider's orientation
 * @property {'start' | 'center' | 'end'} [label-placement] - Position of the slotted label along the line
 * @property {React.ReactNode} [children] - Optional label shown on the divider
 */

export const Divider = React.forwardRef(
  ({ children, className, orientation, ...props }, ref) => {
    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-divider
        ref={ref}
        class={clsx('Divider', className)}
        orientation={orientation}
        {...hostProps(props)}
      >
        {children}
      </wa-divider>
    );
  }
);

Divider.displayName = 'Divider';
