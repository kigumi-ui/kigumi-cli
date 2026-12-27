import React, { useRef, useImperativeHandle, useEffect } from 'react';
import clsx from 'clsx';
import './Tree.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tree/tree.js'));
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

export const Tree = React.forwardRef(
  ({ children, className, onSelectionChange, ...props }, ref) => {
    const treeRef = useRef(null);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return treeRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = treeRef.current;
      if (!el) return;

      const handleSelectionChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onSelectionChange?.(e);
      };

      el.addEventListener('wa-selection-change', handleSelectionChange);

      return () => {
        el.removeEventListener('wa-selection-change', handleSelectionChange);
      };
    }, [onSelectionChange]);

    return (
      <wa-tree
        ref={treeRef}
        class={clsx('Tree', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-tree>
    );
  }
);

Tree.displayName = 'Tree';
