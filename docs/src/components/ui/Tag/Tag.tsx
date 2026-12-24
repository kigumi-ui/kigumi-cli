import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/tag/tag.js';
import './Tag.css';
import type { WaRemoveEvent } from '@awesome.me/webawesome-pro/dist/events/remove.js';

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

  /** Alias for with-remove (camelCase) */
  withRemove?: boolean;

  /** Emitted when the remove button is activated. */
  onRemove?: (event: WaRemoveEvent) => void;
}

export interface TagRef {
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const Tag = forwardRef<TagRef, TagProps>(
  ({ children, className, onRemove, withRemove, ...props }, ref) => {
    const passThrough = {
      ...props,
      ...(withRemove !== undefined && { 'with-remove': withRemove }),
    };
    const tagRef = useRef<HTMLElement & {}>(null);

    const setTagRef = useCallback((el: typeof tagRef.current) => {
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
      const el = tagRef.current;
      if (!el) return;

      const handleRemove = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onRemove) onRemove(e as WaRemoveEvent);
      };

      el.addEventListener('wa-remove', handleRemove);

      return () => {
        el.removeEventListener('wa-remove', handleRemove);
      };
    }, [onRemove]);

    return (
      <wa-tag
        ref={setTagRef}
        class={clsx('Tag', className)}
        {...(passThrough as Record<string, unknown>)}
      >
        {children}
      </wa-tag>
    );
  }
);

Tag.displayName = 'Tag';
