import React from 'react';
import clsx from 'clsx';
import './DropdownItem.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js'));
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
 * @typedef {Object} DropdownItemRef
 * @property {() => void} openSubmenu
 * @property {() => void} closeSubmenu
 * @property {HTMLElement | null} element
 */

/**
 * @typedef {Object} DropdownItemProps
 * @property {string} [type] - The type of menu item: normal | checkbox
 * @property {boolean} [checked] - Draws the item in a checked state (checkbox type)
 * @property {string} [value] - A unique value for the menu item
 * @property {boolean} [disabled] - Disables the menu item
 * @property {boolean} [loading] - Deprecated: Dropdown items have no loading state, so remove this prop. Removed in the next major.
 * @property {string} [variant] - The dropdown item variant: default | danger
 * @property {string} [href] - When set, selecting the item navigates to this URL
 * @property {string} [target] - Tells the browser where to open the link (when href is set): _blank | _parent | _self | _top
 * @property {string} [rel] - The rel attribute on the underlying link (when href is set)
 * @property {string} [download] - Download filename (when href is set)
 */

export const DropdownItem = React.forwardRef(
  ({ children, className, onBlur, onFocus, ...props }, ref) => {
    const itemRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        openSubmenu: () => itemRef.current?.openSubmenu?.(),
        closeSubmenu: () => itemRef.current?.closeSubmenu?.(),
        get element() {
          return itemRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = itemRef.current;
      if (!el) return;

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      el.addEventListener('blur', handleBlur);
      el.addEventListener('focus', handleFocus);

      return () => {
        el.removeEventListener('blur', handleBlur);
        el.removeEventListener('focus', handleFocus);
      };
    }, [onBlur, onFocus]);

    return (
      <wa-dropdown-item
        ref={itemRef}
        class={clsx('DropdownItem', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-dropdown-item>
    );
  }
);

DropdownItem.displayName = 'DropdownItem';
