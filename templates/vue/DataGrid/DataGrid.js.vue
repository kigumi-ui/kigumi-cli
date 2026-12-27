<script setup>
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import './DataGrid.css';

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/data-grid/data-grid.js'));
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
 * Run `apply` once the element is registered, or has rendered as well: it
 * loses or misreads some settings that are there earlier. Returns a function
 * that calls it off.
 */
function whenReady(el, moment, apply) {
  if (moment === 'registered' && customElements.get(el.localName)) {
    apply();
    return () => {};
  }
  let wanted = true;
  void customElements.whenDefined(el.localName).then(async () => {
    if (moment === 'rendered') await el.updateComplete;
    if (wanted) apply();
  });
  return () => {
    wanted = false;
  };
}

/**
 * Whether two lists hold different entries. Handing the element back the state
 * it just reported would make it ask the server again.
 */
function differs(a, b) {
  return JSON.stringify(a) !== JSON.stringify(b);
}

/**
 * A table for many rows, with sorting, filters, selection, pages, groups and server data
 */
const props = defineProps({
  data: { type: Array, required: false },
  columns: { type: Array, required: false },
  'row-key': { type: String, required: false },
  label: { type: String, required: false },
  selectable: { type: String, required: false },
  selectableRows: { type: Function, required: false },
  selectedKeys: { type: Array, required: false },
  sort: { type: Array, required: false },
  'without-sort-removal': { type: Boolean, required: false },
  'sort-desc-first': { type: Boolean, required: false },
  'max-multi-sort': { type: Number, required: false },
  filters: { type: Array, required: false },
  'filter-debounce': { type: Number, required: false },
  'with-search': { type: Boolean, required: false },
  searchTerm: { type: String, required: false },
  searchFn: { type: Function, required: false },
  paginate: { type: Boolean, required: false },
  page: { type: Number, required: false },
  'page-size': { type: Number, required: false },
  pageSizeOptions: { type: Array, required: false },
  dataSource: { type: Function, required: false },
  server: { type: Boolean, required: false },
  total: { type: Number, required: false },
  loading: { type: Boolean, required: false },
  groupBy: { type: [String, Array], required: false },
  childRows: { type: [String, Function], required: false },
  'filter-from-leaf-rows': { type: Boolean, required: false },
  rowDetail: { type: Function, required: false },
  expandedKeys: { type: Array, required: false },
  rowClass: { type: Function, required: false },
  columnOrder: { type: Array, required: false },
  resizable: { type: Boolean, required: false },
  reorderable: { type: Boolean, required: false },
  pinnable: { type: Boolean, required: false },
  'with-column-menu': { type: Boolean, required: false },
  'with-columns-menu': { type: Boolean, required: false },
  striped: { type: Boolean, required: false },
  appearance: { type: String, required: false },
  size: { type: String, required: false },
});

defineOptions({ inheritAttrs: false });

// Set on the element as properties below, never written as attributes.
const JAVASCRIPT_ONLY = new Set([
  'data',
  'columns',
  'selectableRows',
  'selectedKeys',
  'sort',
  'filters',
  'searchTerm',
  'searchFn',
  'pageSizeOptions',
  'dataSource',
  'groupBy',
  'childRows',
  'rowDetail',
  'expandedKeys',
  'rowClass',
  'columnOrder',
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
    if (value === undefined || value === false) continue;
    result[key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)] = value;
  }
  return result;
}

const emit = defineEmits([
  'wa-sort-change',
  'wa-row-select',
  'wa-page-change',
  'wa-filter-change',
  'wa-row-expand',
  'wa-row-collapse',
  'wa-data-request',
  'wa-data-error',
  'wa-column-move',
  'wa-column-resize',
  'wa-column-visibility-change',
  'wa-column-pin',
  'wa-cell-click',
  'wa-cell-contextmenu',
]);

const elementRef = ref(null);

