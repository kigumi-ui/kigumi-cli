import React from 'react';
import clsx from 'clsx';
import './Timeline.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline/timeline.js'));
}

/**
 * Lists events in the order they happened, along a line
 *
 * @example
 * ```jsx
 * <Timeline label="Order history">
 *   <TimelineItem variant="success">
 *     <span slot="opposite">Monday</span>
 *     Delivered
 *   </TimelineItem>
 *   <TimelineItem>Shipped</TimelineItem>
 * </Timeline>
 * ```
 */
export const Timeline = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    const timelineRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return timelineRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-timeline
        ref={timelineRef}
        class={clsx('Timeline', className)}
        {...props}
      >
        {children}
      </wa-timeline>
    );
  }
);

Timeline.displayName = 'Timeline';
