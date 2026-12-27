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
import type WaTree from '@awesome.me/webawesome/dist/components/tree/tree.js';
import type { WaSelectionChangeEvent } from '@awesome.me/webawesome/dist/events/selection-change.js';
import './Tree.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tree/tree.js'));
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
 * Trees allow you to display a hierarchical list of selectable tree items
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Tree />
 *
 * // With event handlers
 * <Tree
 *   onSelectionChange={(e) => console.log(e)} />
 *
 * ```
 */
export interface TreeProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onSelectionChange' | 'dir'
> {
  /** Selection behavior */
  selection?: 'single' | 'multiple' | 'leaf' | 'leaf-multiple';

  /** Emitted when a tree item is selected or deselected. */
  onSelectionChange?: (event: WaSelectionChangeEvent) => void;
}

export interface TreeRef {
  /** Reference to the underlying HTML element */
  element: WaTree | null;
}

export const Tree = forwardRef<TreeRef, TreeProps>(
  ({ children, className, onSelectionChange, ...props }, ref) => {
    const treeRef = useRef<WaTree | null>(null);
    const setTreeRef = useCallback((el: WaTree | null) => {
      treeRef.current = el;
    }, []);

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

      const handleWaSelectionChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSelectionChange) onSelectionChange(e as WaSelectionChangeEvent);
      };

      el.addEventListener('wa-selection-change', handleWaSelectionChange);

      return () => {
        el.removeEventListener('wa-selection-change', handleWaSelectionChange);
      };
    }, [onSelectionChange]);

    return (
      <wa-tree
        ref={setTreeRef}
        class={clsx('Tree', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-tree>
    );
  }
);

Tree.displayName = 'Tree';
