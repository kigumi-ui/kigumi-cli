import {
  forwardRef,
  useRef,
  useCallback,
  useImperativeHandle,
  useEffect,
  useLayoutEffect,
  version,
  type HTMLAttributes,
} from 'react';
import clsx from 'clsx';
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

/**
 * Runs before the element's first update, so it misses no request and no start
 * value. On a server, where layout effects do nothing but warn, a plain effect.
 */
const useEarlyEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/data-grid/data-grid.js'));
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
 *
 * @example
 * ```tsx
 * // Basic usage
 * <DataGrid />
 *
 * // With event handlers
 * <DataGrid
 *   onSortChange={(e) => console.log(e)} />
 *
 * // With ref methods
 * const ref = useRef<DataGridRef>(null);
 * <button onClick={() => ref.current?.focus()}>Call Method</button>
 * <DataGrid ref={ref} />
 * ```
 */
export interface DataGridProps extends Omit<
  HTMLAttributes<HTMLElement>,
  | 'onSortChange'
  | 'onRowSelect'
  | 'onPageChange'
  | 'onFilterChange'
  | 'onRowExpand'
  | 'onRowCollapse'
  | 'onDataRequest'
  | 'onDataError'
  | 'onColumnMove'
  | 'onColumnResize'
  | 'onColumnVisibilityChange'
  | 'onColumnPin'
  | 'onCellClick'
  | 'onCellContextmenu'
  | 'dir'
> {
  /** Your rows, as plain objects */
  data?: WaDataGrid['data'];

  /** What each column shows and can do, as objects such as { field: "name", label: "Name", filterable: true } */
  columns?: WaDataGrid['columns'];

  /** Field that identifies a row, such as id; needed for selected and expanded rows */
  'row-key'?: string;

  /** Accessible name of the grid */
  label?: string;

  /** Lets users select one row or several */
  selectable?: '' | 'single' | 'multiple' | 'none';

  /** Says per row whether it can be selected, given the row */
  selectableRows?: WaDataGrid['selectableRows'];

  /** Selected rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time */
  selectedKeys?: WaDataGrid['selectedKeys'];

  /** Current sorting, such as [{ id: "name", desc: false }]; several entries sort by several columns. Keep the list the same between renders, or the grid takes it as a new one each time */
  sort?: WaDataGrid['sort'];

  /** Once a column is sorted, clicks only turn the direction around */
  'without-sort-removal'?: boolean;

  /** The first click on a column sorts from high to low */
  'sort-desc-first'?: boolean;

  /** How many columns can sort together; 0 for any number */
  'max-multi-sort'?: number;

  /** Current column filters, such as [{ id: "city", value: "Oslo" }]. Keep the list the same between renders, or the grid takes it as a new one each time */
  filters?: WaDataGrid['filters'];

  /** Pause after typing before the server is asked, in milliseconds */
  'filter-debounce'?: number;

  /** Adds a search field above the grid */
  'with-search'?: boolean;

  /** Text in the search field; also searches without the field */
  searchTerm?: WaDataGrid['searchTerm'];

  /** Your own search: given a cell value, the text and the row, it says whether the cell matches */
  searchFn?: WaDataGrid['searchFn'];

  /** Splits the rows into pages */
  paginate?: boolean;

  /** Page on show, where 0 is the first */
  page?: number;

  /** Rows on a page */
  'page-size'?: number;

  /** Page sizes users can pick from, such as [10, 50] */
  pageSizeOptions?: WaDataGrid['pageSizeOptions'];

  /** Loads the rows from your server: it receives sorting, filters, search text, page and an abort signal, and resolves to { rows, total }. Declare it once, since a new function loads again */
  dataSource?: WaDataGrid['dataSource'];

  /** For rows your own code loads: the grid asks with an event, and shows the data, total and loading state you give it */
  server?: boolean;

  /** Number of rows on the server, for the page count */
  total?: number;

  /** Shows that rows are on their way */
  loading?: boolean;

  /** Column to group the rows by, or a list of columns for groups within groups */
  'group-by'?: WaDataGrid['groupBy'];

  /** Turns the rows into a tree: name the field with the rows below, such as files, or pass a function that finds them */
  'child-rows'?: WaDataGrid['childRows'];

  /** In a tree, a match deep down brings its parent rows along */
  'filter-from-leaf-rows'?: boolean;

  /** Adds a panel that opens below a row; returns its content as text, a DOM node or a Lit template */
  rowDetail?: WaDataGrid['rowDetail'];

  /** Open rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time */
  expandedKeys?: WaDataGrid['expandedKeys'];

  /** Your own class names per row, given the row; none with null. Reach them with a stylesheet inside the shadow root */
  rowClass?: WaDataGrid['rowClass'];

  /** Order of the columns, by their ids. Keep the list the same between renders, or the grid takes it as a new one each time */
  columnOrder?: WaDataGrid['columnOrder'];

  /** Lets users drag columns wider or narrower */
  resizable?: boolean;

  /** Lets users drag columns to another place */
  reorderable?: boolean;

  /** Lets users fix columns to an edge while the rest scrolls */
  pinnable?: boolean;

  /** Gives each column header a menu */
  'with-column-menu'?: boolean;

  /** Adds a menu above the grid to show and hide columns */
  'with-columns-menu'?: boolean;

  /** Shades every other row */
  striped?: boolean;

  /** With or without a frame */
  appearance?: 'outlined' | 'plain';

  /** Size of the text and height of the rows */
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';

  onSortChange?: (event: WaSortChangeEvent) => void;

  onRowSelect?: (event: WaRowSelectEvent) => void;

  onPageChange?: (event: WaPageChangeEvent) => void;

  onFilterChange?: (event: WaFilterChangeEvent) => void;

  onRowExpand?: (event: WaRowExpandEvent) => void;

  onRowCollapse?: (event: WaRowCollapseEvent) => void;

  onDataRequest?: (event: WaDataRequestEvent) => void;

  onDataError?: (event: WaDataErrorEvent) => void;

  onColumnMove?: (event: WaColumnMoveEvent) => void;

  onColumnResize?: (event: WaColumnResizeEvent) => void;

  onColumnVisibilityChange?: (event: WaColumnVisibilityChangeEvent) => void;

  onColumnPin?: (event: WaColumnPinEvent) => void;

  onCellClick?: (event: WaCellClickEvent) => void;

  onCellContextmenu?: (event: WaCellContextmenuEvent) => void;
}

