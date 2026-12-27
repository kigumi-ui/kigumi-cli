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
import type WaSplitPanel from '@awesome.me/webawesome/dist/components/split-panel/split-panel.js';
import type { WaRepositionEvent } from '@awesome.me/webawesome/dist/events/reposition.js';
import './SplitPanel.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/split-panel/split-panel.js'));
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
 * Split panels display two adjacent panels with a divider for resizing
 *
 * @example
 * ```tsx
 * // Basic usage
 * <SplitPanel />
 *
 * // With event handlers
 * <SplitPanel
 *   onReposition={(e) => console.log(e)} />
 *
 * ```
 */
export interface SplitPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onReposition' | 'dir'
> {
  /** Divider position (%) */
  position?: number;

  /** Divider position (px) */
  'position-in-pixels'?: number;

  /** Panel orientation */
  orientation?: 'horizontal' | 'vertical';

  /** Primary panel */
  primary?: 'start' | 'end';

  /** Disables resizing */
  disabled?: boolean;

  /** Snap points */
  snap?: string;

  /** Snap threshold (px) */
  'snap-threshold'?: number;

  /** Emitted when the divider's position changes. */
  onReposition?: (event: WaRepositionEvent) => void;
}

export interface SplitPanelRef {
  /** Reference to the underlying HTML element */
  element: WaSplitPanel | null;
}

export const SplitPanel = forwardRef<SplitPanelRef, SplitPanelProps>(
  ({ children, className, onReposition, ...props }, ref) => {
    const splitpanelRef = useRef<WaSplitPanel | null>(null);
    const setSplitPanelRef = useCallback((el: WaSplitPanel | null) => {
      splitpanelRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return splitpanelRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = splitpanelRef.current;
      if (!el) return;

      const handleWaReposition = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onReposition) onReposition(e as WaRepositionEvent);
      };

      el.addEventListener('wa-reposition', handleWaReposition);

      return () => {
        el.removeEventListener('wa-reposition', handleWaReposition);
      };
    }, [onReposition]);

    return (
      <wa-split-panel
        ref={setSplitPanelRef}
        class={clsx('SplitPanel', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-split-panel>
    );
  }
);

SplitPanel.displayName = 'SplitPanel';
