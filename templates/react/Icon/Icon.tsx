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
import type WaIcon from '@awesome.me/webawesome/dist/components/icon/icon.js';
import type { WaErrorEvent } from '@awesome.me/webawesome/dist/events/error.js';
import type { WaLoadEvent } from '@awesome.me/webawesome/dist/events/load.js';
import './Icon.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/icon/icon.js'));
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
 * Icons are symbols that can be used to represent various options within an application
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Icon />
 *
 * // With event handlers
 * <Icon
 *   onLoad={(e) => console.log(e)} />
 *
 * ```
 */
export interface IconProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onLoad' | 'onError' | 'dir'
> {
  /** The name of the icon to draw */
  name?: string;

  /** The name of a registered custom icon library */
  library?: string;

  /** An external URL of an SVG file */
  src?: string;

  /** An alternate description for assistive devices */
  label?: string;

  /** The family of icons (classic, brands, sharp, duotone, sharp-duotone) */
  family?: string;

  /** The icon's variant (thin, light, regular, solid) */
  variant?: string;

  /** Controls how the icon is sized within its canvas */
  canvas?: 'fixed' | 'auto' | 'square' | 'roomy';

  /**
   * Sets the width to match the cropped SVG viewBox
   *
   * @deprecated Set canvas="auto" instead.
   */
  'auto-width'?: boolean;

  /** Swaps the opacity of duotone icons */
  'swap-opacity'?: boolean;

  /** Rotate the icon by this many degrees */
  rotate?: number;

  /** Flip the icon horizontally, vertically, or both */
  flip?: 'horizontal' | 'vertical' | 'both';

  /** The name of a built-in animation to apply */
  animation?: string;

  /** Emitted when the icon has loaded. When using `spriteSheet: true` this will not emit. */
  onLoad?: (event: WaLoadEvent) => void;

  /** Emitted when the icon fails to load due to an error. When using `spriteSheet: true` this will not emit. */
  onError?: (event: WaErrorEvent) => void;
}

export interface IconRef {
  /** Reference to the underlying HTML element */
  element: WaIcon | null;
}

export const Icon = forwardRef<IconRef, IconProps>(
  ({ children, className, onLoad, onError, ...props }, ref) => {
    const iconRef = useRef<WaIcon | null>(null);
    const setIconRef = useCallback((el: WaIcon | null) => {
      iconRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return iconRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = iconRef.current;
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
      <wa-icon
        ref={setIconRef}
        class={clsx('Icon', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-icon>
    );
  }
);

Icon.displayName = 'Icon';