onMounted(() => {
  ensureLoaded();
});

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;
  whenReady(el, 'rendered', () => {
    if (props.data !== undefined) {
      if (props.data.length > 0) el.data = props.data;
    }
  });
  if (props.columns !== undefined) el.columns = props.columns;
  if (props.selectableRows !== undefined)
    el.selectableRows = props.selectableRows;
  whenReady(el, 'rendered', () => {
    if (props.selectedKeys !== undefined) {
      el.selectedKeys = props.selectedKeys;
    }
  });
  whenReady(el, 'registered', () => {
    if (props.sort !== undefined) {
      if (differs(el.sort, props.sort)) el.sort = props.sort;
    }
  });
  whenReady(el, 'registered', () => {
    if (props.filters !== undefined) {
      el.setState?.({ version: 1, filters: props.filters, page: el.page });
    }
  });
  if (props.searchTerm !== undefined) el.searchTerm = props.searchTerm;
  if (props.searchFn !== undefined) el.searchFn = props.searchFn;
  if (props.pageSizeOptions !== undefined)
    el.pageSizeOptions = props.pageSizeOptions;
  if (props.dataSource !== undefined) el.dataSource = props.dataSource;
  if (props.groupBy !== undefined) el.groupBy = props.groupBy;
  if (props.childRows !== undefined) el.childRows = props.childRows;
  if (props.rowDetail !== undefined) el.rowDetail = props.rowDetail;
  whenReady(el, 'rendered', () => {
    if (props.expandedKeys !== undefined) {
      el.expandedKeys = props.expandedKeys;
    }
  });
  if (props.rowClass !== undefined) el.rowClass = props.rowClass;
  whenReady(el, 'rendered', () => {
    if (props.columnOrder !== undefined) {
      el.columnOrder = props.columnOrder;
    }
  });
});

watch(
  () => props.data,
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, 'rendered', () => {
      if (props.data === undefined) restoreProperty(el, 'data');
      else {
        el.data = props.data;
      }
    });
  }
);

watch(
  () => props.columns,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'columns');
    else el.columns = value;
  }
);

watch(
  () => props.selectableRows,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'selectableRows');
    else el.selectableRows = value;
  }
);

watch(
  () => props.selectedKeys,
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, 'rendered', () => {
      if (props.selectedKeys === undefined) restoreProperty(el, 'selectedKeys');
      else {
        el.selectedKeys = props.selectedKeys;
      }
    });
  }
);

watch(
  () => props.sort,
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, 'registered', () => {
      if (props.sort === undefined) restoreProperty(el, 'sort');
      else {
        if (differs(el.sort, props.sort)) el.sort = props.sort;
      }
    });
  }
);

watch(
  () => props.filters,
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, 'registered', () => {
      if (props.filters === undefined) restoreProperty(el, 'filters');
      else {
        if (differs(el.filters, props.filters)) el.filters = props.filters;
      }
    });
  }
);

watch(
  () => props.searchTerm,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'searchTerm');
    else el.searchTerm = value;
  }
);

watch(
  () => props.searchFn,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'searchFn');
    else el.searchFn = value;
  }
);

watch(
  () => props.pageSizeOptions,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'pageSizeOptions');
    else el.pageSizeOptions = value;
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

watch(
  () => props.groupBy,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'groupBy');
    else el.groupBy = value;
  }
);

watch(
  () => props.childRows,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'childRows');
    else el.childRows = value;
  }
);

watch(
  () => props.rowDetail,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'rowDetail');
    else el.rowDetail = value;
  }
);

watch(
  () => props.expandedKeys,
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, 'rendered', () => {
      if (props.expandedKeys === undefined) restoreProperty(el, 'expandedKeys');
      else {
        el.expandedKeys = props.expandedKeys;
      }
    });
  }
);

watch(
  () => props.rowClass,
  (value) => {
    const el = elementRef.value;
    if (!el) return;
    if (value === undefined) restoreProperty(el, 'rowClass');
    else el.rowClass = value;
  }
);

watch(
  () => props.columnOrder,
  () => {
    const el = elementRef.value;
    if (!el) return;
    whenReady(el, 'rendered', () => {
      if (props.columnOrder === undefined) restoreProperty(el, 'columnOrder');
      else {
        el.columnOrder = props.columnOrder;
      }
    });
  }
);

const handleWaSortChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-sort-change', e);
};
const handleWaRowSelect = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-row-select', e);
};
const handleWaPageChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-page-change', e);
};
const handleWaFilterChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-filter-change', e);
};
const handleWaRowExpand = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-row-expand', e);
};
const handleWaRowCollapse = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-row-collapse', e);
};
const handleWaDataRequest = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-data-request', e);
};
const handleWaDataError = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-data-error', e);
};
const handleWaColumnMove = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-move', e);
};
const handleWaColumnResize = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-resize', e);
};
const handleWaColumnVisibilityChange = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-visibility-change', e);
};
const handleWaColumnPin = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-pin', e);
};
const handleWaCellClick = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-cell-click', e);
};
const handleWaCellContextmenu = (e) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-cell-contextmenu', e);
};

