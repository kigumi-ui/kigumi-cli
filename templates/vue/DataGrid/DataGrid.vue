<script setup lang="ts">
import { ref, onMounted, useAttrs, onBeforeUnmount, watch } from 'vue';
import type WaDataGrid from '@awesome.me/webawesome/dist/components/data-grid/data-grid.js';
import type { DataGridState } from '@awesome.me/webawesome/dist/components/data-grid/data-grid.js';
import type { WaCellClickEvent } from '@awesome.me/webawesome/dist/events/cell-click.js';
import type { WaCellContextmenuEvent } from '@awesome.me/webawesome/dist/events/cell-context-menu.js';
import type { WaColumnMoveEvent } from '@awesome.me/webawesome/dist/events/column-move.js';
import type { WaColumnPinEvent } from '@awesome.me/webawesome/dist/events/column-pin.js';
import type { WaColumnResizeEvent } from '@awesome.me/webawesome/dist/events/column-resize.js';
import type { WaColumnVisibilityChangeEvent } from '@awesome.me/webawesome/dist/events/column-visibility-change.js';
import type { WaDataErrorEvent } from '@awesome.me/webawesome/dist/events/data-error.js';
import type { WaDataRequestEvent } from '@awesome.me/webawesome/dist/events/data-request.js';
import type { WaFilterChangeEvent } from '@awesome.me/webawesome/dist/events/filter-change.js';
import type { WaPageChangeEvent } from '@awesome.me/webawesome/dist/events/page-change.js';
import type { WaRowCollapseEvent } from '@awesome.me/webawesome/dist/events/row-collapse.js';
import type { WaRowExpandEvent } from '@awesome.me/webawesome/dist/events/row-expand.js';
import type { WaRowSelectEvent } from '@awesome.me/webawesome/dist/events/row-select.js';
import type { WaSortChangeEvent } from '@awesome.me/webawesome/dist/events/sort-change.js';
import './DataGrid.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/data-grid/data-grid.js'));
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
 * Run `apply` once the element is registered, or has rendered as well: it
 * loses or misreads some settings that are there earlier. Returns a function
 * that calls it off.
 */
