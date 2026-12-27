import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaAmbiance from '@awesome.me/webawesome-pro/dist/components/ambiance/ambiance.js';
import '@awesome.me/webawesome-pro/dist/components/ambiance/ambiance.js';
import type { WaErrorEvent } from '@awesome.me/webawesome-pro/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome-pro/dist/events/load.js';
import './Ambiance.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome-pro/dist/components/ambiance/ambiance.js'));
}

/**
 * Takes colors from an image inside it and hands them to its content as CSS custom properties
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Ambiance />
 *
 * // With event handlers
 * <Ambiance
 *   onLoad={(e) => console.log(e)} />
 *
 * ```
 */
export interface AmbianceProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onLoad' | 'onError' | 'dir'
> {
  /** Set to brand to give brand components, links and focus rings inside the image's accent color */
  recolor?: 'brand';

  /** Emitted each time colors are extracted from the image. */
  onLoad?: (event: WaLoadEvent) => void;

  /** Emitted when the image fails to load or its pixels can't be read. */
  onError?: (event: WaErrorEvent) => void;
}

export interface AmbianceRef {
  /** Reference to the underlying HTML element */
  element: WaAmbiance | null;
}

export const Ambiance = forwardRef<AmbianceRef, AmbianceProps>(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const ambianceRef = useRef<WaAmbiance | null>(null);
    const setAmbianceRef = useCallback((el: WaAmbiance | null) => {
      ambianceRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return ambianceRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = ambianceRef.current;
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
      <wa-ambiance
        ref={setAmbianceRef}
        class={clsx('Ambiance', className)}
        {...({ suppressHydrationWarning: true, ...props } as Record<
          string,
          unknown
        >)}
      >
        {children}
      </wa-ambiance>
    );
  }
);

Ambiance.displayName = 'Ambiance';
