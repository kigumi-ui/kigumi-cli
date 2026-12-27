import React from 'react';
import clsx from 'clsx';
import './CarouselItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/carousel-item/carousel-item.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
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
 * ```jsx
 * <Carousel>
 *   <CarouselItem>
 *     <img src="slide1.jpg" alt="Slide 1" />
 *   </CarouselItem>
 * </Carousel>
 * ```
 */
export const CarouselItem = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-carousel-item
        ref={ref}
        class={clsx('CarouselItem', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-carousel-item>
    );
  }
);

CarouselItem.displayName = 'CarouselItem';
