import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  version,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaTreeItem from '@awesome.me/webawesome/dist/components/tree-item/tree-item.js';
import type { WaAfterCollapseEvent } from '@awesome.me/webawesome/dist/events/after-collapse.js';
import type { WaAfterExpandEvent } from '@awesome.me/webawesome/dist/events/after-expand.js';
import type { WaCollapseEvent } from '@awesome.me/webawesome/dist/events/collapse.js';
import type { WaExpandEvent } from '@awesome.me/webawesome/dist/events/expand.js';
import type { WaLazyChangeEvent } from '@awesome.me/webawesome/dist/events/lazy-change.js';
import type { WaLazyLoadEvent } from '@awesome.me/webawesome/dist/events/lazy-load.js';
import './TreeItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tree-item/tree-item.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props: Record<string, unknown>): Record<string, unknown> {
  if (Number.parseInt(version, 10) >= 19) return props;
  return Object.fromEntries(
    Object.entries(props).filter(
      ([name, value]) => value !== false || KEEPS_FALSE.test(name)
    )
  );
}

/**
 * Tree items are used inside trees to represent hierarchical items
 *
 * @example
 * ```tsx
 * // Basic usage
 * <TreeItem />
 *
 * // With event handlers
 * <TreeItem
 *   onExpand={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<TreeItemRef>(null);
 * <button onClick={() => ref.current?.getChildrenItems()}>Call Method</button>
 * <TreeItem ref={ref} />
 * ```
 */
export interface TreeItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onExpand'
  | 'onAfterExpand'
  | 'onCollapse'
  | 'onAfterCollapse'
  | 'onLazyChange'
  | 'onLazyLoad'
  | 'dir'
> {
  /** Expands the item */
  expanded?: boolean;

  /** Selects the item */
  selected?: boolean;

  /** Disables the item */
  disabled?: boolean;

  /** Enables lazy loading */
  lazy?: boolean;

  /** Emitted when the tree item expands. */
  onExpand?: (event: WaExpandEvent) => void;

  /** Emitted after the tree item expands and all animations are complete. */
  onAfterExpand?: (event: WaAfterExpandEvent) => void;

  /** Emitted when the tree item collapses. */
  onCollapse?: (event: WaCollapseEvent) => void;

  /** Emitted after the tree item collapses and all animations are complete. */
  onAfterCollapse?: (event: WaAfterCollapseEvent) => void;

  /** Emitted when the tree item's lazy state changes. */
  onLazyChange?: (event: WaLazyChangeEvent) => void;

  /** Emitted when a lazy item is selected. Use this event to asynchronously load data and append items to the tree before expanding. After appending new items, remove the `lazy` attribute to remove the loading state and update the tree. */
  onLazyLoad?: (event: WaLazyLoadEvent) => void;
}

export interface TreeItemRef {
  /** Gets all the nested tree items in this node. */
  getChildrenItems: (options?: {
    includeDisabled?: boolean;
  }) => WaTreeItem[] | undefined;
  /** Reference to the underlying HTML element */
  element: WaTreeItem | null;
}

export const TreeItem = forwardRef<TreeItemRef, TreeItemProps>(
  (
    {
      children,
      className,
      onExpand,
      onAfterExpand,
      onCollapse,
      onAfterCollapse,
      onLazyChange,
      onLazyLoad,
      ...props
    },
    ref
  ) => {
    const treeitemRef = useRef<WaTreeItem | null>(null);
    const setTreeItemRef = useCallback((el: WaTreeItem | null) => {
      treeitemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        getChildrenItems: (options?: { includeDisabled?: boolean }) => {
          if (
            treeitemRef.current &&
            typeof treeitemRef.current.getChildrenItems === 'function'
          ) {
            return treeitemRef.current.getChildrenItems(options);
          }
          return undefined;
        },
        get element() {
          return treeitemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = treeitemRef.current;
      if (!el) return;

      const handleWaExpand = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onExpand) onExpand(e as WaExpandEvent);
      };

      const handleWaAfterExpand = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterExpand) onAfterExpand(e as WaAfterExpandEvent);
      };

      const handleWaCollapse = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onCollapse) onCollapse(e as WaCollapseEvent);
      };

      const handleWaAfterCollapse = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterCollapse) onAfterCollapse(e as WaAfterCollapseEvent);
      };

      const handleWaLazyChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onLazyChange) onLazyChange(e as WaLazyChangeEvent);
      };

      const handleWaLazyLoad = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onLazyLoad) onLazyLoad(e as WaLazyLoadEvent);
      };

      el.addEventListener('wa-expand', handleWaExpand);
      el.addEventListener('wa-after-expand', handleWaAfterExpand);
      el.addEventListener('wa-collapse', handleWaCollapse);
      el.addEventListener('wa-after-collapse', handleWaAfterCollapse);
      el.addEventListener('wa-lazy-change', handleWaLazyChange);
      el.addEventListener('wa-lazy-load', handleWaLazyLoad);

      return () => {
        el.removeEventListener('wa-expand', handleWaExpand);
        el.removeEventListener('wa-after-expand', handleWaAfterExpand);
        el.removeEventListener('wa-collapse', handleWaCollapse);
        el.removeEventListener('wa-after-collapse', handleWaAfterCollapse);
        el.removeEventListener('wa-lazy-change', handleWaLazyChange);
        el.removeEventListener('wa-lazy-load', handleWaLazyLoad);
      };
    }, [
      onExpand,
      onAfterExpand,
      onCollapse,
      onAfterCollapse,
      onLazyChange,
      onLazyLoad,
    ]);

    return (
      <wa-tree-item
        ref={setTreeItemRef}
        class={clsx('TreeItem', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-tree-item>
    );
  }
);

TreeItem.displayName = 'TreeItem';