function whenReady(
  el: HTMLElement,
  moment: 'registered' | 'rendered',
  apply: () => void
): () => void {
  if (moment === 'registered' && customElements.get(el.localName)) {
    apply();
    return () => {};
  }
  let wanted = true;
  void customElements.whenDefined(el.localName).then(async () => {
    if (moment === 'rendered')
      await (el as { updateComplete?: Promise<unknown> }).updateComplete;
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
function differs(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) !== JSON.stringify(b);
}

/**
 * A table for many rows, with sorting, filters, selection, pages, groups and server data
 */
export interface DataGridProps {
  data?: WaDataGrid['data'];
  columns?: WaDataGrid['columns'];
  'row-key'?: string;
  label?: string;
  selectable?: '' | 'single' | 'multiple' | 'none';
  selectableRows?: WaDataGrid['selectableRows'];
  selectedKeys?: WaDataGrid['selectedKeys'];
  sort?: WaDataGrid['sort'];
  'without-sort-removal'?: boolean;
  'sort-desc-first'?: boolean;
  'max-multi-sort'?: number;
  filters?: WaDataGrid['filters'];
  'filter-debounce'?: number;
  'with-search'?: boolean;
  searchTerm?: WaDataGrid['searchTerm'];
  searchFn?: WaDataGrid['searchFn'];
  paginate?: boolean;
  page?: number;
  'page-size'?: number;
  pageSizeOptions?: WaDataGrid['pageSizeOptions'];
  dataSource?: WaDataGrid['dataSource'];
  server?: boolean;
  total?: number;
  loading?: boolean;
  groupBy?: WaDataGrid['groupBy'];
  childRows?: WaDataGrid['childRows'];
  'filter-from-leaf-rows'?: boolean;
  rowDetail?: WaDataGrid['rowDetail'];
  expandedKeys?: WaDataGrid['expandedKeys'];
  rowClass?: WaDataGrid['rowClass'];
  columnOrder?: WaDataGrid['columnOrder'];
  resizable?: boolean;
  reorderable?: boolean;
  pinnable?: boolean;
  'with-column-menu'?: boolean;
  'with-columns-menu'?: boolean;
  striped?: boolean;
  appearance?: 'outlined' | 'plain';
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
}

const props = defineProps<DataGridProps>();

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
  'wa-sort-change': [event: WaSortChangeEvent];
  'wa-row-select': [event: WaRowSelectEvent];
  'wa-page-change': [event: WaPageChangeEvent];
  'wa-filter-change': [event: WaFilterChangeEvent];
  'wa-row-expand': [event: WaRowExpandEvent];
  'wa-row-collapse': [event: WaRowCollapseEvent];
  'wa-data-request': [event: WaDataRequestEvent];
  'wa-data-error': [event: WaDataErrorEvent];
  'wa-column-move': [event: WaColumnMoveEvent];
  'wa-column-resize': [event: WaColumnResizeEvent];
  'wa-column-visibility-change': [event: WaColumnVisibilityChangeEvent];
  'wa-column-pin': [event: WaColumnPinEvent];
  'wa-cell-click': [event: WaCellClickEvent];
  'wa-cell-contextmenu': [event: WaCellContextmenuEvent];
}>();

const elementRef = ref<WaDataGrid | null>(null);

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
      el.setState?.({
        version: 1,
        filters: props.filters,
        page: (el as unknown as { page: number }).page,
      });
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

const handleWaSortChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-sort-change', e as WaSortChangeEvent);
};
const handleWaRowSelect = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-row-select', e as WaRowSelectEvent);
};
const handleWaPageChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-page-change', e as WaPageChangeEvent);
};
const handleWaFilterChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-filter-change', e as WaFilterChangeEvent);
};
const handleWaRowExpand = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-row-expand', e as WaRowExpandEvent);
};
const handleWaRowCollapse = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-row-collapse', e as WaRowCollapseEvent);
};
const handleWaDataRequest = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-data-request', e as WaDataRequestEvent);
};
const handleWaDataError = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-data-error', e as WaDataErrorEvent);
};
const handleWaColumnMove = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-move', e as WaColumnMoveEvent);
};
const handleWaColumnResize = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-resize', e as WaColumnResizeEvent);
};
const handleWaColumnVisibilityChange = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-visibility-change', e as WaColumnVisibilityChangeEvent);
};
const handleWaColumnPin = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-column-pin', e as WaColumnPinEvent);
};
const handleWaCellClick = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-cell-click', e as WaCellClickEvent);
};
const handleWaCellContextmenu = (e: Event) => {
  if (e.target !== e.currentTarget) return;
  emit('wa-cell-contextmenu', e as WaCellContextmenuEvent);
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
  pinColumn: (columnId: string, side: 'left' | 'right' | false) =>
    elementRef.value?.pinColumn?.(columnId, side),
  getColumnPin: (columnId: string) =>
    elementRef.value?.getColumnPin?.(columnId),
  focus: (options?: FocusOptions) => elementRef.value?.focus?.(options),
  expandRow: (key: string | number) => elementRef.value?.expandRow?.(key),
  collapseRow: (key: string | number) => elementRef.value?.collapseRow?.(key),
  expandAllRows: () => elementRef.value?.expandAllRows?.(),
  collapseAllRows: () => elementRef.value?.collapseAllRows?.(),
  getVisibleRows: () => elementRef.value?.getVisibleRows?.(),
  getProcessedRows: () => elementRef.value?.getProcessedRows?.(),
  getColumnFacets: (columnId: string) =>
    elementRef.value?.getColumnFacets?.(columnId),
  reload: () => elementRef.value?.reload?.(),
  toggleColumn: (columnId: string, visible?: boolean) =>
    elementRef.value?.toggleColumn?.(columnId, visible),
  autoSizeColumn: (columnId: string) =>
    elementRef.value?.autoSizeColumn?.(columnId),
  autoSizeColumns: () => elementRef.value?.autoSizeColumns?.(),
  sizeColumnsToFit: () => elementRef.value?.sizeColumnsToFit?.(),
  scrollToIndex: (
    index: number,
    options?: { align?: 'start' | 'center' | 'end' }
  ) => elementRef.value?.scrollToIndex?.(index, options),
  getDataAsCsv: (options?: {
    columnIds?: string[];
    includeHeaders?: boolean;
    delimiter?: string;
    escapeFormulas?: boolean;
  }) => elementRef.value?.getDataAsCsv?.(options),
  exportDataAsCsv: (options?: {
    fileName?: string;
    columnIds?: string[];
    includeHeaders?: boolean;
    delimiter?: string;
    escapeFormulas?: boolean;
  }) => elementRef.value?.exportDataAsCsv?.(options),
  copySelectedRows: (options?: {
    columnIds?: string[];
    includeHeaders?: boolean;
    format?: 'tsv' | 'csv';
    escapeFormulas?: boolean;
  }) => elementRef.value?.copySelectedRows?.(options),
  getState: () => elementRef.value?.getState?.(),
  setState: (state: DataGridState) => elementRef.value?.setState?.(state),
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
