import React from 'react';
import clsx from 'clsx';
import './SplitPanel.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/split-panel/split-panel.js'));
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

export const SplitPanel = React.forwardRef(
  ({ children, className, onReposition, ...props }, ref) => {
    const panelRef = React.useRef(null);

    React.useEffect(() => {
      ensureLoaded();
      const el = panelRef.current;
      if (!el) return;

      const handleReposition = (e) => {
        if (e.target !== e.currentTarget) return;
        onReposition?.(e);
      };
      el.addEventListener('wa-reposition', handleReposition);

      return () => {
        el.removeEventListener('wa-reposition', handleReposition);
      };
    }, [onReposition]);

    return (
      <wa-split-panel
        ref={(node) => {
          panelRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        class={clsx('SplitPanel', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-split-panel>
    );
  }
);

SplitPanel.displayName = 'SplitPanel';
