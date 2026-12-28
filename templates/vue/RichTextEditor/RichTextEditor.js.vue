<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './RichTextEditor.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/rich-text-editor/rich-text-editor.js'));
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
 */
const props = defineProps({
  name: { type: String, required: false },
  format: { type: String, required: false },
  label: { type: String, required: false },
  hint: { type: String, required: false },
  placeholder: { type: String, required: false },
  size: { type: String, required: false },
  appearance: { type: String, required: false },
  disabled: { type: Boolean, required: false },
  readonly: { type: Boolean, required: false },
  required: { type: Boolean, required: false },
  minlength: { type: Number, required: false },
  maxlength: { type: Number, required: false },
  'with-count': { type: Boolean, required: false },
  toolbar: { type: String, required: false },
  'toolbar-placement': { type: String, required: false },
  'icon-library': { type: String, required: false },
  'disabled-features': { type: String, required: false },
  'heading-levels': { type: String, required: false },
  textColors: { type: [String, Array], required: false },
  highlightColors: { type: [String, Array], required: false },
  'link-target': { type: String, required: false },
  'link-rel': { type: String, required: false },
  'without-smart-punctuation': { type: Boolean, required: false },
  'without-markdown-shortcuts': { type: Boolean, required: false },
  'without-autolink': { type: Boolean, required: false },
  autocapitalize: { type: String, required: false },
  autocorrect: { type: Boolean, required: false, default: undefined },
  enterkeyhint: { type: String, required: false },
  spellcheck: { type: Boolean, required: false, default: undefined },
  inputmode: { type: String, required: false },
  'custom-error': { type: String, required: false },
  imageProvider: { type: Function, required: false },
  embedProvider: { type: Function, required: false },
  suggestions: { type: Array, required: false },
});

defineOptions({ inheritAttrs: false });

// Web Awesome reads these as enumerated attributes, not by presence:
// `false` is written as its keyword rather than dropped.
const ENUMERATED_ATTRIBUTES = {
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

function hostAttributes() {
  const result = {};
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') continue;
    if (value === false && !/^(aria|data)-/.test(key)) continue;
    result[key] = value;
  }
  for (const [key, value] of Object.entries(props)) {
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

const emit = defineEmits([
  'input',
  'selectionchange',
  'change',
  'focus',
  'blur',
  'wa-invalid',
  'wa-select',
  'wa-suggestions-error',
]);

const model = defineModel();

const elementRef = ref(null);

watch(model, (val) => {
  const el = elementRef.value;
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

const handleInput = (e) => {
  if (e.target !== e.currentTarget) return;
  model.value = e.target.value;
  emit('input', e);
};
const handleSelectionchange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('selectionchange', e);
};
const handleChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleFocus = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e);
};
const handleBlur = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e);
};
const handleWaInvalid = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e);
};
const handleWaSelect = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-select', e);
};
const handleWaSuggestionsError = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-suggestions-error', e);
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
  runCommand: (name, options) => elementRef.value?.runCommand?.(name, options),
  isActive: (name) => elementRef.value?.isActive?.(name),
  insertHtml: (html) => elementRef.value?.insertHtml?.(html),
  insertText: (text) => elementRef.value?.insertText?.(text),
  deleteSelection: () => elementRef.value?.deleteSelection?.(),
  selectAll: () => elementRef.value?.selectAll?.(),
  undo: () => elementRef.value?.undo?.(),
  redo: () => elementRef.value?.redo?.(),
  getSelection: () => elementRef.value?.getSelection?.(),
  focus: (options) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  setCustomValidity: (message) =>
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
