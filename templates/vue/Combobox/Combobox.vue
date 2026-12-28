<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaCombobox from '@awesome.me/webawesome/dist/components/combobox/combobox.js';
import type { WaAfterHideEvent } from '@awesome.me/webawesome/dist/events/after-hide.js';
import type { WaAfterShowEvent } from '@awesome.me/webawesome/dist/events/after-show.js';
import type { WaClearEvent } from '@awesome.me/webawesome/dist/events/clear.js';
import type { WaCreateEvent } from '@awesome.me/webawesome/dist/events/create.js';
import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import type { WaOptionsErrorEvent } from '@awesome.me/webawesome/dist/events/options-error.js';
import type { WaOptionsRequestEvent } from '@awesome.me/webawesome/dist/events/options-request.js';
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';
import './Combobox.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/combobox/combobox.js'));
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
 * A select the user can type into to narrow down the options
 */
export interface ComboboxProps {
  'allow-custom-value'?: boolean;
  appearance?: 'filled' | 'outlined' | 'filled-outlined';
  'allow-create'?: boolean;
  autocapitalize?: 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';
  autocorrect?: boolean;
  disabled?: boolean;
  enterkeyhint?:
    'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send';
  hint?: string;
  inputmode?:
    | 'none'
    | 'text'
    | 'decimal'
    | 'numeric'
    | 'tel'
    | 'search'
    | 'email'
    | 'url';
  label?: string;
  'max-options-visible'?: number;
  multiple?: boolean;
  name?: string;
  open?: boolean;
  pill?: boolean;
  placeholder?: string;
  placement?: 'top' | 'bottom';
  required?: boolean;
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
  spellcheck?: boolean;
  'with-clear'?: boolean;
  'custom-error'?: string;
  server?: boolean;
  loading?: boolean;
  'filter-debounce'?: number;
  filter?: WaCombobox['filter'];
  dataSource?: WaCombobox['dataSource'];
}

const props = withDefaults(defineProps<ComboboxProps>(), {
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
  change: [event: Event];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  'wa-clear': [event: WaClearEvent];
  'wa-show': [event: WaShowEvent];
  'wa-after-show': [event: WaAfterShowEvent];
  'wa-hide': [event: WaHideEvent];
  'wa-after-hide': [event: WaAfterHideEvent];
  'wa-create': [event: WaCreateEvent];
  'wa-invalid': [event: WaInvalidEvent];
  'wa-options-request': [event: WaOptionsRequestEvent];
  'wa-options-error': [event: WaOptionsErrorEvent];
}>();

const model = defineModel<string>();

const elementRef = ref<WaCombobox | null>(null);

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

const handleInput = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  model.value = (e.target as HTMLElement & { value: string }).value;
  emit('input', e as InputEvent);
};
const handleChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleFocus = (e: Event) => {
  if (
    (e.currentTarget as Node).contains(
      (e as FocusEvent).relatedTarget as Node | null
    )
  )
    return;
  emit('focus', e as FocusEvent);
};
const handleBlur = (e: Event) => {
  if (
    (e.currentTarget as Node).contains(
      (e as FocusEvent).relatedTarget as Node | null
    )
  )
    return;
  emit('blur', e as FocusEvent);
};
const handleWaClear = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-clear', e as WaClearEvent);
};
const handleWaShow = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-show', e as WaShowEvent);
};
const handleWaAfterShow = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-show', e as WaAfterShowEvent);
};
const handleWaHide = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-hide', e as WaHideEvent);
};
const handleWaAfterHide = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-after-hide', e as WaAfterHideEvent);
};
const handleWaCreate = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-create', e as WaCreateEvent);
};
const handleWaInvalid = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e as WaInvalidEvent);
};
const handleWaOptionsRequest = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-options-request', e as WaOptionsRequestEvent);
};
const handleWaOptionsError = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-options-error', e as WaOptionsErrorEvent);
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
  focus: (options?: FocusOptions) => elementRef.value?.focus?.(options),
  blur: () => elementRef.value?.blur?.(),
  setCustomValidity: (message: string) =>
    elementRef.value?.setCustomValidity?.(message),
  /** @deprecated The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major. */
  formStateRestoreCallback: (
    state: string | File | FormData | null,
    reason: 'autocomplete' | 'restore'
  ) => elementRef.value?.formStateRestoreCallback?.(state, reason),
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
