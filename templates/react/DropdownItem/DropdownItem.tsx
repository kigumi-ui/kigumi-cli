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
import type WaDropdownItem from '@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js';
import './DropdownItem.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/dropdown-item/dropdown-item.js'));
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
 * Dropdown items are used inside dropdowns to represent individual menu items
 *
 * @example
 * ```tsx
 * // Basic usage
 * <DropdownItem />
 *
 * // With event handlers
 * <DropdownItem
 *   onBlur={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<DropdownItemRef>(null);
 * <button onClick={() => ref.current?.openSubmenu()}>Call Method</button>
 * <DropdownItem ref={ref} />
 * ```
 */
export interface DropdownItemProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onBlur' | 'onFocus' | 'dir'
> {
  /** The type of menu item */
  type?: 'normal' | 'checkbox';

  /** Draws the item in a checked state (checkbox type) */
  checked?: boolean;

  /** A unique value for the menu item */
  value?: string;

  /** Disables the menu item */
  disabled?: boolean;

  /**
   * Has no effect: wa-dropdown-item does not declare it
   *
   * @deprecated Dropdown items have no loading state, so remove this prop. Removed in the next major.
   */
  loading?: boolean;

  /** The dropdown item variant */
  variant?: 'default' | 'danger';

  /** When set, selecting the item navigates to this URL */
  href?: string;

  /** Tells the browser where to open the link (when href is set) */
  target?: '_blank' | '_parent' | '_self' | '_top';

  /** The rel attribute on the underlying link (when href is set) */
  rel?: string;

  /** Download filename (when href is set) */
  download?: string;

  /** Emitted when the dropdown item loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the dropdown item gains focus. */
  onFocus?: (event: FocusEvent) => void;
}

export interface DropdownItemRef {
  /** Opens the submenu. */
  openSubmenu: () => void;

  /** Closes the submenu. */
  closeSubmenu: () => void;
  /** Reference to the underlying HTML element */
  element: WaDropdownItem | null;
}

export const DropdownItem = forwardRef<DropdownItemRef, DropdownItemProps>(
  ({ children, className, onBlur, onFocus, ...props }, ref) => {
    const dropdownitemRef = useRef<WaDropdownItem | null>(null);
    const setDropdownItemRef = useCallback((el: WaDropdownItem | null) => {
      dropdownitemRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        openSubmenu: () => {
          if (
            dropdownitemRef.current &&
            typeof dropdownitemRef.current.openSubmenu === 'function'
          ) {
            dropdownitemRef.current.openSubmenu();
          }
        },
        closeSubmenu: () => {
          if (
            dropdownitemRef.current &&
            typeof dropdownitemRef.current.closeSubmenu === 'function'
          ) {
            dropdownitemRef.current.closeSubmenu();
          }
        },
        get element() {
          return dropdownitemRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = dropdownitemRef.current;
      if (!el) return;

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
      };
    }, [onBlur, onFocus]);

    return (
      <wa-dropdown-item
        ref={setDropdownItemRef}
        class={clsx('DropdownItem', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-dropdown-item>
    );
  }
);

DropdownItem.displayName = 'DropdownItem';
