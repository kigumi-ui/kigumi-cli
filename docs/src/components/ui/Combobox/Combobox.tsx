import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
import type WaCombobox from '@awesome.me/webawesome-pro/dist/components/combobox/combobox.js';
import '@awesome.me/webawesome-pro/dist/components/combobox/combobox.js';
import './Combobox.css';
import type { WaAfterHideEvent } from '@awesome.me/webawesome-pro/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome-pro/dist/events/after-show.js';
import type { WaClearEvent } from '@awesome.me/webawesome-pro/dist/events/clear.js';
import type { WaCreateEvent } from '@awesome.me/webawesome-pro/dist/events/create.js';
import type { WaHideEvent } from '@awesome.me/webawesome-pro/dist/events/hide.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome-pro/dist/events/invalid.js';
import type { WaOptionsErrorEvent } from '@awesome.me/webawesome-pro/dist/events/options-error.js';
import type { WaOptionsRequestEvent } from '@awesome.me/webawesome-pro/dist/events/options-request.js';
import type { WaShowEvent } from '@awesome.me/webawesome-pro/dist/events/show.js';

/**
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default. Web Awesome reads these by value, not
 * presence, and React would write a DOM property or a bare attribute.
 */
function setEnumeratedAttribute(
  el: Pick<Element, 'setAttribute' | 'removeAttribute'>,
  name: string,
  value: boolean | undefined,
  keywords: { true: string; false: string }
): void {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value ? keywords.true : keywords.false);
}

/**
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty<E extends HTMLElement>(el: E, name: keyof E): void {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = (document.createElement(el.localName) as E)[name];
  }
}

/**
 * A select the user can type into to narrow down the options
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Combobox />
 *
 * // With event handlers
 * <Combobox
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<ComboboxRef>(null);
 * <button onClick={() => ref.current?.show()}>Call Method</button>
 * <Combobox ref={ref} />
 * ```
 */
export interface ComboboxProps extends Omit<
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
  | 'onCreate'
  | 'onOptionsRequest'
  | 'onOptionsError'
  | 'dir'
