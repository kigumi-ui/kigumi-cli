import React, { useRef, useImperativeHandle, useEffect } from 'react';
import clsx from 'clsx';
import './Textarea.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/textarea/textarea.js'));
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
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default. Web Awesome reads these by value, not
 * presence, and React would write a DOM property or a bare attribute.
 *
 * @param {Element} el
 * @param {string} name
 * @param {boolean | undefined} value
 * @param {Object} keywords - the attribute values for true and for false
 * @param {string} keywords.true
 * @param {string} keywords.false
 */
function setEnumeratedAttribute(el, name, value, keywords) {
  if (value === undefined) el.removeAttribute(name);
  else el.setAttribute(name, value ? keywords.true : keywords.false);
}

export const Textarea = React.forwardRef(
  (
    {
      className,
      onInput,
      onChange,
      onInvalid,
      onFocus,
      onBlur,
      autocorrect,
      spellcheck,
      value,
      ...props
    },
    ref
  ) => {
    const textareaRef = useRef(null);

    useImperativeHandle(
      ref,
      () => ({
        focus: (options) => textareaRef.current?.focus?.(options),
        blur: () => textareaRef.current?.blur?.(),
        select: () => textareaRef.current?.select?.(),
        setRangeText: (replacement, start, end, selectMode) =>
          textareaRef.current?.setRangeText?.(
            replacement,
            start,
            end,
            selectMode
          ),
        setSelectionRange: (start, end, direction) =>
          textareaRef.current?.setSelectionRange?.(start, end, direction),
        get element() {
          return textareaRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = textareaRef.current;
      if (!el) return;

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        onInput?.(e);
      };
      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onChange?.(e);
      };
      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        onInvalid?.(e);
      };
      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        onFocus?.(e);
      };
      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        onBlur?.(e);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleInvalid);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
      };
    }, [onInput, onChange, onInvalid, onFocus, onBlur]);

    React.useEffect(() => {
      const el = textareaRef.current;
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

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    useEffect(() => {
      const el = textareaRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    return (
      <wa-textarea
        ref={textareaRef}
        class={clsx('Textarea', className)}
        {...hostProps({ ...props, value })}
      />
    );
  }
);

Textarea.displayName = 'Textarea';
