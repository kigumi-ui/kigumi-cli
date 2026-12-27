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
import type WaTag from '@awesome.me/webawesome/dist/components/tag/tag.js';
import type { WaRemoveEvent } from '@awesome.me/webawesome/dist/events/remove.js';
import './Tag.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/tag/tag.js'));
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
 * Tags are used as labels to organize things or indicate selections
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Tag />
 *
 * // With event handlers
 * <Tag
 *   onRemove={(e) => console.log(e)} />
 *
 * ```
 */
export interface TagProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onRemove' | 'dir'
> {
  /** Visual appearance */
  appearance?: 'accent' | 'filled' | 'outlined' | 'filled-outlined';

  /** Rounded edges */
  pill?: boolean;

  /**
   * Tag size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Theme variant */
  variant?: 'brand' | 'neutral' | 'success' | 'warning' | 'danger';

  /** Shows remove button */
  'with-remove'?: boolean;

  /** Emitted when the remove button is activated. */
  onRemove?: (event: WaRemoveEvent) => void;
}

export interface TagRef {
  /** Reference to the underlying HTML element */
  element: WaTag | null;
}

export const Tag = forwardRef<TagRef, TagProps>(
  ({ children, className, onRemove, ...props }, ref) => {
    const tagRef = useRef<WaTag | null>(null);
    const setTagRef = useCallback((el: WaTag | null) => {
      tagRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return tagRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = tagRef.current;
      if (!el) return;

      const handleWaRemove = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onRemove) onRemove(e as WaRemoveEvent);
      };

      el.addEventListener('wa-remove', handleWaRemove);

      return () => {
        el.removeEventListener('wa-remove', handleWaRemove);
      };
    }, [onRemove]);

    return (
      <wa-tag
        ref={setTagRef}
        class={clsx('Tag', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-tag>
    );
  }
);

Tag.displayName = 'Tag';
