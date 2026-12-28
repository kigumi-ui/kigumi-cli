import React from 'react';
import clsx from 'clsx';
import './Combobox.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/combobox/combobox.js'));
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

/**
 * Give a property only JavaScript can set back to the element's own default,
 * after the wrapper set it: before the element registers, the wrapper's value
 * is removed; after that, a new instance holds the default.
 */
function restoreProperty(el, name) {
  if (Object.prototype.hasOwnProperty.call(el, name)) {
    Reflect.deleteProperty(el, name);
  } else if (customElements.get(el.localName)) {
    el[name] = document.createElement(el.localName)[name];
  }
}

/**
 * A select the user can type into to narrow down the options
 */
export const Combobox = React.forwardRef(
  (
    {
      children,
      className,
      onInput,
      onChange,
      onFocus,
      onBlur,
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onClear,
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
    const comboboxRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        reload: () => comboboxRef.current?.reload?.(),
        show: () => comboboxRef.current?.show?.(),
        hide: () => comboboxRef.current?.hide?.(),
        focus: (options) => comboboxRef.current?.focus?.(options),
        blur: () => comboboxRef.current?.blur?.(),
        get element() {
          return comboboxRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = comboboxRef.current;
      if (!el) return;

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        onInput?.(e);
      };
      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onChange?.(e);
      };
      const handleFocus = (e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        onFocus?.(e);
      };
      const handleBlur = (e) => {
        if (e.currentTarget.contains(e.relatedTarget)) return;
        onBlur?.(e);
      };
      const handleShow = (e) => {
        if (e.target !== e.currentTarget) return;
        onShow?.(e);
      };
      const handleAfterShow = (e) => {
        if (e.target !== e.currentTarget) return;
        onAfterShow?.(e);
      };
      const handleHide = (e) => {
        if (e.target !== e.currentTarget) return;
        onHide?.(e);
      };
      const handleAfterHide = (e) => {
        if (e.target !== e.currentTarget) return;
        onAfterHide?.(e);
      };
      const handleClear = (e) => {
        if (e.target !== e.currentTarget) return;
        onClear?.(e);
      };
      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        onInvalid?.(e);
      };
      const handleCreate = (e) => {
        if (e.target !== e.currentTarget) return;
        onCreate?.(e);
      };
      const handleOptionsRequest = (e) => {
        if (e.target !== e.currentTarget) return;
        onOptionsRequest?.(e);
      };
      const handleOptionsError = (e) => {
        if (e.target !== e.currentTarget) return;
        onOptionsError?.(e);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-show', handleShow);
      el.addEventListener('wa-after-show', handleAfterShow);
      el.addEventListener('wa-hide', handleHide);
      el.addEventListener('wa-after-hide', handleAfterHide);
      el.addEventListener('wa-clear', handleClear);
      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('wa-create', handleCreate);
      el.addEventListener('wa-options-request', handleOptionsRequest);
      el.addEventListener('wa-options-error', handleOptionsError);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-show', handleShow);
        el.removeEventListener('wa-after-show', handleAfterShow);
        el.removeEventListener('wa-hide', handleHide);
        el.removeEventListener('wa-after-hide', handleAfterHide);
        el.removeEventListener('wa-clear', handleClear);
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
      onShow,
      onAfterShow,
      onHide,
      onAfterHide,
      onClear,
      onInvalid,
      onCreate,
      onOptionsRequest,
      onOptionsError,
    ]);

    React.useEffect(() => {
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

    // `filter` and `dataSource` have no attribute: they are set on the element itself.
    const filterSet = React.useRef(false);
    React.useEffect(() => {
      const el = comboboxRef.current;
      if (!el) return;
      if (filter !== undefined) {
        el.filter = filter;
        filterSet.current = true;
      } else if (filterSet.current) {
        restoreProperty(el, 'filter');
        filterSet.current = false;
      }
    }, [filter]);

    const dataSourceSet = React.useRef(false);
    React.useEffect(() => {
      const el = comboboxRef.current;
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
        ref={comboboxRef}
        class={clsx('Combobox', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-combobox>
    );
  }
);

Combobox.displayName = 'Combobox';
