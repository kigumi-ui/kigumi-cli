import React from 'react';
import clsx from 'clsx';
import './Page.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/page/page.js'));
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
 * Pages offer an easy way to scaffold entire page layouts using minimal markup
 *
 * @example
 * ```jsx
 * import { Page } from './components/ui';
 *
 * function App() {
 *   return (
 *     <Page>
 *       <div slot="header">
 *         <h1>My Application</h1>
 *       </div>
 *       <nav slot="navigation">
 *         <a href="/">Home</a>
 *         <a href="/about">About</a>
 *       </nav>
 *       <div>
 *         <h2>Main Content</h2>
 *         <p>Your page content goes here</p>
 *       </div>
 *       <div slot="footer">
 *         <p>&copy; 2026 My Company</p>
 *       </div>
 *     </Page>
 *   );
 * }
 * ```
 */

/**
 * @typedef {Object} PageProps
 * @property {boolean} [disableNavigationToggle] - Controls visibility of default hamburger button
 * @property {string} [mobileBreakpoint] - Viewport width threshold for hiding navigation
 * @property {'start' | 'end'} [navigationPlacement] - Drawer placement location when in mobile viewport
 * @property {boolean} [navOpen] - Controls mobile navigation drawer open/closed state
 * @property {'mobile' | 'desktop'} [view] - Reflects viewport relative to mobile-breakpoint
 * @property {React.ReactNode} [children] - Content of the page
 * @property {string} [className] - Additional CSS classes
 * @property {boolean} [disable-navigation-toggle] - Hide default hamburger button; auto-sets true if custom toggle element present
 * @property {string} [mobile-breakpoint] - Viewport width threshold for navigation collapse; accepts numbers (px) or CSS lengths
 * @property {string} [navigation-placement] - Navigation drawer position on mobile: start | end
 * @property {boolean} [nav-open] - Mobile navigation drawer open state
 * @property {string} [disable-sticky] - Regions that scroll with the page instead of sticking, separated by spaces: banner, header, subheader, menu, aside
 * @property {string} [nonce] - CSP nonce for the injected media-query style tag; falls back to window.litNonce
 */

/**
 * @typedef {Object} PageRef
 * @property {() => void} hideNavigation - Hides the mobile navigation drawer
 * @property {() => void} showNavigation - Shows the mobile navigation drawer
 * @property {() => void} toggleNavigation - Toggles the mobile navigation drawer
 * @property {(element: HTMLElement | null) => number | void} visiblePixelsInViewport - Deprecated: Work out the visible height from getBoundingClientRect() and window.innerHeight instead. Removed in the next major.
 * @property {HTMLElement | null} element - The underlying HTML element
 */

/**
 * @type {React.ForwardRefExoticComponent<PageProps & React.RefAttributes<PageRef>>}
 */
export const Page = React.forwardRef(
  ({ children, className, navOpen, ...props }, ref) => {
    const pageRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        hideNavigation: () => {
          if (
            pageRef.current &&
            typeof pageRef.current.hideNavigation === 'function'
          ) {
            pageRef.current.hideNavigation();
          }
        },
        showNavigation: () => {
          if (
            pageRef.current &&
            typeof pageRef.current.showNavigation === 'function'
          ) {
            pageRef.current.showNavigation();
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
        /** @deprecated Work out the visible height from getBoundingClientRect() and window.innerHeight instead. Removed in the next major. */
        visiblePixelsInViewport: (element) => {
          if (
            pageRef.current &&
            typeof pageRef.current.visiblePixelsInViewport === 'function'
          ) {
            return pageRef.current.visiblePixelsInViewport(element);
          }
        },
        get element() {
          return pageRef.current;
        },
      }),
      []
    );

    // Sync navOpen prop with page element
    React.useEffect(() => {
      ensureLoaded();
      const el = pageRef.current;
      if (!el || navOpen === undefined) return;

      // Sync navOpen prop with element state
      const isNavOpen = el.navOpen ?? false;
      if (navOpen && !isNavOpen) {
        el.showNavigation?.();
      } else if (!navOpen && isNavOpen) {
        el.hideNavigation?.();
      }
    }, [navOpen]);

    return (
      <wa-page
        ref={pageRef}
        class={clsx('Page', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-page>
    );
  }
);

Page.displayName = 'Page';
