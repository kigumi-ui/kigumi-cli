import React from 'react';
import clsx from 'clsx';
import './TimelineItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/timeline-item/timeline-item.js'));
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
 * One event of a timeline, with a marker, its content and an optional opposite side
 *
 * @example
 * ```jsx
 * <TimelineItem variant="success">
 *   <Icon slot="icon" name="check" />
 *   <span slot="opposite">Monday</span>
 *   Delivered
 * </TimelineItem>
 * ```
 */
export const TimelineItem = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    const timelineItemRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return timelineItemRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-timeline-item
        ref={timelineItemRef}
        class={clsx('TimelineItem', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-timeline-item>
    );
  }
);

TimelineItem.displayName = 'TimelineItem';
