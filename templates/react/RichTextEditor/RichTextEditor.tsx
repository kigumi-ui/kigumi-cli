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
import type WaRichTextEditor from '@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js';
import type { RichTextEditorCommandOptions } from '@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js';
import type { WaSuggestionsErrorEvent } from '@awesome.me/webawesome/dist/events/suggestions-error.js';
import './RichTextEditor.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js'));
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
 * Write a boolean as the keyword an enumerated attribute expects ("on"/"off",
 * "true"/"false"), or remove the attribute when the prop is unset so the
 * element keeps its own default.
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
 * A text field with formatting, links, images and tables, for use in forms
 *
 * @example
 * ```tsx
 * // Basic usage
 * <RichTextEditor />
 *
 * // With event handlers
 * <RichTextEditor
 *   onInput={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<RichTextEditorRef>(null);
 * <button onClick={() => ref.current?.deleteSelection()}>Call Method</button>
 * <RichTextEditor ref={ref} />
 * ```
 */
export interface RichTextEditorProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onInput'
  | 'onSelectionchange'
  | 'onChange'
  | 'onFocus'
  | 'onBlur'
  | 'onInvalid'
  | 'onSelect'
  | 'onSuggestionsError'
  | 'dir'
> {
  /** Name the content is submitted under in a form */
  name?: string;

  /** Content, as HTML or as Markdown depending on format */
  value?: string;

  /** Language of the value, in and out */
  format?: 'html' | 'markdown';

  /** Visible name of the field; use the label slot for markup */
  label?: string;

  /** Help text below the field; use the hint slot for markup */
  hint?: string;

  /** Text shown while there is no content */
  placeholder?: string;

  /** Size of the control */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';

  /** Fill and border of the box */
  appearance?: 'filled' | 'outlined' | 'filled-outlined';

  /** Turns the editor off */
  disabled?: boolean;

  /** Shows the content but lets nobody change it */
  readonly?: boolean;

  /** The form cannot be submitted while the editor is empty */
  required?: boolean;

  /** Shortest text that passes validation, in characters; formatting is not counted */
  minlength?: number;

  /** Longest text that passes validation, in characters. A check, not a lock: longer text stays and is reported on submit */
  maxlength?: number;

  /** Adds a counter under the field, counting down once maxlength is set */
  'with-count'?: boolean;

  /** Buttons to show, such as "bold italic | link", in the order you name them. A | sets groups apart, and actions is the place for your own buttons. No toolbar with "" */
  toolbar?: string;

  /** Edge the toolbar is on */
  'toolbar-placement'?: 'top' | 'bottom';

  /** Icon library the buttons take their icons from */
  'icon-library'?: string;

  /** What authors must not use, such as "image table": no button, no shortcut, and nothing of it left in saved or pasted content */
  'disabled-features'?: string;

  /** Which of h1 to h6 authors can choose, such as "2 3"; none with "" */
  'heading-levels'?: string;

  /** Your own text colors instead of the built-in ones, such as "#0053c0; #a62424" or [{ color: "#0053c0", label: "Ocean" }]; none with "" */
  'text-colors'?: WaRichTextEditor['textColors'];

  /** Your own marker colors, written like text-colors */
  'highlight-colors'?: WaRichTextEditor['highlightColors'];

  /** Where links made in the editor open, such as _blank */
  'link-target'?: string;

  /** Value for rel on links made in the editor */
  'link-rel'?: string;

  /** Keeps straight quotes, three dots and double hyphens as typed */
  'without-smart-punctuation'?: boolean;

  /** Stops typed Markdown, such as # and a space, from turning into formatting */
  'without-markdown-shortcuts'?: boolean;

  /** Leaves typed web addresses as plain text */
  'without-autolink'?: boolean;

  /** Capital letters the virtual keyboard adds on its own */
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';

  /** Turns the correction of typing errors by the browser on or off */
  autocorrect?: boolean;

  /** Label of the Enter key on a virtual keyboard */
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';

  /** Turns spell checking on or off; on when unset */
  spellcheck?: boolean;

  /** Virtual keyboard to show */
  inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';

  /** Custom validation message; the control is invalid while it is set */
  'custom-error'?: string;

  /** Your upload: it receives a picture the author added and resolves to its address, as text or { src, alt }. The image button runs it without a file, so you can open your media library; null adds nothing. Unless set, pictures are stored in the value itself */
  imageProvider?: WaRichTextEditor['imageProvider'];

  /** Your rules for embeds: it receives what the author typed and resolves to the address to show, as text or { src, title, width, height }. null turns the embed down, undefined applies the built-in rules */
  embedProvider?: WaRichTextEditor['embedProvider'];

  /** Menus that open while typing, such as mentions: each has a trigger character, a dataSource that returns the matches, and optionally a formatter for a row */
  suggestions?: WaRichTextEditor['suggestions'];

  onInput?: (event: InputEvent) => void;

  onSelectionchange?: (event: Event) => void;

  onChange?: (event: Event) => void;

  onFocus?: (event: FocusEvent) => void;

  onBlur?: (event: FocusEvent) => void;

  onInvalid?: (event: WaInvalidEvent) => void;

  onSelect?: (event: WaSelectEvent) => void;

  onSuggestionsError?: (event: WaSuggestionsErrorEvent) => void;
}

