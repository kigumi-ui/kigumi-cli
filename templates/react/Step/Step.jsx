import React from 'react';
import clsx from 'clsx';
import './Step.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/step/step.js'));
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
 * Steps are the individual stages of a stepper, each with a label and a status
 *
 * @example
 * ```jsx
 * <Step name="payment" variant="warning" attention="pulse">
 *   Payment
 *   <span slot="description">Card declined, try again</span>
 * </Step>
 * ```
 */
export const Step = React.forwardRef(
  ({ children, className, ...props }, ref) => {
    const stepRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return stepRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-step
        ref={stepRef}
        class={clsx('Step', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-step>
    );
  }
);

Step.displayName = 'Step';
