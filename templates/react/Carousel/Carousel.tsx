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
import type WaCarousel from '@awesome.me/webawesome/dist/components/carousel/carousel.js';
import type WaCarouselItem from '@awesome.me/webawesome/dist/components/carousel-item/carousel-item.js';
import type { WaSlideChangeEvent } from '@awesome.me/webawesome/dist/events/slide-change.js';
import './Carousel.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/carousel/carousel.js'));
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
 * Displays an arbitrary number of content slides along a horizontal or vertical axis
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Carousel />
 *
 * // With event handlers
 * <Carousel
 *   onSlideChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<CarouselRef>(null);
 * <button onClick={() => ref.current?.previous()}>Call Method</button>
 * <Carousel ref={ref} />
 * ```
 */
export interface CarouselProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onSlideChange' | 'dir'
> {
  /** Automatically scrolls slides when user isn't interacting */
  autoplay?: boolean;

  /** Milliseconds between automatic scrolls */
  'autoplay-interval'?: number;

  /** Allows infinite navigation in same direction */
  loop?: boolean;

  /** Enables dragging slides with mouse */
  'mouse-dragging'?: boolean;

  /** Shows previous/next buttons */
  navigation?: boolean;

  /** Carousel layout direction */
  orientation?: 'horizontal' | 'vertical';

  /** Shows slide indicator dots */
  pagination?: boolean;

  /** Number of slides to advance per scroll */
  'slides-per-move'?: number;

  /** Number of slides visible at once */
  'slides-per-page'?: number;

  /** Emitted when the active slide changes. */
  onSlideChange?: (event: WaSlideChangeEvent) => void;
}

export interface CarouselRef {
  /** Move the carousel backward by `slides-per-move` slides. */
  previous: (behavior?: ScrollBehavior) => void;

  /** Move the carousel forward by `slides-per-move` slides. */
  next: (behavior?: ScrollBehavior) => void;

  /** Adds a carousel item as the last real slide. */
  addSlide: (slide: WaCarouselItem) => void;

  /** Removes the real slide at the specified index. */
  removeSlide: (index: number) => void;

  /** Scrolls the carousel to the slide specified by `index`. */
  goToSlide: (index: number, behavior?: ScrollBehavior) => void;
  /** Reference to the underlying HTML element */
  element: WaCarousel | null;
}

export const Carousel = forwardRef<CarouselRef, CarouselProps>(
  ({ children, className, onSlideChange, ...props }, ref) => {
    const carouselRef = useRef<WaCarousel | null>(null);
    const setCarouselRef = useCallback((el: WaCarousel | null) => {
      carouselRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        previous: (behavior?: ScrollBehavior) => {
          if (
            carouselRef.current &&
            typeof carouselRef.current.previous === 'function'
          ) {
            carouselRef.current.previous(behavior);
          }
        },
        next: (behavior?: ScrollBehavior) => {
          if (
            carouselRef.current &&
            typeof carouselRef.current.next === 'function'
          ) {
            carouselRef.current.next(behavior);
          }
        },
        addSlide: (slide: WaCarouselItem) => {
          if (
            carouselRef.current &&
            typeof carouselRef.current.addSlide === 'function'
          ) {
            carouselRef.current.addSlide(slide);
          }
        },
        removeSlide: (index: number) => {
          if (
            carouselRef.current &&
            typeof carouselRef.current.removeSlide === 'function'
          ) {
            carouselRef.current.removeSlide(index);
          }
        },
        goToSlide: (index: number, behavior?: ScrollBehavior) => {
          if (
            carouselRef.current &&
            typeof carouselRef.current.goToSlide === 'function'
          ) {
            carouselRef.current.goToSlide(index, behavior);
          }
        },
        get element() {
          return carouselRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = carouselRef.current;
      if (!el) return;

      const handleWaSlideChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSlideChange) onSlideChange(e as WaSlideChangeEvent);
      };

      el.addEventListener('wa-slide-change', handleWaSlideChange);

      return () => {
        el.removeEventListener('wa-slide-change', handleWaSlideChange);
      };
    }, [onSlideChange]);

    return (
      <wa-carousel
        ref={setCarouselRef}
        class={clsx('Carousel', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-carousel>
    );
  }
);

Carousel.displayName = 'Carousel';
