import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaTimeline from '@awesome.me/webawesome-pro/dist/components/timeline/timeline.js';
import '@awesome.me/webawesome-pro/dist/components/timeline/timeline.js';
import './Timeline.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome-pro/dist/components/timeline/timeline.js'));
}

/**
 * Lists events in the order they happened, along a line
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Timeline />
 *
 * // With event handlers
 * <Timeline />
 *
 * ```
 */
export interface TimelineProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Direction of the line; auto runs in a row where the items fit and in a column where they do not */
  orientation?: 'horizontal' | 'vertical' | 'auto';

  /** Side of the content the markers are on; alternate switches from item to item. Column layout only */
  'marker-placement'?: 'start' | 'end' | 'alternate';

  /** Puts the marker at the first line of its item or at the middle of it. Column layout only */
  'marker-alignment'?: 'start' | 'center';

  /** Accessible name of the timeline; worth setting when a page has several */
  label?: string;
}

export interface TimelineRef {
  /** Reference to the underlying HTML element */
  element: WaTimeline | null;
}

export const Timeline = forwardRef<TimelineRef, TimelineProps>(
  ({ children, className, ...props }, ref) => {
    const timelineRef = useRef<WaTimeline | null>(null);
    const setTimelineRef = useCallback((el: WaTimeline | null) => {
      timelineRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return timelineRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-timeline
        ref={setTimelineRef}
        class={clsx('Timeline', className)}
        {...({ suppressHydrationWarning: true, ...props } as Record<
          string,
          unknown
        >)}
      >
        {children}
      </wa-timeline>
    );
  }
);

Timeline.displayName = 'Timeline';