onMounted(() => {
  const el = elementRef.value;
  if (!el) return;

  el.addEventListener('wa-sort-change', handleWaSortChange);
  el.addEventListener('wa-row-select', handleWaRowSelect);
  el.addEventListener('wa-page-change', handleWaPageChange);
  el.addEventListener('wa-filter-change', handleWaFilterChange);
  el.addEventListener('wa-row-expand', handleWaRowExpand);
  el.addEventListener('wa-row-collapse', handleWaRowCollapse);
  el.addEventListener('wa-data-request', handleWaDataRequest);
  el.addEventListener('wa-data-error', handleWaDataError);
  el.addEventListener('wa-column-move', handleWaColumnMove);
  el.addEventListener('wa-column-resize', handleWaColumnResize);
  el.addEventListener(
    'wa-column-visibility-change',
    handleWaColumnVisibilityChange
  );
  el.addEventListener('wa-column-pin', handleWaColumnPin);
  el.addEventListener('wa-cell-click', handleWaCellClick);
  el.addEventListener('wa-cell-contextmenu', handleWaCellContextmenu);
});

onBeforeUnmount(() => {
  const el = elementRef.value;
  if (!el) return;

  el.removeEventListener('wa-sort-change', handleWaSortChange);
  el.removeEventListener('wa-row-select', handleWaRowSelect);
  el.removeEventListener('wa-page-change', handleWaPageChange);
  el.removeEventListener('wa-filter-change', handleWaFilterChange);
  el.removeEventListener('wa-row-expand', handleWaRowExpand);
  el.removeEventListener('wa-row-collapse', handleWaRowCollapse);
  el.removeEventListener('wa-data-request', handleWaDataRequest);
  el.removeEventListener('wa-data-error', handleWaDataError);
  el.removeEventListener('wa-column-move', handleWaColumnMove);
  el.removeEventListener('wa-column-resize', handleWaColumnResize);
  el.removeEventListener(
    'wa-column-visibility-change',
    handleWaColumnVisibilityChange
  );
  el.removeEventListener('wa-column-pin', handleWaColumnPin);
  el.removeEventListener('wa-cell-click', handleWaCellClick);
  el.removeEventListener('wa-cell-contextmenu', handleWaCellContextmenu);
});

defineExpose({
  pinColumn: (columnId, side) => elementRef.value?.pinColumn?.(columnId, side),
  getColumnPin: (columnId) => elementRef.value?.getColumnPin?.(columnId),
  focus: (options) => elementRef.value?.focus?.(options),
  expandRow: (key) => elementRef.value?.expandRow?.(key),
  collapseRow: (key) => elementRef.value?.collapseRow?.(key),
  expandAllRows: () => elementRef.value?.expandAllRows?.(),
  collapseAllRows: () => elementRef.value?.collapseAllRows?.(),
  getVisibleRows: () => elementRef.value?.getVisibleRows?.(),
  getProcessedRows: () => elementRef.value?.getProcessedRows?.(),
  getColumnFacets: (columnId) => elementRef.value?.getColumnFacets?.(columnId),
  reload: () => elementRef.value?.reload?.(),
  toggleColumn: (columnId, visible) =>
    elementRef.value?.toggleColumn?.(columnId, visible),
  autoSizeColumn: (columnId) => elementRef.value?.autoSizeColumn?.(columnId),
  autoSizeColumns: () => elementRef.value?.autoSizeColumns?.(),
  sizeColumnsToFit: () => elementRef.value?.sizeColumnsToFit?.(),
  scrollToIndex: (index, options) =>
    elementRef.value?.scrollToIndex?.(index, options),
  getDataAsCsv: (options) => elementRef.value?.getDataAsCsv?.(options),
  exportDataAsCsv: (options) => elementRef.value?.exportDataAsCsv?.(options),
  copySelectedRows: (options) => elementRef.value?.copySelectedRows?.(options),
  getState: () => elementRef.value?.getState?.(),
  setState: (state) => elementRef.value?.setState?.(state),
  resetState: () => elementRef.value?.resetState?.(),
  resetColumns: () => elementRef.value?.resetColumns?.(),
  element: elementRef,
});
</script>

<template>
  <wa-data-grid
    ref="elementRef"
    v-bind="hostAttributes()"
    :class="$attrs.class"
  >
    <slot />
  </wa-data-grid>
</template>
