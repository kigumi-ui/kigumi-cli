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
import type WaDivider from '@awesome.me/webawesome/dist/components/divider/divider.js';
import './Divider.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/divider/divider.js'));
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
 * Dividers are used to visually separate content
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Divider />
 *
 * // With event handlers
 * <Divider />
 *
 * ```
 */
export interface DividerProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** Divider orientation */
  orientation?: 'horizontal' | 'vertical';

  /** Position of the slotted label along the line */
  'label-placement'?: 'start' | 'center' | 'end';
}

export interface DividerRef {
  /** Reference to the underlying HTML element */
  element: WaDivider | null;
}

export const Divider = forwardRef<DividerRef, DividerProps>(
  ({ children, className, ...props }, ref) => {
    const dividerRef = useRef<WaDivider | null>(null);
    const setDividerRef = useCallback((el: WaDivider | null) => {
      dividerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return dividerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-divider
        ref={setDividerRef}
        class={clsx('Divider', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-divider>
    );
  }
);

Divider.displayName = 'Divider';
