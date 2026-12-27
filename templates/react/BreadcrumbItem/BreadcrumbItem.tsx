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
import type WaBreadcrumbItem from '@awesome.me/webawesome/dist/components/breadcrumb-item/breadcrumb-item.js';
import './BreadcrumbItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/breadcrumb-item/breadcrumb-item.js'));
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
 * Breadcrumb Items are used inside breadcrumbs to represent different links
 *
 * @example
 * ```tsx
 * // Basic usage
 * <BreadcrumbItem />
 *
 * // With event handlers
 * <BreadcrumbItem />
 *
 * ```
 */
export interface BreadcrumbItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'dir'
> {
  /** Optional URL to direct the user to when activated */
  href?: string;

  /** Tells the browser where to open the link */
  target?: '_blank' | '_parent' | '_self' | '_top';

  /** The rel attribute to use on the link */
  rel?: string;
}

export interface BreadcrumbItemRef {
  /** Reference to the underlying HTML element */
  element: WaBreadcrumbItem | null;
}

export const BreadcrumbItem = forwardRef<
  BreadcrumbItemRef,
  BreadcrumbItemProps
>(({ children, className, ...props }, ref) => {
  const breadcrumbitemRef = useRef<WaBreadcrumbItem | null>(null);
  const setBreadcrumbItemRef = useCallback((el: WaBreadcrumbItem | null) => {
    breadcrumbitemRef.current = el;
  }, []);

  useImperativeHandle(
    ref,
    () => ({
      get element() {
        return breadcrumbitemRef.current;
      },
    }),
    []
  );

  useEffect(() => {
    ensureLoaded();
  }, []);

  return (
    <wa-breadcrumb-item
      ref={setBreadcrumbItemRef}
      class={clsx('BreadcrumbItem', className)}
      {...hostProps({ suppressHydrationWarning: true, ...props })}
    >
      {children}
    </wa-breadcrumb-item>
  );
});

BreadcrumbItem.displayName = 'BreadcrumbItem';
