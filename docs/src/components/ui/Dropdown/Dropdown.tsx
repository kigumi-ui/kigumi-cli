import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/dropdown/dropdown.js';
import './Dropdown.css';
import type { WaAfterHideEvent } from '@awesome.me/webawesome-pro/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome-pro/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome-pro/dist/events/hide.js';
import type { WaSelectEvent } from '@awesome.me/webawesome-pro/dist/events/select.js';
import type { WaShowEvent } from '@awesome.me/webawesome-pro/dist/events/show.js';

/**
 * Dropdowns expose additional content that pops up when the user interacts with a trigger
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Dropdown />
 *
 * // With event handlers
 * <Dropdown
 *   onShow={(e) => console.log(e)} />
 *
 * ```
 */
export interface DropdownProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onShow' | 'onAfterShow' | 'onHide' | 'onAfterHide' | 'onSelect' | 'dir'
> {
  /** Indicates whether the dropdown is open */
  open?: boolean;

  /**
   * Dropdown size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Preferred placement of the dropdown panel */
  placement?:
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'right'
    | 'right-start'
    | 'right-end'
    | 'left'
    | 'left-start'
    | 'left-end';

  /**
   * Has no effect: wa-dropdown does not declare it
   *
   * @deprecated Disable the trigger button instead. Removed in the next major.
   */
  disabled?: boolean;

  /**
   * Has no effect: wa-dropdown does not declare it
   *
   * @deprecated Call preventDefault() on the select event to keep the dropdown open. Removed in the next major.
   */
  'stay-open-on-select'?: boolean;

  /** Distance from the panel to the trigger */
  distance?: number;

  /** Offset along the trigger */
  skidding?: number;

  /**
   * Has no effect: wa-dropdown does not declare it
   *
   * @deprecated The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major.
   */
  hoist?: boolean;

  /** Emitted when the dropdown is about to show. */
  onShow?: (event: WaShowEvent) => void;

  /** Emitted after the dropdown has been shown. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Emitted when the dropdown is about to hide. */
  onHide?: (event: WaHideEvent) => void;

  /** Emitted after the dropdown has been hidden. */
  onAfterHide?: (event: WaAfterHideEvent) => void;

  /** Emitted when an item in the dropdown is selected. */
  onSelect?: (event: WaSelectEvent) => void;
}

export interface DropdownRef {
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const Dropdown = forwardRef<DropdownRef, DropdownProps>(
  (
    {
      children,
      className,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onSelect,
      ...props
    },
    ref
  ) => {
    const dropdownRef = useRef<HTMLElement & {}>(null);

    const setDropdownRef = useCallback((el: typeof dropdownRef.current) => {
      dropdownRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        get element() {
          return dropdownRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      const el = dropdownRef.current;
      if (!el) return;

      const handleShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onShow) onShow(e as WaShowEvent);
      };

      const handleAfterShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterShow) onAfterShow(e as WaAfterShowEvent);
      };

      const handleHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onHide) onHide(e as WaHideEvent);
      };

      const handleAfterHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterHide) onAfterHide(e as WaAfterHideEvent);
      };

      const handleSelect = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSelect) onSelect(e as WaSelectEvent);
      };

      el.addEventListener('wa-show', handleShow);
      el.addEventListener('wa-after-show', handleAfterShow);
      el.addEventListener('wa-hide', handleHide);
      el.addEventListener('wa-after-hide', handleAfterHide);
      el.addEventListener('wa-select', handleSelect);

      return () => {
        el.removeEventListener('wa-show', handleShow);
        el.removeEventListener('wa-after-show', handleAfterShow);
        el.removeEventListener('wa-hide', handleHide);
        el.removeEventListener('wa-after-hide', handleAfterHide);
        el.removeEventListener('wa-select', handleSelect);
      };
    }, [onShow, onAfterShow, onHide, onAfterHide, onSelect]);

    return (
      <wa-dropdown
        ref={setDropdownRef}
        class={clsx('Dropdown', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-dropdown>
    );
  }
);

Dropdown.displayName = 'Dropdown';
