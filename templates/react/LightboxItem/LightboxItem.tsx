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
import type WaLightboxItem from '@awesome.me/webawesome/dist/components/lightbox-item/lightbox-item.js';
import './LightboxItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/lightbox-item/lightbox-item.js'));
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
 * One image or video of a lightbox, wrapped around the thumbnail that opens it
 *
 * @example
 * ```tsx
 * // Basic usage
 * <LightboxItem />
 *
 * // With event handlers
 * <LightboxItem />
 *
 * // With ref methods
 * const ref = useRef<LightboxItemRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <LightboxItem ref={ref} />
 * ```
 */
export interface LightboxItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Whether the item is a picture or a video; a video gets a play button on its thumbnail */
  type?: 'image' | 'video';

  /** Address of the full-size file; also where the thumbnail links to without JavaScript */
  src?: string;

  /** Full-size image in several resolutions, written like the srcset of an img */
  srcset?: string;

  /** Display width that goes with srcset; worked out from the viewport and the zoom when left out */
  sizes?: string;

  /** Text alternative for the full-size media; falls back to the thumbnail's own alt */
  alt?: string;

  /** Text shown with the item in the viewer */
  caption?: string;

  /** Address of a small preview, for an item without an img inside */
  thumbnail?: string;

  /** Natural width of the full-size media in pixels; with height it reserves the space before loading */
  width?: number;

  /** Natural height of the full-size media in pixels */
  height?: number;
}

export interface LightboxItemRef {
  /** Sets focus on the item's trigger. */
  focus: (options?: FocusOptions) => void;
  /** Reference to the underlying HTML element */
  element: WaLightboxItem | null;
}

export const LightboxItem = forwardRef<LightboxItemRef, LightboxItemProps>(
  ({ children, className, ...props }, ref) => {
    const lightboxitemRef = useRef<WaLightboxItem | null>(null);
    const setLightboxItemRef = useCallback((el: WaLightboxItem | null) => {
      lightboxitemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options?: FocusOptions) => {
          if (
            lightboxitemRef.current &&
            typeof lightboxitemRef.current.focus === 'function'
          ) {
            lightboxitemRef.current.focus(options);
          }
        },
        get element() {
          return lightboxitemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-lightbox-item
        ref={setLightboxItemRef}
        class={clsx('LightboxItem', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-lightbox-item>
    );
  }
);

LightboxItem.displayName = 'LightboxItem';
