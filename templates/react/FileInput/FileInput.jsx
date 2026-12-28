import React from 'react';
import clsx from 'clsx';
import './FileInput.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/file-input/file-input.js'));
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
 * A drop area to choose files from the device for a form
 *
 * @example
 * ```jsx
 * // Basic usage
 * <FileInput label="Upload document" accept=".pdf,.doc" />
 * <FileInput multiple />
 * <FileInput hint="Select up to 5 files" required />
 *
 * // With event handlers
 * <FileInput
 *   label="Upload files"
 *   onChange={(e) => console.log('Files changed')}
 * />
 *
 * // With ref methods
 * const fileInputRef = React.useRef(null);
 * <button onClick={() => fileInputRef.current?.focus()}>Focus</button>
 * <FileInput ref={fileInputRef} label="Upload" />
 * ```
 *
 * @typedef {Object} FileInputProps
 * @property {string} [label] - Accessible label
 * @property {string} [hint] - Descriptive hint text
 * @property {string} [accept] - Accepted file types (MIME types or extensions)
 * @property {string} [capture] - Mobile capture device: user (front) | environment (rear)
 * @property {boolean} [multiple] - Allow multiple file selection
 * @property {'small'|'medium'|'large'|'xs'|'s'|'m'|'l'|'xl'} [size] - Input size. Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l').
 * @property {boolean} [disabled] - Disables the input
 * @property {boolean} [required] - Makes field mandatory
 * @property {string} [name] - The name of the control, submitted with form data
 * @property {string} [custom-error] - Custom validation message; the control is invalid while it is set
 * @property {function} [onBlur] - Event fired when input loses focus
 * @property {function} [onFocus] - Event fired when input gains focus
 * @property {function} [onInput] - Fires when the user picks, drops or removes a file
 * @property {function} [onChange] - Fires when the list of files is different
 * @property {function} [onInvalid] - Called when validation fails
 */

export const FileInput = React.forwardRef(
  (
    {
      children,
      className,
      onBlur,
      onFocus,
      onInput,
      onChange,
      onInvalid,
      ...props
    },
    ref
  ) => {
    const fileInputRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        focus: () => {
          if (
            fileInputRef.current &&
            typeof fileInputRef.current.focus === 'function'
          ) {
            fileInputRef.current.focus();
          }
        },
        blur: () => {
          if (
            fileInputRef.current &&
            typeof fileInputRef.current.blur === 'function'
          ) {
            fileInputRef.current.blur();
          }
        },
        get element() {
          return fileInputRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = fileInputRef.current;
      if (!el) return;

      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e);
      };

      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e);
      };

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e);
      };

      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e);
      };

      el.addEventListener('focusout', handleBlur);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('input', handleInput);
      el.addEventListener('change', handleChange);
      el.addEventListener('wa-invalid', handleInvalid);

      return () => {
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('input', handleInput);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('wa-invalid', handleInvalid);
      };
    }, [onBlur, onFocus, onInput, onChange, onInvalid]);

    return (
      <wa-file-input
        ref={fileInputRef}
        class={clsx('FileInput', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-file-input>
    );
  }
);

FileInput.displayName = 'FileInput';
