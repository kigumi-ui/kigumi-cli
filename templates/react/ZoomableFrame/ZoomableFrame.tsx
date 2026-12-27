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
import type WaZoomableFrame from '@awesome.me/webawesome/dist/components/zoomable-frame/zoomable-frame.js';
import './ZoomableFrame.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/zoomable-frame/zoomable-frame.js'));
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
 * Zoomable frames display iframe content with zoom controls
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ZoomableFrame />
 *
 * // With event handlers
 * <ZoomableFrame
 *   onLoad={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<ZoomableFrameRef>(null);
 * <button onClick={() => ref.current?.zoomIn()}>Call Method</button>
 * <ZoomableFrame ref={ref} />
 * ```
 */
export interface ZoomableFrameProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onLoad' | 'onError' | 'dir'
> {
  /** URL of content to display */
  src?: string;

  /** Inline HTML to render */
  srcdoc?: string;

  /** Current zoom level */
  zoom?: number;

  /** Available zoom levels */
  'zoom-levels'?: string;

  /** Enables fullscreen */
  allowfullscreen?: boolean;

  /** Loading behavior */
  loading?: 'eager' | 'lazy';

  /** Hides zoom controls */
  'without-controls'?: boolean;

  /** Disables interaction */
  'without-interaction'?: boolean;

  /** Security restrictions */
  sandbox?: string;

  /** Referrer policy */
  referrerpolicy?: string;

  /** Permissions Policy for the embedded page; read when the frame loads */
  allow?: string;

  /** Frame name that links and forms can target */
  name?: string;

  /** Accessible name describing the framed content */
  label?: string;

  /** Emitted from the internal iframe when it finishes loading. */
  onLoad?: (event: Event) => void;

  /** Emitted from the internal iframe when it fails to load. */
  onError?: (event: Event) => void;
}

export interface ZoomableFrameRef {
  /** Zooms in to the next available zoom level. */
  zoomIn: () => void;

  /** Zooms out to the previous available zoom level. */
  zoomOut: () => void;
  /** Reference to the underlying HTML element */
  element: WaZoomableFrame | null;
}

export const ZoomableFrame = forwardRef<ZoomableFrameRef, ZoomableFrameProps>(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const zoomableframeRef = useRef<WaZoomableFrame | null>(null);
    const setZoomableFrameRef = useCallback((el: WaZoomableFrame | null) => {
      zoomableframeRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        zoomIn: () => {
          if (
            zoomableframeRef.current &&
            typeof zoomableframeRef.current.zoomIn === 'function'
          ) {
            zoomableframeRef.current.zoomIn();
          }
        },
        zoomOut: () => {
          if (
            zoomableframeRef.current &&
            typeof zoomableframeRef.current.zoomOut === 'function'
          ) {
            zoomableframeRef.current.zoomOut();
          }
        },
        get element() {
          return zoomableframeRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = zoomableframeRef.current;
      if (!el) return;

      const handleLoad = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onLoad) onLoad(e);
      };

      const handleError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onError) onError(e);
      };

      el.addEventListener('load', handleLoad);
      el.addEventListener('error', handleError);

      return () => {
        el.removeEventListener('load', handleLoad);
        el.removeEventListener('error', handleError);
      };
    }, [onLoad, onError]);

    return (
      <wa-zoomable-frame
        ref={setZoomableFrameRef}
        class={clsx('ZoomableFrame', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-zoomable-frame>
    );
  }
);

ZoomableFrame.displayName = 'ZoomableFrame';
