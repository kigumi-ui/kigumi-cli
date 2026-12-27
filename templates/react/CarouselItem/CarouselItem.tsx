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
import type WaCarouselItem from '@awesome.me/webawesome/dist/components/carousel-item/carousel-item.js';
import './CarouselItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/carousel-item/carousel-item.js'));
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
 * Represents an individual slide within a carousel component
 *
 * @example
 * ```tsx
 * // Basic usage
 * <CarouselItem />
 *
 * // With event handlers
 * <CarouselItem />
 *
 * ```
 */
export type CarouselItemProps = Omit<HTMLAttributes<HTMLElement>, 'dir'>;

export interface CarouselItemRef {
  /** Reference to the underlying HTML element */
  element: WaCarouselItem | null;
}

export const CarouselItem = forwardRef<CarouselItemRef, CarouselItemProps>(
  ({ children, className, ...props }, ref) => {
    const carouselitemRef = useRef<WaCarouselItem | null>(null);
    const setCarouselItemRef = useCallback((el: WaCarouselItem | null) => {
      carouselitemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return carouselitemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-carousel-item
        ref={setCarouselItemRef}
        class={clsx('CarouselItem', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-carousel-item>
    );
  }
);

CarouselItem.displayName = 'CarouselItem';
