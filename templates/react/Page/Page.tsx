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
import type WaPage from '@awesome.me/webawesome/dist/components/page/page.js';
import './Page.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/page/page.js'));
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
 * Pages offer an easy way to scaffold entire page layouts using minimal markup
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Page />
 *
 * // With event handlers
 * <Page />
 *
 * // With ref methods
 * const ref = useRef<PageRef>(null);
 * <button onClick={() => ref.current?.showNavigation()}>Call Method</button>
 * <Page ref={ref} />
 * ```
 */
export interface PageProps extends Omit<HTMLAttributes<HTMLElement>, 'dir'> {
  /** Hide default hamburger button; auto-sets true if custom toggle element present */
  'disable-navigation-toggle'?: boolean;

  /** Viewport width threshold for navigation collapse; accepts numbers (px) or CSS lengths */
  'mobile-breakpoint'?: string;

  /** Navigation drawer position on mobile */
  'navigation-placement'?: 'start' | 'end';

  /** Mobile navigation drawer open state */
  'nav-open'?: boolean;

  /** Current viewport classification relative to breakpoint */
  view?: 'mobile' | 'desktop';

  /** Regions that scroll with the page instead of sticking, separated by spaces: banner, header, subheader, menu, aside */
  'disable-sticky'?: string;

  /** CSP nonce for the injected media-query style tag; falls back to window.litNonce */
  nonce?: string;
}

export interface PageRef {
  /** Shows the mobile navigation drawer */
  showNavigation: () => void;

  /** Hides the mobile navigation drawer */
  hideNavigation: () => void;

  /** Toggles the mobile navigation drawer */
  toggleNavigation: () => void;

  /** @deprecated Work out the visible height from getBoundingClientRect() and window.innerHeight instead. Removed in the next major. */
  visiblePixelsInViewport: (element: HTMLElement | null) => void;
  /** Reference to the underlying HTML element */
  element: WaPage | null;
}

export const Page = forwardRef<PageRef, PageProps>(
  ({ children, className, ...props }, ref) => {
    const pageRef = useRef<WaPage | null>(null);
    const setPageRef = useCallback((el: WaPage | null) => {
      pageRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        showNavigation: () => {
          if (
            pageRef.current &&
            typeof pageRef.current.showNavigation === 'function'
          ) {
            pageRef.current.showNavigation();
          }
        },
        hideNavigation: () => {
          if (
            pageRef.current &&
            typeof pageRef.current.hideNavigation === 'function'
          ) {
            pageRef.current.hideNavigation();
          }
        },
        toggleNavigation: () => {
          if (
            pageRef.current &&
            typeof pageRef.current.toggleNavigation === 'function'
          ) {
            pageRef.current.toggleNavigation();
          }
        },
        visiblePixelsInViewport: (element: HTMLElement | null) => {
          if (
            pageRef.current &&
            typeof pageRef.current.visiblePixelsInViewport === 'function'
          ) {
            pageRef.current.visiblePixelsInViewport(element);
          }
        },
        get element() {
          return pageRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
    }, []);

    return (
      <wa-page
        ref={setPageRef}
        class={clsx('Page', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-page>
    );
  }
);

Page.displayName = 'Page';
