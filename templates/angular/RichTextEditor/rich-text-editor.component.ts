import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  ViewChild,
  AfterViewInit,
  inject,
  Input,
  Output,
  EventEmitter,
  OnDestroy,
  OnChanges,
  type SimpleChanges,
  forwardRef,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import type WaElement from '@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js';
import type { RichTextEditorCommandOptions } from '@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import type { WaSelectEvent } from '@awesome.me/webawesome/dist/events/select.js';
import type { WaSuggestionsErrorEvent } from '@awesome.me/webawesome/dist/events/suggestions-error.js';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js'));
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
 * @see https://webawesome.com/docs/components/rich-text-editor
 */
@Component({
  selector: 'k-rich-text-editor',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-rich-text-editor
      #element
      [attr.name]="name"
      [attr.value]="value"
      [attr.format]="format"
      [attr.label]="label"
      [attr.hint]="hint"
      [attr.placeholder]="placeholder"
      [attr.size]="size"
      [attr.appearance]="appearance"
      [attr.disabled]="disabled || null"
      [attr.readonly]="readonly || null"
      [attr.required]="required || null"
      [attr.minlength]="minlength"
      [attr.maxlength]="maxlength"
      [attr.with-count]="withCount || null"
      [attr.toolbar]="toolbar"
      [attr.toolbar-placement]="toolbarPlacement"
      [attr.icon-library]="iconLibrary"
      [attr.disabled-features]="disabledFeatures"
      [attr.heading-levels]="headingLevels"
      [attr.link-target]="linkTarget"
      [attr.link-rel]="linkRel"
      [attr.without-smart-punctuation]="withoutSmartPunctuation || null"
      [attr.without-markdown-shortcuts]="withoutMarkdownShortcuts || null"
      [attr.without-autolink]="withoutAutolink || null"
      [attr.autocapitalize]="autocapitalize"
      [attr.autocorrect]="
        autocorrect == null ? null : autocorrect ? 'on' : 'off'
      "
      [attr.enterkeyhint]="enterkeyhint"
      [attr.spellcheck]="
        spellcheck == null ? null : spellcheck ? 'true' : 'false'
      "
      [attr.inputmode]="inputmode"
      [attr.custom-error]="customError"
    >
      <ng-content />
    </wa-rich-text-editor>
  `,
  styleUrl: './rich-text-editor.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RichTextEditorComponent),
      multi: true,
    },
  ],
})
export class RichTextEditorComponent
  implements AfterViewInit, OnDestroy, OnChanges, ControlValueAccessor
{
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Name the content is submitted under in a form */
  @Input() name?: string;
  /** Content, as HTML or as Markdown depending on format */
  @Input() value?: string;
  /** Language of the value, in and out */
  @Input() format?: 'html' | 'markdown';
  /** Visible name of the field; use the label slot for markup */
  @Input() label?: string;
  /** Help text below the field; use the hint slot for markup */
  @Input() hint?: string;
  /** Text shown while there is no content */
  @Input() placeholder?: string;
  /** Size of the control */
  @Input() size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  /** Fill and border of the box */
  @Input() appearance?: 'filled' | 'outlined' | 'filled-outlined';
  /** Turns the editor off */
  @Input() disabled?: boolean;
  /** Shows the content but lets nobody change it */
  @Input() readonly?: boolean;
  /** The form cannot be submitted while the editor is empty */
  @Input() required?: boolean;
  /** Shortest text that passes validation, in characters; formatting is not counted */
  @Input() minlength?: number;
  /** Longest text that passes validation, in characters. A check, not a lock: longer text stays and is reported on submit */
  @Input() maxlength?: number;
  /** Adds a counter under the field, counting down once maxlength is set */
  @Input() withCount?: boolean;
  /** Buttons to show, such as "bold italic | link", in the order you name them. A | sets groups apart, and actions is the place for your own buttons. No toolbar with "" */
  @Input() toolbar?: string;
  /** Edge the toolbar is on */
  @Input() toolbarPlacement?: 'top' | 'bottom';
  /** Icon library the buttons take their icons from */
  @Input() iconLibrary?: string;
  /** What authors must not use, such as "image table": no button, no shortcut, and nothing of it left in saved or pasted content */
  @Input() disabledFeatures?: string;
  /** Which of h1 to h6 authors can choose, such as "2 3"; none with "" */
  @Input() headingLevels?: string;
  /** Your own text colors instead of the built-in ones, such as "#0053c0; #a62424" or [{ color: "#0053c0", label: "Ocean" }]; none with "" */
  @Input() textColors?: WaElement['textColors'];
  /** Your own marker colors, written like text-colors */
  @Input() highlightColors?: WaElement['highlightColors'];
  /** Where links made in the editor open, such as _blank */
  @Input() linkTarget?: string;
  /** Value for rel on links made in the editor */
  @Input() linkRel?: string;
  /** Keeps straight quotes, three dots and double hyphens as typed */
  @Input() withoutSmartPunctuation?: boolean;
  /** Stops typed Markdown, such as # and a space, from turning into formatting */
  @Input() withoutMarkdownShortcuts?: boolean;
  /** Leaves typed web addresses as plain text */
  @Input() withoutAutolink?: boolean;
  /** Capital letters the virtual keyboard adds on its own */
  @Input() autocapitalize?:
    'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
  /** Turns the correction of typing errors by the browser on or off */
  @Input() autocorrect?: boolean;
  /** Label of the Enter key on a virtual keyboard */
  @Input() enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  /** Turns spell checking on or off; on when unset */
  @Input() spellcheck?: boolean;
  /** Virtual keyboard to show */
  @Input() inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';
  /** Custom validation message; the control is invalid while it is set */
  @Input() customError?: string;
  /** Your upload: it receives a picture the author added and resolves to its address, as text or { src, alt }. The image button runs it without a file, so you can open your media library; null adds nothing. Unless set, pictures are stored in the value itself */
  @Input() imageProvider?: WaElement['imageProvider'];
  /** Your rules for embeds: it receives what the author typed and resolves to the address to show, as text or { src, title, width, height }. null turns the embed down, undefined applies the built-in rules */
  @Input() embedProvider?: WaElement['embedProvider'];
  /** Menus that open while typing, such as mentions: each has a trigger character, a dataSource that returns the matches, and optionally a formatter for a row */
  @Input() suggestions?: WaElement['suggestions'];

  @Output() inputEvent = new EventEmitter<InputEvent>();
  @Output() selectionchange = new EventEmitter<Event>();
  @Output() change = new EventEmitter<Event>();
  @Output() focusEvent = new EventEmitter<FocusEvent>();
  @Output() blurEvent = new EventEmitter<FocusEvent>();
  @Output() invalid = new EventEmitter<WaInvalidEvent>();
  @Output() select = new EventEmitter<WaSelectEvent>();
  @Output() suggestionsError = new EventEmitter<WaSuggestionsErrorEvent>();

  private onChangeCallback: (value: unknown) => void = () => {};
  private onTouchedCallback: () => void = () => {};

  private cleanups: (() => void)[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    const el = this.elementRef.nativeElement;
    // Set as properties: no attribute carries every value.
    const textColorsChange = changes['textColors'];
    if (textColorsChange) {
      if (this.textColors !== undefined) el.textColors = this.textColors;
      else if (!textColorsChange.firstChange) restoreProperty(el, 'textColors');
    }
    const highlightColorsChange = changes['highlightColors'];
    if (highlightColorsChange) {
      if (this.highlightColors !== undefined)
        el.highlightColors = this.highlightColors;
      else if (!highlightColorsChange.firstChange)
        restoreProperty(el, 'highlightColors');
    }
    const imageProviderChange = changes['imageProvider'];
    if (imageProviderChange) {
      if (this.imageProvider !== undefined)
        el.imageProvider = this.imageProvider;
      else if (!imageProviderChange.firstChange)
        restoreProperty(el, 'imageProvider');
    }
    const embedProviderChange = changes['embedProvider'];
    if (embedProviderChange) {
      if (this.embedProvider !== undefined)
        el.embedProvider = this.embedProvider;
      else if (!embedProviderChange.firstChange)
        restoreProperty(el, 'embedProvider');
    }
    const suggestionsChange = changes['suggestions'];
    if (suggestionsChange) {
      if (this.suggestions !== undefined) el.suggestions = this.suggestions;
      else if (!suggestionsChange.firstChange)
        restoreProperty(el, 'suggestions');
    }
  }

  ngAfterViewInit(): void {
    ensureLoaded();
    const el = this.elementRef.nativeElement;

    // Forward host attributes to inner wa-* element
    const host = this.hostRef.nativeElement;
    const hostStyle = host.getAttribute('style');
    if (hostStyle) {
      el.setAttribute('style', hostStyle);
      host.removeAttribute('style');
    }
    // When slotted, override display:contents so ::slotted() margins apply
    if (host.hasAttribute('slot')) {
      host.style.display = 'inline';
    }

    const handleInputEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.inputEvent.emit(e as InputEvent);
    };
    el.addEventListener('input', handleInputEvent);
    this.cleanups.push(() => el.removeEventListener('input', handleInputEvent));
    const handleSelectionchange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.selectionchange.emit(e);
    };
    el.addEventListener('selectionchange', handleSelectionchange);
    this.cleanups.push(() =>
      el.removeEventListener('selectionchange', handleSelectionchange)
    );
    const handleChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.change.emit(e);
    };
    el.addEventListener('change', handleChange);
    this.cleanups.push(() => el.removeEventListener('change', handleChange));
    const handleFocusEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.focusEvent.emit(e as FocusEvent);
    };
    el.addEventListener('focusin', handleFocusEvent);
    this.cleanups.push(() =>
      el.removeEventListener('focusin', handleFocusEvent)
    );
    const handleBlurEvent = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.blurEvent.emit(e as FocusEvent);
    };
    el.addEventListener('focusout', handleBlurEvent);
    this.cleanups.push(() =>
      el.removeEventListener('focusout', handleBlurEvent)
    );
    const handleInvalid = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.invalid.emit(e as WaInvalidEvent);
    };
    el.addEventListener('wa-invalid', handleInvalid);
    this.cleanups.push(() =>
      el.removeEventListener('wa-invalid', handleInvalid)
    );
    const handleSelect = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.select.emit(e as WaSelectEvent);
    };
    el.addEventListener('wa-select', handleSelect);
    this.cleanups.push(() => el.removeEventListener('wa-select', handleSelect));
    const handleSuggestionsError = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.suggestionsError.emit(e as WaSuggestionsErrorEvent);
    };
    el.addEventListener('wa-suggestions-error', handleSuggestionsError);
    this.cleanups.push(() =>
      el.removeEventListener('wa-suggestions-error', handleSuggestionsError)
    );

    const handleValueChange = () =>
      this.onChangeCallback((el as unknown as { value: unknown }).value);
    el.addEventListener('input', handleValueChange);
    this.cleanups.push(() =>
      el.removeEventListener('input', handleValueChange)
    );
    const handleBlurTouch = (e: FocusEvent) => {
      if (!el.contains(e.relatedTarget as Node | null))
        this.onTouchedCallback();
    };
    el.addEventListener('focusout', handleBlurTouch);
    this.cleanups.push(() =>
      el.removeEventListener('focusout', handleBlurTouch)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  writeValue(value: unknown): void {
    if (this.elementRef?.nativeElement) {
      (this.elementRef.nativeElement as unknown as { value: unknown }).value =
        value ?? '';
    }
  }

  registerOnChange(fn: (value: unknown) => void): void {
    this.onChangeCallback = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedCallback = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (this.elementRef?.nativeElement) {
      (
        this.elementRef.nativeElement as unknown as { disabled: boolean }
      ).disabled = isDisabled;
    }
  }

  runCommand(name: string, options?: RichTextEditorCommandOptions): boolean {
    return (
      this.elementRef.nativeElement as unknown as {
        runCommand: (
          name: string,
          options?: RichTextEditorCommandOptions
        ) => boolean;
      }
    ).runCommand(name, options);
  }
  isActive(name: string): boolean {
    return (
      this.elementRef.nativeElement as unknown as {
        isActive: (name: string) => boolean;
      }
    ).isActive(name);
  }
  insertHtml(html: string): void {
    (
      this.elementRef.nativeElement as unknown as {
        insertHtml: (html: string) => void;
      }
    ).insertHtml(html);
  }
  insertText(text: string): void {
    (
      this.elementRef.nativeElement as unknown as {
        insertText: (text: string) => void;
      }
    ).insertText(text);
  }
  deleteSelection(): void {
    (
      this.elementRef.nativeElement as unknown as {
        deleteSelection: () => void;
      }
    ).deleteSelection();
  }
  selectAll(): void {
    (
      this.elementRef.nativeElement as unknown as { selectAll: () => void }
    ).selectAll();
  }
  undo(): boolean {
    return (
      this.elementRef.nativeElement as unknown as { undo: () => boolean }
    ).undo();
  }
  redo(): boolean {
    return (
      this.elementRef.nativeElement as unknown as { redo: () => boolean }
    ).redo();
  }
  getSelection(): { from: number; to: number; empty: boolean } {
    return (
      this.elementRef.nativeElement as unknown as {
        getSelection: () => { from: number; to: number; empty: boolean };
      }
    ).getSelection();
  }
  focus(options?: FocusOptions): void {
    (
      this.elementRef.nativeElement as unknown as {
        focus: (options?: FocusOptions) => void;
      }
    ).focus(options);
  }
  blur(): void {
    (this.elementRef.nativeElement as unknown as { blur: () => void }).blur();
  }
  setCustomValidity(message: string): void {
    (
      this.elementRef.nativeElement as unknown as {
        setCustomValidity: (message: string) => void;
      }
    ).setCustomValidity(message);
  }
}
