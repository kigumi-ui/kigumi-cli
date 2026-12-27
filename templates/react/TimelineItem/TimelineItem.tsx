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
import type WaTimelineItem from '@awesome.me/webawesome/dist/components/timeline-item/timeline-item.js';
import './TimelineItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline-item/timeline-item.js'));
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
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-timeline-item>
    );
  }
);

TimelineItem.displayName = 'TimelineItem';
