import React from 'react';
import clsx from 'clsx';
import './FormatBytes.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/format-bytes/format-bytes.js'));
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
 * @typedef {Object} FormatBytesProps
 * @property {number} value - The number to format in bytes
 * @property {'byte' | 'bit'} [unit] - The type of unit to display
 * @property {'long' | 'short' | 'narrow'} [display] - Determines how to display the result
 * @property {string} [lang] - The locale to use when formatting
 */

export const FormatBytes = React.forwardRef(({ className, ...props }, ref) => {
  React.useEffect(() => {
    ensureLoaded();
  }, []);

  return (
    <wa-format-bytes
      ref={ref}
      class={clsx('FormatBytes', className)}
      {...hostProps(props)}
    />
  );
});

FormatBytes.displayName = 'FormatBytes';
