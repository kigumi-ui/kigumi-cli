import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaTimelineItem from '@awesome.me/webawesome-pro/dist/components/timeline-item/timeline-item.js';
import '@awesome.me/webawesome-pro/dist/components/timeline-item/timeline-item.js';
import './TimelineItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome-pro/dist/components/timeline-item/timeline-item.js'));
}

/**
 * One event of a timeline, with a marker, its content and an optional opposite side
 *
 * @example
 * ```tsx
 * // Basic usage
 * <TimelineItem />
 *
 * // With event handlers
 * <TimelineItem />
 *
 * ```
 */
export interface TimelineItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Semantic color of the marker; add an icon or text, since color alone carries no meaning */
  variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
}

export interface TimelineItemRef {
  /** Reference to the underlying HTML element */
  element: WaTimelineItem | null;
}

export const TimelineItem = forwardRef<TimelineItemRef, TimelineItemProps>(
  ({ children, className, ...props }, ref) => {
    const timelineitemRef = useRef<WaTimelineItem | null>(null);
    const setTimelineItemRef = useCallback((el: WaTimelineItem | null) => {
      timelineitemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return timelineitemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-timeline-item
        ref={setTimelineItemRef}
        class={clsx('TimelineItem', className)}
        {...({ suppressHydrationWarning: true, ...props } as Record<
          string,
          unknown
        >)}
      >
        {children}
      </wa-timeline-item>
    );
  }
);

TimelineItem.displayName = 'TimelineItem';
