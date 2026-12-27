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
import type WaDrawer from '@awesome.me/webawesome/dist/components/drawer/drawer.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './Drawer.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/drawer/drawer.js'));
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
 * Drawers slide in from a container edge to expose additional options
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Drawer />
 *
 * // With event handlers
 * <Drawer
 *   onShow={(e) => console.log(e)} />
 *
 * ```
 */
export interface DrawerProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onShow' | 'onAfterShow' | 'onHide' | 'onAfterHide' | 'dir'
> {
  /** Indicates whether the drawer is open */
  open?: boolean;

  /** The drawer's label as displayed in the header */
  label?: string;

  /** The direction from which the drawer will open */
  placement?: 'top' | 'end' | 'bottom' | 'start';

  /** Closes the drawer when the user clicks outside of it */
  'light-dismiss'?: boolean;

  /** Removes the header */
  'without-header'?: boolean;

  /** Emitted when the drawer opens. */
  onShow?: (event: WaShowEvent) => void;

  /** Emitted after the drawer opens and all animations are complete. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Emitted when the drawer is requesting to close. Calling `event.preventDefault()` will prevent the drawer from closing. You can inspect `event.detail.source` to see which element caused the drawer to close. If the source is the drawer element itself, the user has pressed [[Escape]] or the drawer has been closed programmatically. Avoid using this unless closing the drawer will result in destructive behavior such as data loss. */
  onHide?: (event: WaHideEvent) => void;

  /** Emitted after the drawer closes and all animations are complete. */
  onAfterHide?: (event: WaAfterHideEvent) => void;
}

export interface DrawerRef {
  /** Reference to the underlying HTML element */
  element: WaDrawer | null;
}

export const Drawer = forwardRef<DrawerRef, DrawerProps>(
  (
    { children, className, onShow, onAfterShow, onHide, onAfterHide, ...props },
    ref
  ) => {
    const drawerRef = useRef<WaDrawer | null>(null);
    const setDrawerRef = useCallback((el: WaDrawer | null) => {
      drawerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return drawerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = drawerRef.current;
      if (!el) return;

      const handleWaShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onShow) onShow(e as WaShowEvent);
      };

      const handleWaAfterShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterShow) onAfterShow(e as WaAfterShowEvent);
      };

      const handleWaHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onHide) onHide(e as WaHideEvent);
      };

      const handleWaAfterHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterHide) onAfterHide(e as WaAfterHideEvent);
      };

      el.addEventListener('wa-show', handleWaShow);
      el.addEventListener('wa-after-show', handleWaAfterShow);
      el.addEventListener('wa-hide', handleWaHide);
      el.addEventListener('wa-after-hide', handleWaAfterHide);

      return () => {
        el.removeEventListener('wa-show', handleWaShow);
        el.removeEventListener('wa-after-show', handleWaAfterShow);
        el.removeEventListener('wa-hide', handleWaHide);
        el.removeEventListener('wa-after-hide', handleWaAfterHide);
      };
    }, [onShow, onAfterShow, onHide, onAfterHide]);

    return (
      <wa-drawer
        ref={setDrawerRef}
        class={clsx('Drawer', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-drawer>
    );
  }
);

Drawer.displayName = 'Drawer';