export interface DataGridRef {
  pinColumn: (columnId: string, side: 'left' | 'right' | false) => void;

  getColumnPin: (columnId: string) => 'left' | 'right' | false | undefined;

  focus: (options?: FocusOptions) => void;

  expandRow: (key: string | number) => void;

  collapseRow: (key: string | number) => void;

  expandAllRows: () => void;

  collapseAllRows: () => void;

  getVisibleRows: () => Record<string, unknown>[] | undefined;

  getProcessedRows: () => Record<string, unknown>[] | undefined;

  getColumnFacets: (columnId: string) =>
    | {
        uniqueValues: Map<unknown, number>;
        minMax: [number, number] | undefined;
      }
    | undefined;

  reload: () => void;

  toggleColumn: (columnId: string, visible?: boolean) => void;

  autoSizeColumn: (columnId: string) => void;

  autoSizeColumns: () => void;

  sizeColumnsToFit: () => void;

  scrollToIndex: (
    index: number,
    options?: { align?: 'start' | 'center' | 'end' }
  ) => void;

  getDataAsCsv: (options?: {
    columnIds?: string[];
    includeHeaders?: boolean;
    delimiter?: string;
    escapeFormulas?: boolean;
  }) => string | undefined;

  exportDataAsCsv: (options?: {
    fileName?: string;
    columnIds?: string[];
    includeHeaders?: boolean;
    delimiter?: string;
    escapeFormulas?: boolean;
  }) => void;

  copySelectedRows: (options?: {
    columnIds?: string[];
    includeHeaders?: boolean;
    format?: 'tsv' | 'csv';
    escapeFormulas?: boolean;
  }) => Promise<number> | undefined;

  getState: () => DataGridState | undefined;

  setState: (state: DataGridState) => void;

  resetState: () => void;

  resetColumns: () => void;
  /** Reference to the underlying HTML element */
  element: WaDataGrid | null;
}

