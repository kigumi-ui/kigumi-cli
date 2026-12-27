import React, { useRef, useImperativeHandle, useEffect } from 'react';
import clsx from 'clsx';
import './TreeItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tree-item/tree-item.js'));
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

export const TreeItem = React.forwardRef(
  (
    {
      children,
      className,
      onCollapse,
      onAfterCollapse,
      onExpand,
      onAfterExpand,
      onLazyChange,
      onLazyLoad,
      ...props
    },
    ref
  ) => {
    const treeItemRef = useRef(null);

    useImperativeHandle(
      ref,
      () => ({
        getChildrenItems: (options) =>
          treeItemRef.current?.getChildrenItems?.(options) ?? [],
        get element() {
          return treeItemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = treeItemRef.current;
      if (!el) return;

      const handleCollapse = (e) => {
        if (e.target !== e.currentTarget) return;
        onCollapse?.(e);
      };
      const handleAfterCollapse = (e) => {
        if (e.target !== e.currentTarget) return;
        onAfterCollapse?.(e);
      };
      const handleExpand = (e) => {
        if (e.target !== e.currentTarget) return;
        onExpand?.(e);
      };
      const handleAfterExpand = (e) => {
        if (e.target !== e.currentTarget) return;
        onAfterExpand?.(e);
      };
      const handleLazyChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onLazyChange?.(e);
      };
      const handleLazyLoad = (e) => {
        if (e.target !== e.currentTarget) return;
        onLazyLoad?.(e);
      };

      el.addEventListener('wa-collapse', handleCollapse);
      el.addEventListener('wa-after-collapse', handleAfterCollapse);
      el.addEventListener('wa-expand', handleExpand);
      el.addEventListener('wa-after-expand', handleAfterExpand);
      el.addEventListener('wa-lazy-change', handleLazyChange);
      el.addEventListener('wa-lazy-load', handleLazyLoad);

      return () => {
        el.removeEventListener('wa-collapse', handleCollapse);
        el.removeEventListener('wa-after-collapse', handleAfterCollapse);
        el.removeEventListener('wa-expand', handleExpand);
        el.removeEventListener('wa-after-expand', handleAfterExpand);
        el.removeEventListener('wa-lazy-change', handleLazyChange);
        el.removeEventListener('wa-lazy-load', handleLazyLoad);
      };
    }, [
      onCollapse,
      onAfterCollapse,
      onExpand,
      onAfterExpand,
      onLazyChange,
      onLazyLoad,
    ]);

    return (
      <wa-tree-item
        ref={treeItemRef}
        class={clsx('TreeItem', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-tree-item>
    );
  }
);

TreeItem.displayName = 'TreeItem';
