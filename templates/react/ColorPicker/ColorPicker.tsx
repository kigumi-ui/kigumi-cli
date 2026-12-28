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
import type WaColorPicker from '@awesome.me/webawesome/dist/components/color-picker/color-picker.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './ColorPicker.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/color-picker/color-picker.js'));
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
 * Color pickers allow the user to select a color
 *
 * @example
 * ```tsx
 * // Basic usage
 * <ColorPicker />
 *
 * // With event handlers
 * <ColorPicker
 *   onChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<ColorPickerRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <ColorPicker ref={ref} />
 * ```
 */
export interface ColorPickerProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onChange'
  | 'onInput'
  | 'onShow'
  | 'onAfterShow'
  | 'onHide'
  | 'onAfterHide'
  | 'onBlur'
  | 'onFocus'
  | 'onInvalid'
  | 'dir'
> {
  /** The current color value */
  value?: string;

  /** Color format */
  format?: 'hex' | 'rgb' | 'hsl' | 'hsv';

  /** Enables opacity slider */
  opacity?: boolean;

  /** Disables the color picker */
  disabled?: boolean;

  /** Makes field mandatory */
  required?: boolean;

  /**
   * Color picker size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Label text */
  label?: string;

  /** Hint text */
  hint?: string;

  /** Form field name */
  name?: string;

  /** Whether the panel is open */
  open?: boolean;

  /** Preferred placement of the color picker panel */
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

  /** Predefined color swatches */
  swatches?: string;

  /** Displays hex values in uppercase */
  uppercase?: boolean;

  /** Hides the format toggle button */
  'without-format-toggle'?: boolean;

  /**
   * Has no effect: wa-color-picker does not declare it
   *
   * @deprecated The color picker has no inline mode, so remove this prop. Removed in the next major.
   */
  inline?: boolean;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Emitted when the color picker's value changes. */
  onChange?: (event: Event) => void;

  /** Emitted when the color picker receives input. */
  onInput?: (event: InputEvent) => void;

  onShow?: (event: WaShowEvent) => void;

  onAfterShow?: (event: WaAfterShowEvent) => void;

  onHide?: (event: WaHideEvent) => void;

  onAfterHide?: (event: WaAfterHideEvent) => void;

  /** Emitted when the color picker loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the color picker receives focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface ColorPickerRef {
  /** Generates a hex string from HSV values. Hue must be 0-360. All other arguments must be 0-100. */
  getHexString: (
    hue: number,
    saturation: number,
    brightness: number,
    alpha?: number
  ) => void;

  /** Sets focus on the color picker. */
  focus: (options?: FocusOptions) => void;

  /** Removes focus from the color picker. */
  blur: () => void;

  /** Returns the current value as a string in the specified format. */
  getFormattedValue: (
    format?: 'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla' | 'hsv' | 'hsva'
  ) => void;

  /** Checks for validity and shows the browser's validation message if the control is invalid. */
  reportValidity: () => void;

  /** Shows the color picker panel. */
  show: () => void;

  /** Hides the color picker panel */
  hide: () => void;

  /** Sets a custom validation message. While the message is set, the form control is invalid and the message is shown
when validity is reported. Pass an empty string to clear it. */
  setCustomValidity: (message: string) => void;

  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (
    state: string | File | FormData | null,
    reason: 'autocomplete' | 'restore'
  ) => void;

  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => void;
  /** Reference to the underlying HTML element */
  element: WaColorPicker | null;
}

export const ColorPicker = forwardRef<ColorPickerRef, ColorPickerProps>(
  (
    {
      children,
      className,
      onChange,
      onInput,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onBlur,
      onFocus,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const colorpickerRef = useRef<WaColorPicker | null>(null);
    const setColorPickerRef = useCallback((el: WaColorPicker | null) => {
      colorpickerRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        getHexString: (
          hue: number,
          saturation: number,
          brightness: number,
          alpha?: number
        ) => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.getHexString === 'function'
          ) {
            colorpickerRef.current.getHexString(
              hue,
              saturation,
              brightness,
              alpha
            );
          }
        },
        focus: (options?: FocusOptions) => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.focus === 'function'
          ) {
            colorpickerRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.blur === 'function'
          ) {
            colorpickerRef.current.blur();
          }
        },
        getFormattedValue: (
          format?:
            'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla' | 'hsv' | 'hsva'
        ) => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.getFormattedValue === 'function'
          ) {
            colorpickerRef.current.getFormattedValue(format);
          }
        },
        reportValidity: () => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.reportValidity === 'function'
          ) {
            colorpickerRef.current.reportValidity();
          }
        },
        show: () => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.show === 'function'
          ) {
            colorpickerRef.current.show();
          }
        },
        hide: () => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.hide === 'function'
          ) {
            colorpickerRef.current.hide();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.setCustomValidity === 'function'
          ) {
            colorpickerRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.formStateRestoreCallback ===
              'function'
          ) {
            colorpickerRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            colorpickerRef.current &&
            typeof colorpickerRef.current.resetValidity === 'function'
          ) {
            colorpickerRef.current.resetValidity();
          }
        },
        get element() {
          return colorpickerRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = colorpickerRef.current;
      if (!el) return;

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleWaShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onShow) onShow(e as WaShowEvent);
      };

      const handleWaAfterShow = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterShow) onAfterShow(e as WaAfterShowEvent);
      };

      const handleWaHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onHide) onHide(e as WaHideEvent);
      };

      const handleWaAfterHide = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onAfterHide) onAfterHide(e as WaAfterHideEvent);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('change', handleChange);
      el.addEventListener('input', handleInput);
      el.addEventListener('wa-show', handleWaShow);
      el.addEventListener('wa-after-show', handleWaAfterShow);
      el.addEventListener('wa-hide', handleWaHide);
      el.addEventListener('wa-after-hide', handleWaAfterHide);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('wa-show', handleWaShow);
        el.removeEventListener('wa-after-show', handleWaAfterShow);
        el.removeEventListener('wa-hide', handleWaHide);
        el.removeEventListener('wa-after-hide', handleWaAfterHide);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [
      onChange,
      onInput,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onBlur,
      onFocus,
      onInvalid,
    ]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = colorpickerRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-color-picker
        ref={setColorPickerRef}
        class={clsx('ColorPicker', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-color-picker>
    );
  }
);

ColorPicker.displayName = 'ColorPicker';
