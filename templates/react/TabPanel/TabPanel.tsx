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
import type WaTabPanel from '@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js';
import './TabPanel.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tab-panel/tab-panel.js'));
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
 * Tab panels are used inside tab groups to display content for each tab
 *
 * @example
 * ```tsx
 * // Basic usage
 * <TabPanel />
 *
 * // With event handlers
 * <TabPanel />
 *
 * ```
 */
export interface TabPanelProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** The panel name */
  name?: string;

  /** Whether the panel is shown */
  active?: boolean;
}

export interface TabPanelRef {
  /** Reference to the underlying HTML element */
  element: WaTabPanel | null;
}

export const TabPanel = forwardRef<TabPanelRef, TabPanelProps>(
  ({ children, className, ...props }, ref) => {
    const tabpanelRef = useRef<WaTabPanel | null>(null);
    const setTabPanelRef = useCallback((el: WaTabPanel | null) => {
      tabpanelRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return tabpanelRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-tab-panel
        ref={setTabPanelRef}
        class={clsx('TabPanel', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-tab-panel>
    );
  }
);

TabPanel.displayName = 'TabPanel';
