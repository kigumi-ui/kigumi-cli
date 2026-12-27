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
import type WaPopover from '@awesome.me/webawesome/dist/components/popover/popover.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './Popover.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/popover/popover.js'));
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
 * Popovers display additional content when users interact with a trigger element
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Popover />
 *
 * // With event handlers
 * <Popover
 *   onShow={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<PopoverRef>(null);
 * <button onClick={() => ref.current?.show()}>Call Method</button>
 * <Popover ref={ref} />
 * ```
 */
export interface PopoverProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onShow' | 'onAfterShow' | 'onHide' | 'onAfterHide' | 'dir'
> {
  /** Indicates whether the popover is open */
  open?: boolean;

  /**
   * Has no effect: wa-popover does not declare it
   *
   * @deprecated Disable the element the for attribute names instead. Removed in the next major.
   */
  disabled?: boolean;

  /** Preferred placement */
  placement?:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'left'
    | 'left-start'
    | 'left-end';

  /**
   * Has no effect: wa-popover does not declare it
   *
   * @deprecated The popover opens on a click on the element the for attribute names, and no prop changes that, so remove this one. Removed in the next major.
   */
  trigger?: string;

  /** Distance from trigger */
  distance?: number;

  /** Offset along trigger */
  skidding?: number;

  /**
   * Has no effect: wa-popover does not declare it
   *
   * @deprecated The arrow shows by default; set without-arrow to hide it. Removed in the next major.
   */
  'with-arrow'?: boolean;

  /** Hides the arrow */
  'without-arrow'?: boolean;

  /** The ID of the element the popover is anchored to */
  for?: string;

  /** Emitted when the popover begins to show. Canceling this event will stop the popover from showing. */
  onShow?: (event: WaShowEvent) => void;

  /** Emitted after the popover has shown and all animations are complete. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Emitted when the popover begins to hide. Canceling this event will stop the popover from hiding. */
  onHide?: (event: WaHideEvent) => void;

  /** Emitted after the popover has hidden and all animations are complete. */
  onAfterHide?: (event: WaAfterHideEvent) => void;
}

export interface PopoverRef {
  /** Shows the popover. */
  show: () => void;

  /** Hides the popover. */
  hide: () => void;
  /** Reference to the underlying HTML element */
  element: WaPopover | null;
}

export const Popover = forwardRef<PopoverRef, PopoverProps>(
  (
    { children, className, onShow, onAfterShow, onHide, onAfterHide, ...props },
    ref
  ) => {
    const popoverRef = useRef<WaPopover | null>(null);
    const setPopoverRef = useCallback((el: WaPopover | null) => {
      popoverRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        show: () => {
          if (
            popoverRef.current &&
            typeof popoverRef.current.show === 'function'
          ) {
            popoverRef.current.show();
          }
        },
        hide: () => {
          if (
            popoverRef.current &&
            typeof popoverRef.current.hide === 'function'
          ) {
            popoverRef.current.hide();
          }
        },
        get element() {
          return popoverRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = popoverRef.current;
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
      <wa-popover
        ref={setPopoverRef}
        class={clsx('Popover', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-popover>
    );
  }
);

Popover.displayName = 'Popover';
