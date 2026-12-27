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
import type WaAmbiance from '@awesome.me/webawesome/dist/components/ambiance/ambiance.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome/dist/events/load.js';
import './Ambiance.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/ambiance/ambiance.js'));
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
 * Reads the colors of an image inside it, so everything around the image can match it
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
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-ambiance>
    );
  }
);

Ambiance.displayName = 'Ambiance';