export const DataGrid = forwardRef<DataGridRef, DataGridProps>(
  (
    {
      children,
      className,
      onSortChange,
      onRowSelect,
      onPageChange,
      onFilterChange,
      onRowExpand,
      onRowCollapse,
      onDataRequest,
      onDataError,
      onColumnMove,
      onColumnResize,
      onColumnVisibilityChange,
      onColumnPin,
      onCellClick,
      onCellContextmenu,
      data,
      columns,
      selectableRows,
      selectedKeys,
      sort,
      filters,
      searchTerm,
      searchFn,
      pageSizeOptions,
      dataSource,
      'group-by': groupBy,
      'child-rows': childRows,
      rowDetail,
      expandedKeys,
      rowClass,
      columnOrder,
      ...props
    },
    ref
  ) => {
    const datagridRef = useRef<WaDataGrid | null>(null);
    const setDataGridRef = useCallback((el: WaDataGrid | null) => {
      datagridRef.current = el;
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        pinColumn: (columnId: string, side: 'left' | 'right' | false) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.pinColumn === 'function'
          ) {
            datagridRef.current.pinColumn(columnId, side);
          }
        },
        getColumnPin: (columnId: string) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.getColumnPin === 'function'
          ) {
            return datagridRef.current.getColumnPin(columnId);
          }
          return undefined;
        },
        focus: (options?: FocusOptions) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.focus === 'function'
          ) {
            datagridRef.current.focus(options);
          }
        },
        expandRow: (key: string | number) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.expandRow === 'function'
          ) {
            datagridRef.current.expandRow(key);
          }
        },
        collapseRow: (key: string | number) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.collapseRow === 'function'
          ) {
            datagridRef.current.collapseRow(key);
          }
        },
        expandAllRows: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.expandAllRows === 'function'
          ) {
            datagridRef.current.expandAllRows();
          }
        },
        collapseAllRows: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.collapseAllRows === 'function'
          ) {
            datagridRef.current.collapseAllRows();
          }
        },
        getVisibleRows: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.getVisibleRows === 'function'
          ) {
            return datagridRef.current.getVisibleRows();
          }
          return undefined;
        },
        getProcessedRows: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.getProcessedRows === 'function'
          ) {
            return datagridRef.current.getProcessedRows();
          }
          return undefined;
        },
        getColumnFacets: (columnId: string) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.getColumnFacets === 'function'
          ) {
            return datagridRef.current.getColumnFacets(columnId);
          }
          return undefined;
        },
        reload: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.reload === 'function'
          ) {
            datagridRef.current.reload();
          }
        },
        toggleColumn: (columnId: string, visible?: boolean) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.toggleColumn === 'function'
          ) {
            datagridRef.current.toggleColumn(columnId, visible);
          }
        },
        autoSizeColumn: (columnId: string) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.autoSizeColumn === 'function'
          ) {
            datagridRef.current.autoSizeColumn(columnId);
          }
        },
        autoSizeColumns: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.autoSizeColumns === 'function'
          ) {
            datagridRef.current.autoSizeColumns();
          }
        },
        sizeColumnsToFit: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.sizeColumnsToFit === 'function'
          ) {
            datagridRef.current.sizeColumnsToFit();
          }
        },
        scrollToIndex: (
          index: number,
          options?: { align?: 'start' | 'center' | 'end' }
        ) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.scrollToIndex === 'function'
          ) {
            datagridRef.current.scrollToIndex(index, options);
          }
        },
        getDataAsCsv: (options?: {
          columnIds?: string[];
          includeHeaders?: boolean;
          delimiter?: string;
          escapeFormulas?: boolean;
        }) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.getDataAsCsv === 'function'
          ) {
            return datagridRef.current.getDataAsCsv(options);
          }
          return undefined;
        },
        exportDataAsCsv: (options?: {
          fileName?: string;
          columnIds?: string[];
          includeHeaders?: boolean;
          delimiter?: string;
          escapeFormulas?: boolean;
        }) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.exportDataAsCsv === 'function'
          ) {
            datagridRef.current.exportDataAsCsv(options);
          }
        },
        copySelectedRows: (options?: {
          columnIds?: string[];
          includeHeaders?: boolean;
          format?: 'tsv' | 'csv';
          escapeFormulas?: boolean;
        }) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.copySelectedRows === 'function'
          ) {
            return datagridRef.current.copySelectedRows(options);
          }
          return undefined;
        },
        getState: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.getState === 'function'
          ) {
            return datagridRef.current.getState();
          }
          return undefined;
        },
        setState: (state: DataGridState) => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.setState === 'function'
          ) {
            datagridRef.current.setState(state);
          }
        },
        resetState: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.resetState === 'function'
          ) {
            datagridRef.current.resetState();
          }
        },
        resetColumns: () => {
          if (
            datagridRef.current &&
            typeof datagridRef.current.resetColumns === 'function'
          ) {
            datagridRef.current.resetColumns();
          }
        },
        get element() {
          return datagridRef.current;
        },
      }),
      []
    );

    useEarlyEffect(() => {
      ensureLoaded();
      const el = datagridRef.current;
      if (!el) return;

      const handleWaSortChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onSortChange) onSortChange(e as WaSortChangeEvent);
      };

      const handleWaRowSelect = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onRowSelect) onRowSelect(e as WaRowSelectEvent);
      };

      const handleWaPageChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onPageChange) onPageChange(e as WaPageChangeEvent);
      };

      const handleWaFilterChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onFilterChange) onFilterChange(e as WaFilterChangeEvent);
      };

      const handleWaRowExpand = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onRowExpand) onRowExpand(e as WaRowExpandEvent);
      };

      const handleWaRowCollapse = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onRowCollapse) onRowCollapse(e as WaRowCollapseEvent);
      };

      const handleWaDataRequest = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onDataRequest) onDataRequest(e as WaDataRequestEvent);
      };

      const handleWaDataError = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onDataError) onDataError(e as WaDataErrorEvent);
      };

      const handleWaColumnMove = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onColumnMove) onColumnMove(e as WaColumnMoveEvent);
      };

      const handleWaColumnResize = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onColumnResize) onColumnResize(e as WaColumnResizeEvent);
      };

      const handleWaColumnVisibilityChange = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onColumnVisibilityChange)
          onColumnVisibilityChange(e as WaColumnVisibilityChangeEvent);
      };

      const handleWaColumnPin = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onColumnPin) onColumnPin(e as WaColumnPinEvent);
      };

      const handleWaCellClick = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onCellClick) onCellClick(e as WaCellClickEvent);
      };

      const handleWaCellContextmenu = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        if (onCellContextmenu) onCellContextmenu(e as WaCellContextmenuEvent);
      };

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

      return () => {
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
      };
    }, [
      onSortChange,
      onRowSelect,
      onPageChange,
      onFilterChange,
      onRowExpand,
      onRowCollapse,
      onDataRequest,
      onDataError,
      onColumnMove,
      onColumnResize,
      onColumnVisibilityChange,
      onColumnPin,
      onCellClick,
      onCellContextmenu,
    ]);

    const dataSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      return whenReady(el, 'rendered', () => {
        if (data !== undefined) {
          if (dataSet.current) {
            el.data = data;
          } else {
            if (data.length > 0) el.data = data;
          }
          dataSet.current = true;
        } else if (dataSet.current) {
          restoreProperty(el, 'data');
          dataSet.current = false;
        }
      });
    }, [data]);

    const columnsSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (columns !== undefined) {
        el.columns = columns;
        columnsSet.current = true;
      } else if (columnsSet.current) {
        restoreProperty(el, 'columns');
        columnsSet.current = false;
      }
    }, [columns]);

    const selectableRowsSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (selectableRows !== undefined) {
        el.selectableRows = selectableRows;
        selectableRowsSet.current = true;
      } else if (selectableRowsSet.current) {
        restoreProperty(el, 'selectableRows');
        selectableRowsSet.current = false;
      }
    }, [selectableRows]);

    const selectedKeysSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      return whenReady(el, 'rendered', () => {
        if (selectedKeys !== undefined) {
          el.selectedKeys = selectedKeys;
          selectedKeysSet.current = true;
        } else if (selectedKeysSet.current) {
          restoreProperty(el, 'selectedKeys');
          selectedKeysSet.current = false;
        }
      });
    }, [selectedKeys]);

    const sortSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      return whenReady(el, 'registered', () => {
        if (sort !== undefined) {
          if (differs(el.sort, sort)) el.sort = sort;
          sortSet.current = true;
        } else if (sortSet.current) {
          restoreProperty(el, 'sort');
          sortSet.current = false;
        }
      });
    }, [sort]);

    const filtersSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      return whenReady(el, 'registered', () => {
        if (filters !== undefined) {
          if (filtersSet.current) {
            if (differs(el.filters, filters)) el.filters = filters;
          } else {
            el.setState?.({
              version: 1,
              filters: filters,
              page: (el as unknown as { page: number }).page,
            });
          }
          filtersSet.current = true;
        } else if (filtersSet.current) {
          restoreProperty(el, 'filters');
          filtersSet.current = false;
        }
      });
    }, [filters]);

    const searchTermSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (searchTerm !== undefined) {
        el.searchTerm = searchTerm;
        searchTermSet.current = true;
      } else if (searchTermSet.current) {
        restoreProperty(el, 'searchTerm');
        searchTermSet.current = false;
      }
    }, [searchTerm]);

    const searchFnSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (searchFn !== undefined) {
        el.searchFn = searchFn;
        searchFnSet.current = true;
      } else if (searchFnSet.current) {
        restoreProperty(el, 'searchFn');
        searchFnSet.current = false;
      }
    }, [searchFn]);

    const pageSizeOptionsSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (pageSizeOptions !== undefined) {
        el.pageSizeOptions = pageSizeOptions;
        pageSizeOptionsSet.current = true;
      } else if (pageSizeOptionsSet.current) {
        restoreProperty(el, 'pageSizeOptions');
        pageSizeOptionsSet.current = false;
      }
    }, [pageSizeOptions]);

    const dataSourceSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (dataSource !== undefined) {
        el.dataSource = dataSource;
        dataSourceSet.current = true;
      } else if (dataSourceSet.current) {
        restoreProperty(el, 'dataSource');
        dataSourceSet.current = false;
      }
    }, [dataSource]);

    const groupBySet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (groupBy !== undefined) {
        el.groupBy = groupBy;
        groupBySet.current = true;
      } else if (groupBySet.current) {
        restoreProperty(el, 'groupBy');
        groupBySet.current = false;
      }
    }, [groupBy]);

    const childRowsSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (childRows !== undefined) {
        el.childRows = childRows;
        childRowsSet.current = true;
      } else if (childRowsSet.current) {
        restoreProperty(el, 'childRows');
        childRowsSet.current = false;
      }
    }, [childRows]);

    const rowDetailSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (rowDetail !== undefined) {
        el.rowDetail = rowDetail;
        rowDetailSet.current = true;
      } else if (rowDetailSet.current) {
        restoreProperty(el, 'rowDetail');
        rowDetailSet.current = false;
      }
    }, [rowDetail]);

    const expandedKeysSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      return whenReady(el, 'rendered', () => {
        if (expandedKeys !== undefined) {
          el.expandedKeys = expandedKeys;
          expandedKeysSet.current = true;
        } else if (expandedKeysSet.current) {
          restoreProperty(el, 'expandedKeys');
          expandedKeysSet.current = false;
        }
      });
    }, [expandedKeys]);

    const rowClassSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      if (rowClass !== undefined) {
        el.rowClass = rowClass;
        rowClassSet.current = true;
      } else if (rowClassSet.current) {
        restoreProperty(el, 'rowClass');
        rowClassSet.current = false;
      }
    }, [rowClass]);

    const columnOrderSet = useRef(false);
    useEarlyEffect(() => {
      const el = datagridRef.current;
      if (!el) return;
      return whenReady(el, 'rendered', () => {
        if (columnOrder !== undefined) {
          el.columnOrder = columnOrder;
          columnOrderSet.current = true;
        } else if (columnOrderSet.current) {
          restoreProperty(el, 'columnOrder');
          columnOrderSet.current = false;
        }
      });
    }, [columnOrder]);

    return (
      <wa-data-grid
        ref={setDataGridRef}
        class={clsx('DataGrid', className)}
        {...hostProps({ suppressHydrationWarning: true, ...props })}
      >
        {children}
      </wa-data-grid>
    );
  }
);

DataGrid.displayName = 'DataGrid';
