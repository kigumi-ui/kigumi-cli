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
import type WaSlider from '@awesome.me/webawesome/dist/components/slider/slider.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Slider.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/slider/slider.js'));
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
 * Sliders allow the user to select a value within a range
 *
 * @example
 * ```tsx
 * // Basic usage
 * <Slider />
 *
 * // With event handlers
 * <Slider
 *   onChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<SliderRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <Slider ref={ref} />
 * ```
 */
export interface SliderProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onChange' | 'onBlur' | 'onFocus' | 'onInput' | 'onInvalid' | 'dir'
> {
  /** Form field name */
  name?: string;

  /** Current value */
  value?: number;

  /** Accessible label */
  label?: string;

  /** Hint text */
  hint?: string;

  /** Minimum value */
  min?: number;

  /** Maximum value */
  max?: number;

  /** Step increment */
  step?: number;

  /** The orientation of the slider */
  orientation?: 'horizontal' | 'vertical';

  /** Disables the slider */
  disabled?: boolean;

  /** Makes the slider readonly */
  readonly?: boolean;

  /** Converts to a range slider with two thumbs */
  range?: boolean;

  /** Lower thumb of a `range` slider; a form reset returns it here, or to `min` when unset */
  'min-value'?: number;

  /** Upper thumb of a `range` slider; a form reset returns it here, or to `max` when unset */
  'max-value'?: number;

  /** Value the filled part of the track starts from; `min` when unset */
  'indicator-offset'?: number;

  /** Draws markers at each step */
  'with-markers'?: boolean;

  /** Draws a tooltip above the thumb */
  'with-tooltip'?: boolean;

  /** Gap in pixels between the thumb and its tooltip */
  'tooltip-distance'?: number;

  /** Side of the thumb the tooltip appears on */
  'tooltip-placement'?: 'top' | 'right' | 'bottom' | 'left';

  /**
   * Slider size
   *
   * Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
   */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Automatically focuses the slider on page load */
  autofocus?: boolean;

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Turns a value into the text the tooltip shows and screen readers announce, such as "20 °C" for 20; without it, the value appears as a locale-formatted number */
  valueFormatter?: WaSlider['valueFormatter'];

  /** Emitted when an alteration to the control's value is committed by the user. */
  onChange?: (event: Event) => void;

  /** Emitted when the control loses focus. */
  onBlur?: (event: FocusEvent) => void;

  /** Emitted when the control gains focus. */
  onFocus?: (event: FocusEvent) => void;

  /** Emitted when the control receives input. */
  onInput?: (event: InputEvent) => void;

  /** Emitted when the form control has been checked for validity and its constraints aren't satisfied. */
  onInvalid?: (event: WaInvalidEvent) => void;
}

export interface SliderRef {
  /** Sets focus to the slider. */
  focus: () => void;

  /** Removes focus from the slider. */
  blur: () => void;

  /** Decreases the slider's value by `step`. This is a programmatic change, so `input` and `change` events will not be
emitted when this is called. */
  stepDown: () => void;

  /** Increases the slider's value by `step`. This is a programmatic change, so `input` and `change` events will not be
emitted when this is called. */
  stepUp: () => void;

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
  element: WaSlider | null;
}

export const Slider = forwardRef<SliderRef, SliderProps>(
  (
    {
      children,
      className,
      onChange,
      onBlur,
      onFocus,
      onInput,
      onInvalid,
      valueFormatter,
      value,
      ...props
    },
    ref
  ) => {
    const sliderRef = useRef<WaSlider | null>(null);
    const setSliderRef = useCallback((el: WaSlider | null) => {
      sliderRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.focus === 'function'
          ) {
            sliderRef.current.focus();
          }
        },
        blur: () => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.blur === 'function'
          ) {
            sliderRef.current.blur();
          }
        },
        stepDown: () => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.stepDown === 'function'
          ) {
            sliderRef.current.stepDown();
          }
        },
        stepUp: () => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.stepUp === 'function'
          ) {
            sliderRef.current.stepUp();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.setCustomValidity === 'function'
          ) {
            sliderRef.current.setCustomValidity(message);
          }
        },
        formStateRestoreCallback: (
          state: string | File | FormData | null,
          reason: 'autocomplete' | 'restore'
        ) => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.formStateRestoreCallback === 'function'
          ) {
            sliderRef.current.formStateRestoreCallback(state, reason);
          }
        },
        resetValidity: () => {
          if (
            sliderRef.current &&
            typeof sliderRef.current.resetValidity === 'function'
          ) {
            sliderRef.current.resetValidity();
          }
        },
        get element() {
          return sliderRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = sliderRef.current;
      if (!el) return;

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      el.addEventListener('change', handleChange);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('input', handleInput);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onChange, onBlur, onFocus, onInput, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = sliderRef.current as (HTMLElement & { value: number }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    const valueFormatterSet = useRef(false);
    useEffect(() => {
      const el = sliderRef.current;
      if (!el) return;
      if (valueFormatter !== undefined) {
        el.valueFormatter = valueFormatter;
        valueFormatterSet.current = true;
      } else if (valueFormatterSet.current) {
        restoreProperty(el, 'valueFormatter');
        valueFormatterSet.current = false;
      }
    }, [valueFormatter]);

    return (
      <wa-slider
        ref={setSliderRef}
        class={clsx('Slider', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-slider>
    );
  }
);

Slider.displayName = 'Slider';
