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
import type WaTimeline from '@awesome.me/webawesome/dist/components/timeline/timeline.js';
import './Timeline.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline/timeline.js'));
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
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-timeline>
    );
  }
);

Timeline.displayName = 'Timeline';
