<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaSlider from '@awesome.me/webawesome/dist/components/slider/slider.js';
import type { WaInvalidEvent } from '@awesome.me/webawesome/dist/events/invalid.js';
import './Slider.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/slider/slider.js'));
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
 * Sliders allow the user to select a value within a range
 */
export interface SliderProps {
  name?: string;
  label?: string;
  hint?: string;
  min?: number;
  max?: number;
  step?: number;
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  readonly?: boolean;
  range?: boolean;
  'min-value'?: number;
  'max-value'?: number;
  'indicator-offset'?: number;
  'with-markers'?: boolean;
  'with-tooltip'?: boolean;
  'tooltip-distance'?: number;
  'tooltip-placement'?: 'top' | 'right' | 'bottom' | 'left';
  /** Deprecated values, removed in the next major: 'small' (use 's'), 'medium' (use 'm'), 'large' (use 'l'). */
  size?: 'small' | 'medium' | 'large' | 'xs' | 's' | 'm' | 'l' | 'xl';
  autofocus?: boolean;
  'custom-error'?: string;
  valueFormatter?: WaSlider['valueFormatter'];
}

const props = defineProps<SliderProps>();

defineOptions({ inheritAttrs: false });

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set(['valueFormatter']);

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
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits<{
  change: [event: Event];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
  input: [event: InputEvent];
  'wa-invalid': [event: WaInvalidEvent];
}>();

const model = defineModel<number>();

const elementRef = ref<WaSlider | null>(null);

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
  if (props.valueFormatter !== undefined)
    el.valueFormatter = props.valueFormatter;
});

watch(
  () => props.valueFormatter,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'valueFormatter');
    else el.valueFormatter = value;
  }
);

const handleChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('change', e);
};
const handleBlur = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('blur', e as FocusEvent);
};
const handleFocus = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('focus', e as FocusEvent);
};
const handleInput = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  model.value = (e.target as HTMLElement & { value: number }).value;
  emit('input', e as InputEvent);
};
const handleWaInvalid = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-invalid', e as WaInvalidEvent);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('change', handleChange);
  el.addEventListener('focusout', handleBlur);
  el.addEventListener('focusin', handleFocus);
  el.addEventListener('input', handleInput);
  el.addEventListener('wa-invalid', handleWaInvalid);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('change', handleChange);
  el.removeEventListener('focusout', handleBlur);
  el.removeEventListener('focusin', handleFocus);
  el.removeEventListener('input', handleInput);
  el.removeEventListener('wa-invalid', handleWaInvalid);
});

defineExpose({
  focus: () => elementRef.value?.focus?.(),
  blur: () => elementRef.value?.blur?.(),
  stepDown: () => elementRef.value?.stepDown?.(),
  stepUp: () => elementRef.value?.stepUp?.(),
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
  <wa-slider
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
    :value="model"
  >
    <slot />
  </wa-slider>
</template>