> {
  /** Allows entering custom values */
  'allow-custom-value'?: boolean;

  /** Allows creating new options not in the list */
  'allow-create'?: boolean;

  /** Visual appearance style */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /** Controls autocapitalization on supported devices */
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';

  /** Turns autocorrect on or off; the browser decides when unset */
  autocorrect?: boolean;

  /** Disables the combobox */
  disabled?: boolean;

  /** Customizes the keyboard's Enter key label */
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

  /** Hint text */
  hint?: string;

  /** Label text */
  label?: string;

  /** Controls virtual keyboard type */
  inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';

  /** Maximum visible options before scrolling */
  'max-options-visible'?: number;

  /** Allows multiple selections */
  multiple?: boolean;

  /** Form field name */
  name?: string;

  /** Whether the listbox is open */
  open?: boolean;

  /** Rounded edges style */
  pill?: boolean;

  /** Placeholder text */
  placeholder?: string;

  /** Selected value(s) */
  value?: string | string[];

  /** Listbox placement */
  placement?: 'top' | 'bottom';

  /** Makes field mandatory */
  required?: boolean;

  /**
   * Combobox size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Turns spell checking on or off; on when unset */
  spellcheck?: boolean;

  /** Shows clear button */
  'with-clear'?: boolean;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Turns off client-side filtering; swap the options yourself on options-request */
  server?: boolean;

  /** Whether an options request is pending; reset it once new options are in */
  loading?: boolean;

  /** Milliseconds of typing pause before options are requested in server mode */
  'filter-debounce'?: number;

  /** Decides which options stay while the user types: gets an option and the typed text, returns true to keep it. Without it, options whose label contains the text stay. Not used in server mode */
  filter?: WaCombobox['filter'];

  /** Loads the options for the typed text, such as from your API: gets { query, signal } and returns { value, label } objects, elements or trusted HTML, directly or as a promise. Pass the same function on every render: a new one loads again while the list is open */
  dataSource?: WaCombobox['dataSource'];

  /** Fires while the user types or picks an option. */
  onInput?: (event: InputEvent) => void;

  /** Fires when the user picks an option, also the one already selected. */
  onChange?: (event: Event) => void;

  /** Fires when the field gets focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Fires when focus leaves the field. */
  onBlur?: (event: FocusEvent) => void;

  /** Fires when the clear button empties the field. */
  onClear?: (event: WaClearEvent) => void;

  /** Fires when the list starts to open. */
  onShow?: (event: WaShowEvent) => void;

  /** Fires once the list is fully open. */
  onAfterShow?: (event: WaAfterShowEvent) => void;

  /** Fires when the list starts to close. */
  onHide?: (event: WaHideEvent) => void;

  /** Fires once the list is fully closed. */
  onAfterHide?: (event: WaAfterHideEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;

  /** Emitted when a new option is created via allow-create. */
  onCreate?: (event: WaCreateEvent) => void;

  /** Server mode: fires when it is time to load options for the typed text. */
  onOptionsRequest?: (event: WaOptionsRequestEvent) => void;

  /** Server mode: fires when `dataSource` throws or rejects. */
  onOptionsError?: (event: WaOptionsErrorEvent) => void;
}

export interface ComboboxRef {
  /** Requests options again in server mode. */
  reload: () => void;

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

export const Combobox = forwardRef<ComboboxRef, ComboboxProps>(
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
      onCreate,
      onOptionsRequest,
      onOptionsError,
      autocorrect,
      spellcheck,
      filter,
      dataSource,
      ...props
    },
    ref
  ) => {
    const comboboxRef = useRef<
      HTMLElement & {
        reload?: () => void;
        show?: () => void;
        hide?: () => void;
        focus?: (options: FocusOptions) => void;
        blur?: () => void;
      }
    >(null);

    const setComboboxRef = useCallback((el: typeof comboboxRef.current) => {
      comboboxRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        reload: () => {
          if (
            comboboxRef.current &&
            typeof comboboxRef.current.reload === 'function'
          ) {
            comboboxRef.current.reload();
          }
        },
        show: () => {
          if (
            comboboxRef.current &&
            typeof comboboxRef.current.show === 'function'
          ) {
            comboboxRef.current.show();
          }
        },
        hide: () => {
          if (
            comboboxRef.current &&
            typeof comboboxRef.current.hide === 'function'
          ) {
            comboboxRef.current.hide();
          }
        },
        focus: (options: FocusOptions) => {
          if (
            comboboxRef.current &&
            typeof comboboxRef.current.focus === 'function'
          ) {
            comboboxRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            comboboxRef.current &&
            typeof comboboxRef.current.blur === 'function'
          ) {
            comboboxRef.current.blur();
          }
        },
        get element() {
          return comboboxRef.current;
        },
      }),
      []
    );

    // Sync value after wa-combobox and its wa-option children have fully initialized.
    // See Select.tsx for detailed explanation of the optionValues cache bug.
    useEffect(() => {
      const el = comboboxRef.current as HTMLElement & {
        value?: string | string[];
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
      const el = comboboxRef.current;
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

      const handleCreate = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onCreate) onCreate(e as WaCreateEvent);
      };

      const handleOptionsRequest = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onOptionsRequest) onOptionsRequest(e as WaOptionsRequestEvent);
      };

      const handleOptionsError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onOptionsError) onOptionsError(e as WaOptionsErrorEvent);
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
      el.addEventListener('wa-create', handleCreate);
      el.addEventListener('wa-options-request', handleOptionsRequest);
      el.addEventListener('wa-options-error', handleOptionsError);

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
        el.removeEventListener('wa-create', handleCreate);
        el.removeEventListener('wa-options-request', handleOptionsRequest);
        el.removeEventListener('wa-options-error', handleOptionsError);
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
      onCreate,
      onOptionsRequest,
      onOptionsError,
    ]);

    useEffect(() => {
      const el = comboboxRef.current;
      if (!el) return;
      setEnumeratedAttribute(el, 'autocorrect', autocorrect, {
        true: 'on',
        false: 'off',
      });
      setEnumeratedAttribute(el, 'spellcheck', spellcheck, {
        true: 'true',
        false: 'false',
      });
    }, [autocorrect, spellcheck]);

    const filterSet = useRef(false);
    useEffect(() => {
      const el = comboboxRef.current as WaCombobox | null;
      if (!el) return;
      if (filter !== undefined) {
        el.filter = filter;
        filterSet.current = true;
      } else if (filterSet.current) {
        restoreProperty(el, 'filter');
        filterSet.current = false;
      }
    }, [filter]);

    const dataSourceSet = useRef(false);
    useEffect(() => {
      const el = comboboxRef.current as WaCombobox | null;
      if (!el) return;
      if (dataSource !== undefined) {
        el.dataSource = dataSource;
        dataSourceSet.current = true;
      } else if (dataSourceSet.current) {
        restoreProperty(el, 'dataSource');
        dataSourceSet.current = false;
      }
    }, [dataSource]);

    return (
      <wa-combobox
        ref={setComboboxRef}
        class={clsx('Combobox', className)}
        {...(props as Record<string, unknown>)}
      >
        {children}
      </wa-combobox>
    );
  }
);

Combobox.displayName = 'Combobox';
