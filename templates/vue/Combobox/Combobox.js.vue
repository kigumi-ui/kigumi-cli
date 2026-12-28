<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Combobox.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/combobox/combobox.js'));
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
const props = defineProps({
  'allow-custom-value': { type: Boolean, required: false },
  appearance: { type: String, required: false },
  'allow-create': { type: Boolean, required: false },
  autocapitalize: { type: String, required: false },
  autocorrect: { type: Boolean, required: false, default: undefined },
  disabled: { type: Boolean, required: false },
  enterkeyhint: { type: String, required: false },
  hint: { type: String, required: false },
  inputmode: { type: String, required: false },
  label: { type: String, required: false },
  'max-options-visible': { type: Number, required: false },
  multiple: { type: Boolean, required: false },
  name: { type: String, required: false },
  open: { type: Boolean, required: false },
  pill: { type: Boolean, required: false },
  placeholder: { type: String, required: false },
  placement: { type: String, required: false },
  required: { type: Boolean, required: false },
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size: { type: String, required: false },
  spellcheck: { type: Boolean, required: false, default: undefined },
  'with-clear': { type: Boolean, required: false },
  'custom-error': { type: String, required: false },
  server: { type: Boolean, required: false },
  loading: { type: Boolean, required: false },
  'filter-debounce': { type: Number, required: false },
  filter: { type: Function, required: false },
  dataSource: { type: Function, required: false },
});

defineOptions({ inheritAttrs: false });

// Web Awesome reads these as enumerated attributes, not by presence:
// `false` is written as its keyword rather than dropped.
const ENUMERATED_ATTRIBUTES = {
  autocorrect: { true: 'on', false: 'off' },
  spellcheck: { true: 'true', false: 'false' },
};

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set(['filter', 'dataSource']);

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
  'change',
  'focus',
  'blur',
  'wa-clear',
  'wa-show',
  'wa-after-show',
  'wa-hide',
  'wa-after-hide',
  'wa-create',
  'wa-invalid',
  'wa-options-request',
  'wa-options-error',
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
  if (props.filter !== undefined) el.filter = props.filter;
  if (props.dataSource !== undefined) el.dataSource = props.dataSource;
});

watch(
  () => props.filter,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'filter');
    else el.filter = value;
  }
);

watch(
  () => props.dataSource,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'dataSource');
    else el.dataSource = value;
  }
);

const handleInput = (e) => {
  if (e.target !== e.currentTarget) return;
  model.value = e.target.value;
  emit('input', e);
};
const handleChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleFocus = (e) => {
  if (e.currentTarget.contains(e.relatedTarget)) return;
  emit('focus', e);
};
const handleBlur = (e) => {
  if (e.currentTarget.contains(e.relatedTarget)) return;
  emit('blur', e);
};
const handleWaClear = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-clear', e);
};
const handleWaShow = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-show', e);
};
const handleWaAfterShow = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-show', e);
};
const handleWaHide = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-hide', e);
};
const handleWaAfterHide = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-hide', e);
};
const handleWaCreate = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-create', e);
};
const handleWaInvalid = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e);
};
const handleWaOptionsRequest = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-options-request', e);
};
const handleWaOptionsError = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-options-error', e);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('input', handleInput);
  el.addEventListener('change', handleChange);
  el.addEventListener('focusin', handleFocus);
  el.addEventListener('focusout', handleBlur);
  el.addEventListener('wa-clear', handleWaClear);
  el.addEventListener('wa-show', handleWaShow);
  el.addEventListener('wa-after-show', handleWaAfterShow);
  el.addEventListener('wa-hide', handleWaHide);
  el.addEventListener('wa-after-hide', handleWaAfterHide);
  el.addEventListener('wa-create', handleWaCreate);
  el.addEventListener('wa-invalid', handleWaInvalid);
  el.addEventListener('wa-options-request', handleWaOptionsRequest);
  el.addEventListener('wa-options-error', handleWaOptionsError);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('input', handleInput);
  el.removeEventListener('change', handleChange);
  el.removeEventListener('focusin', handleFocus);
  el.removeEventListener('focusout', handleBlur);
  el.removeEventListener('wa-clear', handleWaClear);
  el.removeEventListener('wa-show', handleWaShow);
  el.removeEventListener('wa-after-show', handleWaAfterShow);
  el.removeEventListener('wa-hide', handleWaHide);
  el.removeEventListener('wa-after-hide', handleWaAfterHide);
  el.removeEventListener('wa-create', handleWaCreate);
  el.removeEventListener('wa-invalid', handleWaInvalid);
  el.removeEventListener('wa-options-request', handleWaOptionsRequest);
  el.removeEventListener('wa-options-error', handleWaOptionsError);
});

defineExpose({
  reload: () => elementRef.value?.reload?.(),
  show: () => elementRef.value?.show?.(),
  hide: () => elementRef.value?.hide?.(),
  focus: (options) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  setCustomValidity: (message) =>
    elementRef.value?.setCustomValidity?.(message),
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (state, reason) =>
    elementRef.value?.formStateRestoreCallback?.(state, reason),
  /** @deprecated Call setCustomValidity('') instead, which does the same. Removed in the next major. */
  resetValidity: () => elementRef.value?.resetValidity?.(),
  element: elementRef,
});
</script>

<template>
  <wa-combobox
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :value="model"
  >
    <slot />
  </wa-combobox>
</template>
