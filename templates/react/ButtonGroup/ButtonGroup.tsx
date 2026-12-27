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
import type WaButtonGroup from '@awesome.me/webawesome/dist/components/button-group/button-group.js';
import './ButtonGroup.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/button-group/button-group.js'));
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
 * Groups related buttons into organized sections, supporting both horizontal and vertical layouts
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ButtonGroup />
 *
 * // With event handlers
 * <ButtonGroup />
 *
 * ```
 */
export interface ButtonGroupProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** A label to use for the button group. This won't be displayed on the screen, but it will be announced by assistive devices */
  label?: string;

  /** Controls the button group's layout direction */
  orientation?: 'horizontal' | 'vertical';
}

export interface ButtonGroupRef {
  /** Reference to the underlying HTML element */
  element: WaButtonGroup | null;
}

export const ButtonGroup = forwardRef<ButtonGroupRef, ButtonGroupProps>(
  ({ children, className, ...props }, ref) => {
    const buttongroupRef = useRef<WaButtonGroup | null>(null);
    const setButtonGroupRef = useCallback((el: WaButtonGroup | null) => {
      buttongroupRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return buttongroupRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-button-group
        ref={setButtonGroupRef}
        class={clsx('ButtonGroup', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-button-group>
    );
  }
);

ButtonGroup.displayName = 'ButtonGroup';
