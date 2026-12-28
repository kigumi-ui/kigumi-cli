<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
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
 */
export interface RichTextEditorProps {
  name?: string;
  format?: 'html' | 'markdown';
  label?: string;
  hint?: string;
  placeholder?: string;
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  appearance?: 'filled' | 'outlined' | 'filled-outlined';
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  minlength?: number;
  maxlength?: number;
  'with-count'?: boolean;
  toolbar?: string;
  'toolbar-placement'?: 'top' | 'bottom';
  'icon-library'?: string;
  'disabled-features'?: string;
  'heading-levels'?: string;
  textColors?: WaRichTextEditor['textColors'];
  highlightColors?: WaRichTextEditor['highlightColors'];
  'link-target'?: string;
  'link-rel'?: string;
  'without-smart-punctuation'?: boolean;
  'without-markdown-shortcuts'?: boolean;
  'without-autolink'?: boolean;
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
  autocorrect?: boolean;
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  spellcheck?: boolean;
  inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';
  'custom-error'?: string;
  imageProvider?: WaRichTextEditor['imageProvider'];
  embedProvider?: WaRichTextEditor['embedProvider'];
  suggestions?: WaRichTextEditor['suggestions'];
}

const props = withDefaults(defineProps<RichTextEditorProps>(), {
  autocorrect: undefined,
  spellcheck: undefined,
});

defineOptions({ inheritAttrs: false });

// Web Awesome reads these as enumerated attributes, not by presence:
// `false` is written as its keyword rather than dropped.
const ENUMERATED_ATTRIBUTES: Record<string, { true: string; false: string }> = {
  autocorrect: { true: 'on', false: 'off' },
  spellcheck: { true: 'true', false: 'false' },
};

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set([
  'textColors',
  'highlightColors',
  'imageProvider',
  'embedProvider',
  'suggestions',
]);

// Forward props and fallthrough attributes to the web component yourself,
// rather than through Vue's default fallthrough:
// - Web Awesome reads attribute presence as truthy, so `false` must never
//   reach <wa-*>. Vue materializes every absent optional Boolean prop as
//   `false`, and would render a fallthrough `false` as the string "false".
//   `aria-*` / `data-*` keep `false`, where "false" is a real value.
// - Vue camelizes declared prop keys (`with-caret` -> `withCaret`). Before
//   the element upgrades, that key lands as the attribute `withcaret`, which
//   Web Awesome never reads, so props go back to their kebab-case names.
// A plain function, not `computed`: `attrs` is tracked per property read,
// so a computed over an empty `attrs` would never see a later attribute.
const attrs = useAttrs();

function hostAttributes(): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }
  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
    if (JAVASCRIPT_ONLY.has(key)) continue;
    const keywords = ENUMERATED_ATTRIBUTES[key];
    if (keywords && value !== undefined) {
      result[`^${key}`] = value ? keywords.true : keywords.false;
      continue;
    }
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits<{
  input: [event: InputEvent];
  selectionchange: [event: Event];
  change: [event: Event];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  'wa-invalid': [event: WaInvalidEvent];
  'wa-select': [event: WaSelectEvent];
  'wa-suggestions-error': [event: WaSuggestionsErrorEvent];
}>();

const model = defineModel<string>();

const elementRef = ref<WaRichTextEditor | null>(null);

watch(model, (val) => {
  const el = elementRef.value as (HTMLElement & { value: unknown }) | null;
  if (el && el.value !== val) el.value = val ?? '';
});

onMounted(() => {
  ensureLoaded();
});

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;
  if (props.textColors !== undefined) el.textColors = props.textColors;
  if (props.highlightColors !== undefined)
    el.highlightColors = props.highlightColors;
  if (props.imageProvider !== undefined) el.imageProvider = props.imageProvider;
  if (props.embedProvider !== undefined) el.embedProvider = props.embedProvider;
  if (props.suggestions !== undefined) el.suggestions = props.suggestions;
});

watch(
  () => props.textColors,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'textColors');
    else el.textColors = value;
  }
);

watch(
  () => props.highlightColors,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'highlightColors');
    else el.highlightColors = value;
  }
);

watch(
  () => props.imageProvider,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'imageProvider');
    else el.imageProvider = value;
  }
);

watch(
  () => props.embedProvider,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'embedProvider');
    else el.embedProvider = value;
  }
);

watch(
  () => props.suggestions,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'suggestions');
    else el.suggestions = value;
  }
);

const handleInput = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  model.value = (e.target as HTMLElement & { value: string }).value;
  emit('input', e as InputEvent);
};
const handleSelectionchange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('selectionchange', e);
};
const handleChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleFocus = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e as FocusEvent);
};
const handleBlur = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e as FocusEvent);
};
const handleWaInvalid = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e as WaInvalidEvent);
};
const handleWaSelect = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-select', e as WaSelectEvent);
};
const handleWaSuggestionsError = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-suggestions-error', e as WaSuggestionsErrorEvent);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('input', handleInput);
  el.addEventListener('selectionchange', handleSelectionchange);
  el.addEventListener('change', handleChange);
  el.addEventListener('focusin', handleFocus);
  el.addEventListener('focusout', handleBlur);
  el.addEventListener('wa-invalid', handleWaInvalid);
  el.addEventListener('wa-select', handleWaSelect);
  el.addEventListener('wa-suggestions-error', handleWaSuggestionsError);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('input', handleInput);
  el.removeEventListener('selectionchange', handleSelectionchange);
  el.removeEventListener('change', handleChange);
  el.removeEventListener('focusin', handleFocus);
  el.removeEventListener('focusout', handleBlur);
  el.removeEventListener('wa-invalid', handleWaInvalid);
  el.removeEventListener('wa-select', handleWaSelect);
  el.removeEventListener('wa-suggestions-error', handleWaSuggestionsError);
});

defineExpose({
  runCommand: (name: string, options?: RichTextEditorCommandOptions) =>
    elementRef.value?.runCommand?.(name, options),
  isActive: (name: string) => elementRef.value?.isActive?.(name),
  insertHtml: (html: string) => elementRef.value?.insertHtml?.(html),
  insertText: (text: string) => elementRef.value?.insertText?.(text),
  deleteSelection: () => elementRef.value?.deleteSelection?.(),
  selectAll: () => elementRef.value?.selectAll?.(),
  undo: () => elementRef.value?.undo?.(),
  redo: () => elementRef.value?.redo?.(),
  getSelection: () => elementRef.value?.getSelection?.(),
  focus: (options?: FocusOptions) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  setCustomValidity: (message: string) =>
    elementRef.value?.setCustomValidity?.(message),
  element: elementRef,
});
</script>

<template>
  <wa-rich-text-editor
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :value="model"
  >
    <slot />
  </wa-rich-text-editor>
</template>
