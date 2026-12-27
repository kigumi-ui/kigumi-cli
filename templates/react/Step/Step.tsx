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
import type WaStep from '@awesome.me/webawesome/dist/components/step/step.js';
import './Step.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/step/step.js'));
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
 * Steps are the individual stages of a stepper, each with a label and a status
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Step />
 *
 * // With event handlers
 * <Step />
 *
 * ```
 */
export interface StepProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** The step's identifier; the stepper's active and its events use it */
  name?: string;

  /** Marks the step done and shows a checkmark */
  completed?: boolean;

  /** Shows a spinner in place of the step number */
  loading?: boolean;

  /** Makes the step unreachable and non-interactive */
  disabled?: boolean;

  /** Semantic color of the step marker */
  variant?: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

  /** Animates the marker to draw attention to the step */
  attention?: 'none' | 'pulse' | 'bounce';

  /** Whether this is the current step; set by the stepper */
  active?: boolean;
}

export interface StepRef {
  /** Reference to the underlying HTML element */
  element: WaStep | null;
}

export const Step = forwardRef<StepRef, StepProps>(
  ({ children, className, ...props }, ref) => {
    const stepRef = useRef<WaStep | null>(null);
    const setStepRef = useCallback((el: WaStep | null) => {
      stepRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return stepRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-step
        ref={setStepRef}
        class={clsx('Step', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-step>
    );
  }
);

Step.displayName = 'Step';
