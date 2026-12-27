import React from 'react';
import clsx from 'clsx';
import './Timeline.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline/timeline.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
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
        {...hostProps(props)}
      >
        {children}
      </wa-timeline>
    );
  }
);

Timeline.displayName = 'Timeline';
