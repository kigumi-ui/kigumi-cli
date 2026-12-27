import React from 'react';
import clsx from 'clsx';
import './Include.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/include/include.js'));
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

export const Include = React.forwardRef(
  ({ className, onLoad, onIncludeError, ...props }, ref) => {
    const includeRef = React.useRef(null);

    React.useEffect(() => {
      ensureLoaded();
      const el = includeRef.current;
      if (!el) return;

      const handleLoad = (e) => {
        if (e.target !== e.currentTarget) return;
        onLoad?.(e);
      };
      const handleError = (e) => {
        if (e.target !== e.currentTarget) return;
        onIncludeError?.(e);
      };

      el.addEventListener('wa-load', handleLoad);
      el.addEventListener('wa-include-error', handleError);

      return () => {
        el.removeEventListener('wa-load', handleLoad);
        el.removeEventListener('wa-include-error', handleError);
      };
    }, [onLoad, onIncludeError]);

    return (
      <wa-include
        ref={(node) => {
          includeRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        class={clsx('Include', className)}
        {...hostProps(props)}
      />
    );
  }
);

Include.displayName = 'Include';
