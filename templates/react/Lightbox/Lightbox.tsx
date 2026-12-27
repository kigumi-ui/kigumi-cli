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
import type WaLightbox from '@awesome.me/webawesome/dist/components/lightbox/lightbox.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaItemChangeEvent } from '@awesome.me/webawesome/dist/events/item-change.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './Lightbox.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/lightbox/lightbox.js'));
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
 * Shows the images and videos of a gallery one at a time, full screen, with captions and zoom
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Lightbox />
 *
 * // With event handlers
 * <Lightbox
 *   onShow={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<LightboxRef>(null);
 * <button onClick={() => ref.current?.next()}>Call Method</button>
 * <Lightbox ref={ref} />
 * ```
 */
export interface LightboxProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onShow' | 'onAfterShow' | 'onHide' | 'onAfterHide' | 'onItemChange' | 'dir'
> {
  /** Whether the viewer is showing */
  open?: boolean;

  /** Position of the item to show, counted from 0; set it before opening to pick the first one */
  index?: number;

  /** Accessible name of the viewer, such as the name of the gallery */
  label?: string;

  /** Continues with the first item after the last one, and the other way round */
  loop?: boolean;

  /** Adds a row of thumbnails to jump to any item */
  'with-thumbnails'?: boolean;

  /** Leaves out the previous and next buttons; swiping and arrow keys stay available */
  'without-navigation'?: boolean;

  /** Leaves out the position display, such as 3 of 12 */
  'without-counter'?: boolean;

  /** Turns zooming off, including its button */
  'without-zoom'?: boolean;

  /** Emitted when the lightbox opens. Calling `event.preventDefault()` will prevent it from opening. */
  onShow?: (event: WaShowEvent) => void;

  /** Emitted after the lightbox opens and all animations are complete. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Emitted when the lightbox is requested to close. Calling `event.preventDefault()` will prevent the lightbox from closing. You can inspect `event.detail.source` to see which element caused the lightbox to close. If the source is the lightbox's internal dialog, the user has pressed [[Escape]], clicked the backdrop, pulled the media up or down, or the lightbox has been closed programmatically. */
  onHide?: (event: WaHideEvent) => void;

  /** Emitted after the lightbox closes and all animations are complete. */
  onAfterHide?: (event: WaAfterHideEvent) => void;

  /** Emitted when the current item changes. */
  onItemChange?: (event: WaItemChangeEvent) => void;
}

export interface LightboxRef {
  /** Shows the next item. */
  next: () => void;

  /** Shows the previous item. */
  previous: () => void;

  /** Zooms in on the current image. */
  zoomIn: () => void;

  /** Zooms out of the current image. */
  zoomOut: () => void;
  /** Reference to the underlying HTML element */
  element: WaLightbox | null;
}

export const Lightbox = forwardRef<LightboxRef, LightboxProps>(
  (
    {
      children,
      className,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onItemChange,
      ...props
    },
    ref
  ) => {
    const lightboxRef = useRef<WaLightbox | null>(null);
    const setLightboxRef = useCallback((el: WaLightbox | null) => {
      lightboxRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        next: () => {
          if (
            lightboxRef.current &&
            typeof lightboxRef.current.next === 'function'
          ) {
            lightboxRef.current.next();
          }
        },
        previous: () => {
          if (
            lightboxRef.current &&
            typeof lightboxRef.current.previous === 'function'
          ) {
            lightboxRef.current.previous();
          }
        },
        zoomIn: () => {
          if (
            lightboxRef.current &&
            typeof lightboxRef.current.zoomIn === 'function'
          ) {
            lightboxRef.current.zoomIn();
          }
        },
        zoomOut: () => {
          if (
            lightboxRef.current &&
            typeof lightboxRef.current.zoomOut === 'function'
          ) {
            lightboxRef.current.zoomOut();
          }
        },
        get element() {
          return lightboxRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = lightboxRef.current;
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

      const handleWaItemChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onItemChange) onItemChange(e as WaItemChangeEvent);
      };

      el.addEventListener('wa-show', handleWaShow);
      el.addEventListener('wa-after-show', handleWaAfterShow);
      el.addEventListener('wa-hide', handleWaHide);
      el.addEventListener('wa-after-hide', handleWaAfterHide);
      el.addEventListener('wa-item-change', handleWaItemChange);

      return () => {
        el.removeEventListener('wa-show', handleWaShow);
        el.removeEventListener('wa-after-show', handleWaAfterShow);
        el.removeEventListener('wa-hide', handleWaHide);
        el.removeEventListener('wa-after-hide', handleWaAfterHide);
        el.removeEventListener('wa-item-change', handleWaItemChange);
      };
    }, [onShow, onAfterShow, onHide, onAfterHide, onItemChange]);

    return (
      <wa-lightbox
        ref={setLightboxRef}
        class={clsx('Lightbox', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-lightbox>
    );
  }
);

Lightbox.displayName = 'Lightbox';
