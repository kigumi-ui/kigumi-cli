<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './Animation.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/animation/animation.js'));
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
 * Animate elements declaratively with nearly 100 baked-in presets, or roll your own with custom keyframes
 */
const props = defineProps({
  name: { type: String, required: false },
  play: { type: Boolean, required: false },
  delay: { type: Number, required: false },
  direction: { type: String, required: false },
  duration: { type: Number, required: false },
  easing: { type: String, required: false },
  'end-delay': { type: Number, required: false },
  fill: { type: String, required: false },
  iterations: { type: Number, required: false },
  'iteration-start': { type: Number, required: false },
  'playback-rate': { type: Number, required: false },
  keyframes: { type: Array, required: false },
});

defineOptions({ inheritAttrs: false });

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set(['keyframes']);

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
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits(['wa-cancel', 'wa-finish', 'wa-start']);

const elementRef = ref(null);

onMounted(() => {
  ensureLoaded();
});

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;
  if (props.keyframes !== undefined) el.keyframes = props.keyframes;
});

watch(
  () => props.keyframes,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'keyframes');
    else el.keyframes = value;
  }
);

const handleWaCancel = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-cancel', e);
};
const handleWaFinish = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-finish', e);
};
const handleWaStart = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-start', e);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('wa-cancel', handleWaCancel);
  el.addEventListener('wa-finish', handleWaFinish);
  el.addEventListener('wa-start', handleWaStart);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('wa-cancel', handleWaCancel);
  el.removeEventListener('wa-finish', handleWaFinish);
  el.removeEventListener('wa-start', handleWaStart);
});

defineExpose({
  cancel: () => elementRef.value?.cancel?.(),
  finish: () => elementRef.value?.finish?.(),
  element: elementRef,
});
</script>

<template>
  <wa-animation
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
  >
    <slot />
  </wa-animation>
</template>
