import React from 'react';
import clsx from 'clsx';
import './OtpInput.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/otp-input/otp-input.js'));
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
 * OTP inputs collect one-time passcodes, PINs, and other fixed-length codes, one character per segment
 *
 * @example
 * ```jsx
 * // Basic usage
 * <OtpInput label="Verification code" />
 *
 * // With event handlers
 * <OtpInput
 *   label="Code"
 *   onComplete={(e) => console.log('complete')}
 * />
 *
 * // With ref methods
 * const otpRef = React.useRef(null);
 * <button onClick={() => otpRef.current?.clear()}>Clear</button>
 * <OtpInput ref={otpRef} label="Code" />
 * ```
 */
export const OtpInput = React.forwardRef(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onFocus,
      onBlur,
      onComplete,
      onClear,
      onInvalid,
      value,
      ...props
    },
    ref
  ) => {
    const otpinputRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        clear: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.clear === 'function'
          ) {
            otpinputRef.current.clear();
          }
        },
        focus: (options) => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.focus === 'function'
          ) {
            otpinputRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.blur === 'function'
          ) {
            otpinputRef.current.blur();
          }
        },
        select: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.select === 'function'
          ) {
            otpinputRef.current.select();
          }
        },
        setCustomValidity: (message) => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.setCustomValidity === 'function'
          ) {
            otpinputRef.current.setCustomValidity(message);
          }
        },
        /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
        formStateRestoreCallback: (state, reason) => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.formStateRestoreCallback === 'function'
          ) {
            otpinputRef.current.formStateRestoreCallback(state, reason);
          }
        },
        /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
        resetValidity: () => {
          if (
            otpinputRef.current &&
            typeof otpinputRef.current.resetValidity === 'function'
          ) {
            otpinputRef.current.resetValidity();
          }
        },
        get element() {
          return otpinputRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = otpinputRef.current;
      if (!el) return;

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleWaComplete = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onComplete) onComplete(e);
      };

      const handleWaClear = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onClear) onClear(e);
      };

      const handleWaInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-complete', handleWaComplete);
      el.addEventListener('wa-clear', handleWaClear);
      el.addEventListener('wa-invalid', handleWaInvalid);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-complete', handleWaComplete);
        el.removeEventListener('wa-clear', handleWaClear);
        el.removeEventListener('wa-invalid', handleWaInvalid);
      };
    }, [onInput, onChange, onFocus, onBlur, onComplete, onClear, onInvalid]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = otpinputRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-otp-input
        ref={otpinputRef}
        class={clsx('OtpInput', className)}
        {...hostProps({ ...props, value })}
      >
        {children}
      </wa-otp-input>
    );
  }
);

OtpInput.displayName = 'OtpInput';
