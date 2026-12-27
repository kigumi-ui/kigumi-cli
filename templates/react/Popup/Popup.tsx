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
import type WaPopup from '@awesome.me/webawesome/dist/components/popup/popup.js';
import type { WaRepositionEvent } from '@awesome.me/webawesome/dist/events/reposition.js';
import './Popup.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/popup/popup.js'));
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
 * Popup is a utility component for positioning elements relative to an anchor
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Popup />
 *
 * // With event handlers
 * <Popup
 *   onReposition={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<PopupRef>(null);
 * <button onClick={() => ref.current?.reposition()}>Call Method</button>
 * <Popup ref={ref} />
 * ```
 */
export interface PopupProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onReposition' | 'dir'
> {
  /** Activates the positioning logic */
  active?: boolean;

  /** Anchor element ID or reference */
  anchor?: string;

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
   * Has no effect: wa-popup does not declare it
   *
   * @deprecated The popup renders in the top layer and picks its own positioning strategy, so remove this prop. Removed in the next major.
   */
  strategy?: 'absolute' | 'fixed';

  /** Distance from anchor */
  distance?: number;

  /** Offset along anchor */
  skidding?: number;

  /** Shows an arrow */
  arrow?: boolean;

  /** Arrow position */
  'arrow-placement'?: 'start' | 'end' | 'center' | 'anchor';

  /** Arrow edge padding */
  'arrow-padding'?: number;

  /** Area flip, shift and auto-size keep the popup inside: the viewport, or the anchor's scrolling ancestors */
  boundary?: 'viewport' | 'scroll';

  /** Flips when constrained */
  flip?: boolean;

  /** Fallback placements */
  'flip-fallback-placements'?: string;

  /** Fallback strategy */
  'flip-fallback-strategy'?: 'best-fit' | 'initial';

  /** Flip boundary padding */
  'flip-padding'?: number;

  /** Shifts to stay visible */
  shift?: boolean;

  /** Shift boundary padding */
  'shift-padding'?: number;

  /** Auto-resize behavior */
  'auto-size'?: 'horizontal' | 'vertical' | 'both';

  /** Syncs dimensions with anchor */
  sync?: 'width' | 'height' | 'both';

  /** Auto-size boundary padding */
  'auto-size-padding'?: number;

  /** Covers the gap between anchor and popup with an invisible element, so the pointer can cross it without leaving either */
  'hover-bridge'?: boolean;

  /** Emitted when the popup is repositioned. This event can fire a lot, so avoid putting expensive operations in your listener or consider debouncing it. */
  onReposition?: (event: WaRepositionEvent) => void;
}

export interface PopupRef {
  /** Forces the popup to recalculate and reposition itself. */
  reposition: () => void;
  /** Reference to the underlying HTML element */
  element: WaPopup | null;
}

export const Popup = forwardRef<PopupRef, PopupProps>(
  ({ children, className, onReposition, ...props }, ref) => {
    const popupRef = useRef<WaPopup | null>(null);
    const setPopupRef = useCallback((el: WaPopup | null) => {
      popupRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        reposition: () => {
          if (
            popupRef.current &&
            typeof popupRef.current.reposition === 'function'
          ) {
            popupRef.current.reposition();
          }
        },
        get element() {
          return popupRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = popupRef.current;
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
      <wa-popup
        ref={setPopupRef}
        class={clsx('Popup', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-popup>
    );
  }
);

Popup.displayName = 'Popup';
