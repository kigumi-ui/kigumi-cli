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
import type WaBreadcrumb from '@awesome.me/webawesome/dist/components/breadcrumb/breadcrumb.js';
import './Breadcrumb.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/breadcrumb/breadcrumb.js'));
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
 * Breadcrumbs provide a group of links so users can easily navigate a website hierarchy
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Breadcrumb />
 *
 * // With event handlers
 * <Breadcrumb />
 *
 * ```
 */
export interface BreadcrumbProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** The label to use for the breadcrumb control for assistive devices */
  label?: string;
}

export interface BreadcrumbRef {
  /** Reference to the underlying HTML element */
  element: WaBreadcrumb | null;
}

export const Breadcrumb = forwardRef<BreadcrumbRef, BreadcrumbProps>(
  ({ children, className, ...props }, ref) => {
    const breadcrumbRef = useRef<WaBreadcrumb | null>(null);
    const setBreadcrumbRef = useCallback((el: WaBreadcrumb | null) => {
      breadcrumbRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return breadcrumbRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-breadcrumb
        ref={setBreadcrumbRef}
        class={clsx('Breadcrumb', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-breadcrumb>
    );
  }
);

Breadcrumb.displayName = 'Breadcrumb';
