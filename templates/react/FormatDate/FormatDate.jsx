import React from 'react';
import clsx from 'clsx';
import './FormatDate.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/format-date/format-date.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, as React 19 does.
 */
function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || /^(aria|data)-/.test(name)
    )
  );
}

export const FormatDate = React.forwardRef(({ className, ...props }, ref) => {
  React.useEffect(() => {
    ensureLoaded();
  }, []);

  return (
    <wa-format-date
      ref={ref}
      class={clsx('FormatDate', className)}
      {...hostProps(props)}
    />
  );
});

FormatDate.displayName = 'FormatDate';
