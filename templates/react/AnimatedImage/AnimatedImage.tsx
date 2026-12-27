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
import type WaAnimatedImage from '@awesome.me/webawesome/dist/components/animated-image/animated-image.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome/dist/events/load.js';
import './AnimatedImage.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/animated-image/animated-image.js'));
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
 * A component for displaying animated GIFs and WEBPs that play and pause on interaction
 *
 * @example
 * ```tsx
 * // Basic usage
 * <AnimatedImage />
 *
 * // With event handlers
 * <AnimatedImage
 *   onLoad={(e) => console.log(e)} />
 *
 * ```
 */
export interface AnimatedImageProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onLoad' | 'onError' | 'dir'
> {
  /** The path to the image to load */
  src: string;

  /** A description of the image used by assistive devices */
  alt: string;

  /** Plays the animation. When this attribute is removed, the animation will pause */
  play?: boolean;

  /** Emitted when the image loads successfully. */
  onLoad?: (event: WaLoadEvent) => void;

  /** Emitted when the image fails to load. */
  onError?: (event: WaErrorEvent) => void;
}

export interface AnimatedImageRef {
  /** Reference to the underlying HTML element */
  element: WaAnimatedImage | null;
}

export const AnimatedImage = forwardRef<AnimatedImageRef, AnimatedImageProps>(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const animatedimageRef = useRef<WaAnimatedImage | null>(null);
    const setAnimatedImageRef = useCallback((el: WaAnimatedImage | null) => {
      animatedimageRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return animatedimageRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = animatedimageRef.current;
      if (!el) return;

      const handleWaLoad = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onLoad) onLoad(e as WaLoadEvent);
      };

      const handleWaError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onError) onError(e as WaErrorEvent);
      };

      el.addEventListener('wa-load', handleWaLoad);
      el.addEventListener('wa-error', handleWaError);

      return () => {
        el.removeEventListener('wa-load', handleWaLoad);
        el.removeEventListener('wa-error', handleWaError);
      };
    }, [onLoad, onError]);

    return (
      <wa-animated-image
        ref={setAnimatedImageRef}
        class={clsx('AnimatedImage', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-animated-image>
    );
  }
);

AnimatedImage.displayName = 'AnimatedImage';
