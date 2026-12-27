import React from 'react';
import clsx from 'clsx';
import './Pagination.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/pagination/pagination.js'));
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
 * Pagination splits long lists of content into pages, letting users navigate between them
 *
 * @example
 * ```jsx
 * <Pagination total={237} page-size={10} page={3} label="Search results" />
 * <Pagination total={237} format="compact" with-summary />
 * ```
 */
export const Pagination = React.forwardRef(
  (
    { children, className, onBeforePageChange, onPageChange, ...props },
    ref
  ) => {
    const paginationRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        get element() {
          return paginationRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = paginationRef.current;
      if (!el) return;

      const handleWaBeforePageChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBeforePageChange) onBeforePageChange(e);
      };

      const handleWaPageChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onPageChange) onPageChange(e);
      };

      el.addEventListener('wa-before-page-change', handleWaBeforePageChange);
      el.addEventListener('wa-page-change', handleWaPageChange);

      return () => {
        el.removeEventListener(
          'wa-before-page-change',
          handleWaBeforePageChange
        );
        el.removeEventListener('wa-page-change', handleWaPageChange);
      };
    }, [onBeforePageChange, onPageChange]);

    return (
      <wa-pagination
        ref={paginationRef}
        class={clsx('Pagination', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-pagination>
    );
  }
);

Pagination.displayName = 'Pagination';
