import React from 'react';
import clsx from 'clsx';
import './RichTextEditor.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js'));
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
 * A text field with formatting, links, images and tables, for use in forms
 *
 * @example
 * ```jsx
 * const [text, setText] = useState('<p>Hello</p>');
 *
 * <RichTextEditor
 *   label="Description"
 *   value={text}
 *   onInput={(e) => setText(e.target.value)}
 * />
 * ```
 */
export const RichTextEditor = React.forwardRef(
  (
    {
      children,
      className,
      onInput,
      onSelectionchange,
      onChange,
      onFocus,
      onBlur,
      onInvalid,
      onSelect,
      onSuggestionsError,
      value,
      autocorrect,
      spellcheck,
      'text-colors': textColors,
      'highlight-colors': highlightColors,
      imageProvider,
      embedProvider,
      suggestions,
      ...props
    },
    ref
  ) => {
    const richTextEditorRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        runCommand: (name, options) =>
          richTextEditorRef.current?.runCommand?.(name, options),
        isActive: (name) => richTextEditorRef.current?.isActive?.(name),
        insertHtml: (html) => richTextEditorRef.current?.insertHtml?.(html),
        insertText: (text) => richTextEditorRef.current?.insertText?.(text),
        deleteSelection: () => richTextEditorRef.current?.deleteSelection?.(),
        selectAll: () => richTextEditorRef.current?.selectAll?.(),
        undo: () => richTextEditorRef.current?.undo?.(),
        redo: () => richTextEditorRef.current?.redo?.(),
        getSelection: () => richTextEditorRef.current?.getSelection?.(),
        focus: (options) => richTextEditorRef.current?.focus?.(options),
        blur: () => richTextEditorRef.current?.blur?.(),
        setCustomValidity: (message) =>
          richTextEditorRef.current?.setCustomValidity?.(message),
        get element() {
          return richTextEditorRef.current;
        },
      }),
      []
    );

    React.useEffect(() => {
      ensureLoaded();
      const el = richTextEditorRef.current;
      if (!el) return;

      const handleInput = (e) => {
        if (e.target !== e.currentTarget) return;
        onInput?.(e);
      };
      const handleSelectionchange = (e) => {
        if (e.target !== e.currentTarget) return;
        onSelectionchange?.(e);
      };
      const handleChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onChange?.(e);
      };
      const handleFocus = (e) => {
        if (e.target !== e.currentTarget) return;
        onFocus?.(e);
      };
      const handleBlur = (e) => {
        if (e.target !== e.currentTarget) return;
        onBlur?.(e);
      };
      const handleInvalid = (e) => {
        if (e.target !== e.currentTarget) return;
        onInvalid?.(e);
      };
      const handleSelect = (e) => {
        if (e.target !== e.currentTarget) return;
        onSelect?.(e);
      };
      const handleSuggestionsError = (e) => {
        if (e.target !== e.currentTarget) return;
        onSuggestionsError?.(e);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('selectionchange', handleSelectionchange);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-invalid', handleInvalid);
      el.addEventListener('wa-select', handleSelect);
      el.addEventListener('wa-suggestions-error', handleSuggestionsError);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('selectionchange', handleSelectionchange);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-invalid', handleInvalid);
        el.removeEventListener('wa-select', handleSelect);
        el.removeEventListener('wa-suggestions-error', handleSuggestionsError);
      };
    }, [
      onInput,
      onSelectionchange,
      onChange,
      onFocus,
      onBlur,
      onInvalid,
      onSelect,
      onSuggestionsError,
    ]);

    // React 18 writes `value` as an attribute, which is only the default:
    // set it on the element as well, so the parent's value always shows. Not
    // before the element is registered: there it could hide the real property.
    React.useEffect(() => {
      const el = richTextEditorRef.current;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    React.useEffect(() => {
      const el = richTextEditorRef.current;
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

    // The rest are set on the element itself: no attribute carries a function
    // or a list.
    const textColorsSet = React.useRef(false);
    React.useEffect(() => {
      const el = richTextEditorRef.current;
      if (!el) return;
      if (textColors !== undefined) {
        el.textColors = textColors;
        textColorsSet.current = true;
      } else if (textColorsSet.current) {
        restoreProperty(el, 'textColors');
        textColorsSet.current = false;
      }
    }, [textColors]);

    const highlightColorsSet = React.useRef(false);
    React.useEffect(() => {
      const el = richTextEditorRef.current;
      if (!el) return;
      if (highlightColors !== undefined) {
        el.highlightColors = highlightColors;
        highlightColorsSet.current = true;
      } else if (highlightColorsSet.current) {
        restoreProperty(el, 'highlightColors');
        highlightColorsSet.current = false;
      }
    }, [highlightColors]);

    const imageProviderSet = React.useRef(false);
    React.useEffect(() => {
      const el = richTextEditorRef.current;
      if (!el) return;
      if (imageProvider !== undefined) {
        el.imageProvider = imageProvider;
        imageProviderSet.current = true;
      } else if (imageProviderSet.current) {
        restoreProperty(el, 'imageProvider');
        imageProviderSet.current = false;
      }
    }, [imageProvider]);

    const embedProviderSet = React.useRef(false);
    React.useEffect(() => {
      const el = richTextEditorRef.current;
      if (!el) return;
      if (embedProvider !== undefined) {
        el.embedProvider = embedProvider;
        embedProviderSet.current = true;
      } else if (embedProviderSet.current) {
        restoreProperty(el, 'embedProvider');
        embedProviderSet.current = false;
      }
    }, [embedProvider]);

    const suggestionsSet = React.useRef(false);
    React.useEffect(() => {
      const el = richTextEditorRef.current;
      if (!el) return;
      if (suggestions !== undefined) {
        el.suggestions = suggestions;
        suggestionsSet.current = true;
      } else if (suggestionsSet.current) {
        restoreProperty(el, 'suggestions');
        suggestionsSet.current = false;
      }
    }, [suggestions]);

    return (
      <wa-rich-text-editor
        ref={richTextEditorRef}
        class={clsx('RichTextEditor', className)}
        {...hostProps(props)}
        value={value}
      >
        {children}
      </wa-rich-text-editor>
    );
  }
);

RichTextEditor.displayName = 'RichTextEditor';
