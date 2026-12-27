import React from 'react';
import clsx from 'clsx';
import './TabGroup.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tab-group/tab-group.js'));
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

export const TabGroup = React.forwardRef(
  ({ children, className, onTabShow, onTabHide, ...props }, ref) => {
    const groupRef = React.useRef(null);

    React.useEffect(() => {
      ensureLoaded();
      const el = groupRef.current;
      if (!el) return;

      const handleTabShow = (e) => {
        if (e.target !== e.currentTarget) return;
        onTabShow?.(e);
      };
      const handleTabHide = (e) => {
        if (e.target !== e.currentTarget) return;
        onTabHide?.(e);
      };

      el.addEventListener('wa-tab-show', handleTabShow);
      el.addEventListener('wa-tab-hide', handleTabHide);

      return () => {
        el.removeEventListener('wa-tab-show', handleTabShow);
        el.removeEventListener('wa-tab-hide', handleTabHide);
      };
    }, [onTabShow, onTabHide]);

    return (
      <wa-tab-group
        ref={(node) => {
          groupRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) ref.current = node;
        }}
        class={clsx('TabGroup', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-tab-group>
    );
  }
);

TabGroup.displayName = 'TabGroup';
