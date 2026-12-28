import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import '@awesome.me/webawesome-pro/dist/components/select/select.js';
import './Select.css';
import type { WaAfterHideEvent } from '@awesome.me/webawesome-pro/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome-pro/dist/events/after-show.js';
import type { WaClearEvent } from '@awesome.me/webawesome-pro/dist/events/clear.js';
import type { WaHideEvent } from '@awesome.me/webawesome-pro/dist/events/hide.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome-pro/dist/events/invalid.js';
import type { WaShowEvent } from '@awesome.me/webawesome-pro/dist/events/show.js';

/**
 * Selects allow you to choose items from a menu of predefined options
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Select />
 *
 * // With event handlers
 * <Select
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<SelectRef>(null);
 * <button onClick={() => ref.current?.show()}>Call Method</button>
 * <Select ref={ref} />
 * ```
 */
export interface SelectProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onInput'
  | 'onChange'
  | 'onFocus'
  | 'onBlur'
  | 'onClear'
  | 'onShow'
  | 'onAfterShow'
  | 'onHide'
  | 'onAfterHide'
  | 'onInvalid'
  | 'dir'
> {
  /** Form field name */
  name?: string;

  /** Selected value(s) */
  value?: string;

  /** Visual appearance */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /**
   * Select size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Placeholder text */
  placeholder?: string;

  /** Allows multiple selections */
  multiple?: boolean;

  /** Max visible tags (multiple) */
  'max-options-visible'?: number;

  /** Disables the select */
  disabled?: boolean;

  /** Shows clear button */
  'with-clear'?: boolean;

  /** Whether listbox is open */
  open?: boolean;

  /**
   * Has no effect: wa-select does not declare it
   *
   * @deprecated The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major.
   */
  hoist?: boolean;

  /** Listbox placement */
  placement?: 'top' | 'bottom';

  /** Rounded edges */
  pill?: boolean;

  /** Label text */
  label?: string;

  /** Hint text */
  hint?: string;

  /** Makes selection required */
  required?: boolean;

  /**
   * Has no effect: wa-select does not declare it
   *
   * @deprecated The invalid state follows required and custom-error; style it with the :state(user-invalid) selector. Removed in the next major.
   */
  invalid?: boolean;

  /**
   * Has no effect: wa-select does not declare it
   *
   * @deprecated Use hint instead. Removed in the next major.
   */
  'help-text'?: string;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the control receives input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the control's value changes. */
  onChange?: (event: Event) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the control's value is cleared. */
  onClear?: (event: WaClearEvent) => void;

  /** Emitted when the select's menu opens. */
  onShow?: (event: WaShowEvent) => void;

  /** Emitted after the select's menu opens and all animations are complete. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Emitted when the select's menu closes. */
  onHide?: (event: WaHideEvent) => void;

  /** Emitted after the select's menu closes and all animations are complete. */
  onAfterHide?: (event: WaAfterHideEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface SelectRef {
  /** Shows the listbox. */
  show: () => void;

  /** Hides the listbox. */
  hide: () => void;

  /** Sets focus on the control. */
  focus: (options: FocusOptions) => void;

  /** Removes focus from the control. */
  blur: () => void;
  /** Reference to the underlying HTML element */
  element: HTMLElement | null;
}

export const Select = forwardRef<SelectRef, SelectProps>(
  (
    {
      children,
      className,
      value,
      onInput,
      onChange,
      onFocus,
      onBlur,
      onClear,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onInvalid,
      ...props
    },
    ref
  ) => {
    const selectRef = useRef<
      HTMLElement & {
        show?: () => void;
        hide?: () => void;
        focus?: (options: FocusOptions) => void;
        blur?: () => void;
      }
    >(null);

    const setSelectRef = useCallback((el: typeof selectRef.current) => {
      selectRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        show: () => {
          if (
            selectRef.current &&
            typeof selectRef.current.show === 'function'
          ) {
            selectRef.current.show();
          }
        },
        hide: () => {
          if (
            selectRef.current &&
            typeof selectRef.current.hide === 'function'
          ) {
            selectRef.current.hide();
          }
        },
        focus: (options: FocusOptions) => {
          if (
            selectRef.current &&
            typeof selectRef.current.focus === 'function'
          ) {
            selectRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            selectRef.current &&
            typeof selectRef.current.blur === 'function'
          ) {
            selectRef.current.blur();
          }
        },
        get element() {
          return selectRef.current;
        },
      }),
      []
    );

    // Sync value after wa-select and its wa-option children have fully initialized.
    // WA caches an optionValues Set on first value getter access. If that happens
    // before options register, the cache is empty and filters out every value.
    // We invalidate the cache, set value, then trigger the display update.
    useEffect(() => {
      const el = selectRef.current as HTMLElement & {
        value?: string;
        optionValues?: Set<string>;
        updateComplete?: Promise<boolean>;
        getAllOptions?: () => Array<
          HTMLElement & { updateComplete?: Promise<boolean> }
        >;
        handleValueChange?: () => void;
      };
      if (!el || value === undefined) return;

      const sync = async () => {
        await el.updateComplete;
        const options = el.getAllOptions?.() ?? [];
        await Promise.all(options.map((o) => o.updateComplete));
        el.optionValues = undefined;
        el.value = value;
        el.handleValueChange?.();
      };
      sync();
    }, [value]);

    useEffect(() => {
      const el = selectRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e: Event) => {
        if (
          (e.currentTarget as Node).contains(
            (e as FocusEvent).relatedTarget as Node | null
          )
        )
          return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleBlur = (e: Event) => {
        if (
          (e.currentTarget as Node).contains(
            (e as FocusEvent).relatedTarget as Node | null
          )
        )
          return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleClear = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e as WaClearEvent);
      };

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

      const handleInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-clear', handleClear);
      el.addEventListener('wa-show', handleShow);
      el.addEventListener('wa-after-show', handleAfterShow);
      el.addEventListener('wa-hide', handleHide);
      el.addEventListener('wa-after-hide', handleAfterHide);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-clear', handleClear);
        el.removeEventListener('wa-show', handleShow);
        el.removeEventListener('wa-after-show', handleAfterShow);
        el.removeEventListener('wa-hide', handleHide);
        el.removeEventListener('wa-after-hide', handleAfterHide);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [
      onInput,
      onChange,
      onFocus,
      onBlur,
      onClear,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onInvalid,
    ]);

    return (
      <wa-select
        ref={setSelectRef}
        class={clsx('Select', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-select>
    );
  }
);

Select.displayName = 'Select';