export interface RichTextEditorRef {
  runCommand: (
    name: string,
    options?: RichTextEditorCommandOptions
  ) => boolean | undefined;

  isActive: (name: string) => boolean | undefined;

  insertHtml: (html: string) => void;

  insertText: (text: string) => void;

  deleteSelection: () => void;

  selectAll: () => void;

  undo: () => boolean | undefined;

  redo: () => boolean | undefined;

  getSelection: () => { from: number; to: number; empty: boolean } | undefined;

  focus: (options?: FocusOptions) => void;

  blur: () => void;

  setCustomValidity: (message: string) => void;
  /** Reference to the underlying HTML element */
  element: WaRichTextEditor | null;
}

export const RichTextEditor = forwardRef<
  RichTextEditorRef,
  RichTextEditorProps
>(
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
      autocorrect,
      spellcheck,
      'text-colors': textColors,
      'highlight-colors': highlightColors,
      imageProvider,
      embedProvider,
      suggestions,
      value,
      ...props
    },
    ref
  ) => {
    const richtexteditorRef = useRef<WaRichTextEditor | null>(null);
    const setRichTextEditorRef = useCallback((el: WaRichTextEditor | null) => {
      richtexteditorRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        runCommand: (name: string, options?: RichTextEditorCommandOptions) => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.runCommand === 'function'
          ) {
            return richtexteditorRef.current.runCommand(name, options);
          }
          return undefined;
        },
        isActive: (name: string) => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.isActive === 'function'
          ) {
            return richtexteditorRef.current.isActive(name);
          }
          return undefined;
        },
        insertHtml: (html: string) => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.insertHtml === 'function'
          ) {
            richtexteditorRef.current.insertHtml(html);
          }
        },
        insertText: (text: string) => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.insertText === 'function'
          ) {
            richtexteditorRef.current.insertText(text);
          }
        },
        deleteSelection: () => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.deleteSelection === 'function'
          ) {
            richtexteditorRef.current.deleteSelection();
          }
        },
        selectAll: () => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.selectAll === 'function'
          ) {
            richtexteditorRef.current.selectAll();
          }
        },
        undo: () => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.undo === 'function'
          ) {
            return richtexteditorRef.current.undo();
          }
          return undefined;
        },
        redo: () => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.redo === 'function'
          ) {
            return richtexteditorRef.current.redo();
          }
          return undefined;
        },
        getSelection: () => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.getSelection === 'function'
          ) {
            return richtexteditorRef.current.getSelection();
          }
          return undefined;
        },
        focus: (options?: FocusOptions) => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.focus === 'function'
          ) {
            richtexteditorRef.current.focus(options);
          }
        },
        blur: () => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.blur === 'function'
          ) {
            richtexteditorRef.current.blur();
          }
        },
        setCustomValidity: (message: string) => {
          if (
            richtexteditorRef.current &&
            typeof richtexteditorRef.current.setCustomValidity === 'function'
          ) {
            richtexteditorRef.current.setCustomValidity(message);
          }
        },
        get element() {
          return richtexteditorRef.current;
        },
      }),
      []
    );

    useEffect(() => {
      ensureLoaded();
      const el = richtexteditorRef.current;
      if (!el) return;

      const handleInput = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInput) onInput(e as InputEvent);
      };

      const handleSelectionchange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSelectionchange) onSelectionchange(e);
      };

      const handleChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onChange) onChange(e);
      };

      const handleFocus = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFocus) onFocus(e as FocusEvent);
      };

      const handleBlur = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onBlur) onBlur(e as FocusEvent);
      };

      const handleWaInvalid = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onInvalid) onInvalid(e as WaInvalidEvent);
      };

      const handleWaSelect = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSelect) onSelect(e as WaSelectEvent);
      };

      const handleWaSuggestionsError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSuggestionsError)
          onSuggestionsError(e as WaSuggestionsErrorEvent);
      };

      el.addEventListener('input', handleInput);
      el.addEventListener('selectionchange', handleSelectionchange);
      el.addEventListener('change', handleChange);
      el.addEventListener('focusin', handleFocus);
      el.addEventListener('focusout', handleBlur);
      el.addEventListener('wa-invalid', handleWaInvalid);
      el.addEventListener('wa-select', handleWaSelect);
      el.addEventListener('wa-suggestions-error', handleWaSuggestionsError);

      return () => {
        el.removeEventListener('input', handleInput);
        el.removeEventListener('selectionchange', handleSelectionchange);
        el.removeEventListener('change', handleChange);
        el.removeEventListener('focusin', handleFocus);
        el.removeEventListener('focusout', handleBlur);
        el.removeEventListener('wa-invalid', handleWaInvalid);
        el.removeEventListener('wa-select', handleWaSelect);
        el.removeEventListener(
          'wa-suggestions-error',
          handleWaSuggestionsError
        );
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
    useEffect(() => {
      const el = richtexteditorRef.current as
        (HTMLElement & { value: string }) | null;
      if (el && 'value' in el && value != null && el.value !== value)
        el.value = value;
    }, [value]);

    useEffect(() => {
      const el = richtexteditorRef.current;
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

    const textColorsSet = useRef(false);
    useEffect(() => {
      const el = richtexteditorRef.current;
      if (!el) return;
      if (textColors !== undefined) {
        el.textColors = textColors;
        textColorsSet.current = true;
      } else if (textColorsSet.current) {
        restoreProperty(el, 'textColors');
        textColorsSet.current = false;
      }
    }, [textColors]);

    const highlightColorsSet = useRef(false);
    useEffect(() => {
      const el = richtexteditorRef.current;
      if (!el) return;
      if (highlightColors !== undefined) {
        el.highlightColors = highlightColors;
        highlightColorsSet.current = true;
      } else if (highlightColorsSet.current) {
        restoreProperty(el, 'highlightColors');
        highlightColorsSet.current = false;
      }
    }, [highlightColors]);

    const imageProviderSet = useRef(false);
    useEffect(() => {
      const el = richtexteditorRef.current;
      if (!el) return;
      if (imageProvider !== undefined) {
        el.imageProvider = imageProvider;
        imageProviderSet.current = true;
      } else if (imageProviderSet.current) {
        restoreProperty(el, 'imageProvider');
        imageProviderSet.current = false;
      }
    }, [imageProvider]);

    const embedProviderSet = useRef(false);
    useEffect(() => {
      const el = richtexteditorRef.current;
      if (!el) return;
      if (embedProvider !== undefined) {
        el.embedProvider = embedProvider;
        embedProviderSet.current = true;
      } else if (embedProviderSet.current) {
        restoreProperty(el, 'embedProvider');
        embedProviderSet.current = false;
      }
    }, [embedProvider]);

    const suggestionsSet = useRef(false);
    useEffect(() => {
      const el = richtexteditorRef.current;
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
        ref={setRichTextEditorRef}
        class={clsx('RichTextEditor', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props, value })}
      >
        {children}
      </wa-rich-text-editor>
    );
  }
);

RichTextEditor.displayName = 'RichTextEditor';
