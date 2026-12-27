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
} from '@angular/core';
import type WaElement from '@awesome.me/webawesome/dist/components/data-grid/data-grid.js';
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
 *
 * @see https://webawesome.com/docs/components/data-grid
 */
@Component({
  selector: 'k-data-grid',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <wa-data-grid
      #element
      [attr.row-key]="rowKey"
      [attr.label]="label"
      [attr.selectable]="selectable"
      [attr.without-sort-removal]="withoutSortRemoval || null"
      [attr.sort-desc-first]="sortDescFirst || null"
      [attr.max-multi-sort]="maxMultiSort"
      [attr.filter-debounce]="filterDebounce"
      [attr.with-search]="withSearch || null"
      [attr.paginate]="paginate || null"
      [attr.page]="page"
      [attr.page-size]="pageSize"
      [attr.server]="server || null"
      [attr.total]="total"
      [attr.loading]="loading || null"
      [attr.filter-from-leaf-rows]="filterFromLeafRows || null"
      [attr.resizable]="resizable || null"
      [attr.reorderable]="reorderable || null"
      [attr.pinnable]="pinnable || null"
      [attr.with-column-menu]="withColumnMenu || null"
      [attr.with-columns-menu]="withColumnsMenu || null"
      [attr.striped]="striped || null"
      [attr.appearance]="appearance"
      [attr.size]="size"
    >
      <ng-content />
    </wa-data-grid>
  `,
  styleUrl: './data-grid.component.css',
})
export class DataGridComponent implements AfterViewInit, OnDestroy, OnChanges {
  @ViewChild('element', { static: true }) elementRef!: ElementRef<WaElement>;
  private hostRef = inject(ElementRef<HTMLElement>);

  /** Your rows, as plain objects */
  @Input() data?: WaElement['data'];
  /** What each column shows and can do, as objects such as { field: "name", label: "Name", filterable: true } */
  @Input() columns?: WaElement['columns'];
  /** Field that identifies a row, such as id; needed for selected and expanded rows */
  @Input() rowKey?: string;
  /** Accessible name of the grid */
  @Input() label?: string;
  /** Lets users select one row or several */
  @Input() selectable?: '' | 'single' | 'multiple' | 'none';
  /** Says per row whether it can be selected, given the row */
  @Input() selectableRows?: WaElement['selectableRows'];
  /** Selected rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time */
  @Input() selectedKeys?: WaElement['selectedKeys'];
  /** Current sorting, such as [{ id: "name", desc: false }]; several entries sort by several columns. Keep the list the same between renders, or the grid takes it as a new one each time */
  @Input() sort?: WaElement['sort'];
  /** Once a column is sorted, clicks only turn the direction around */
  @Input() withoutSortRemoval?: boolean;
  /** The first click on a column sorts from high to low */
  @Input() sortDescFirst?: boolean;
  /** How many columns can sort together; 0 for any number */
  @Input() maxMultiSort?: number;
  /** Current column filters, such as [{ id: "city", value: "Oslo" }]. Keep the list the same between renders, or the grid takes it as a new one each time */
  @Input() filters?: WaElement['filters'];
  /** Pause after typing before the server is asked, in milliseconds */
  @Input() filterDebounce?: number;
  /** Adds a search field above the grid */
  @Input() withSearch?: boolean;
  /** Text in the search field; also searches without the field */
  @Input() searchTerm?: WaElement['searchTerm'];
  /** Your own search: given a cell value, the text and the row, it says whether the cell matches */
  @Input() searchFn?: WaElement['searchFn'];
  /** Splits the rows into pages */
  @Input() paginate?: boolean;
  /** Page on show, where 0 is the first */
  @Input() page?: number;
  /** Rows on a page */
  @Input() pageSize?: number;
  /** Page sizes users can pick from, such as [10, 50] */
  @Input() pageSizeOptions?: WaElement['pageSizeOptions'];
  /** Loads the rows from your server: it receives sorting, filters, search text, page and an abort signal, and resolves to { rows, total }. Declare it once, since a new function loads again */
  @Input() dataSource?: WaElement['dataSource'];
  /** For rows your own code loads: the grid asks with an event, and shows the data, total and loading state you give it */
  @Input() server?: boolean;
  /** Number of rows on the server, for the page count */
  @Input() total?: number;
  /** Shows that rows are on their way */
  @Input() loading?: boolean;
  /** Column to group the rows by, or a list of columns for groups within groups */
  @Input() groupBy?: WaElement['groupBy'];
  /** Turns the rows into a tree: name the field with the rows below, such as files, or pass a function that finds them */
  @Input() childRows?: WaElement['childRows'];
  /** In a tree, a match deep down brings its parent rows along */
  @Input() filterFromLeafRows?: boolean;
  /** Adds a panel that opens below a row; returns its content as text, a DOM node or a Lit template */
  @Input() rowDetail?: WaElement['rowDetail'];
  /** Open rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time */
  @Input() expandedKeys?: WaElement['expandedKeys'];
  /** Your own class names per row, given the row; none with null. Reach them with a stylesheet inside the shadow root */
  @Input() rowClass?: WaElement['rowClass'];
  /** Order of the columns, by their ids. Keep the list the same between renders, or the grid takes it as a new one each time */
  @Input() columnOrder?: WaElement['columnOrder'];
  /** Lets users drag columns wider or narrower */
  @Input() resizable?: boolean;
  /** Lets users drag columns to another place */
  @Input() reorderable?: boolean;
  /** Lets users fix columns to an edge while the rest scrolls */
  @Input() pinnable?: boolean;
  /** Gives each column header a menu */
  @Input() withColumnMenu?: boolean;
  /** Adds a menu above the grid to show and hide columns */
  @Input() withColumnsMenu?: boolean;
  /** Shades every other row */
  @Input() striped?: boolean;
  /** With or without a frame */
  @Input() appearance?: 'outlined' | 'plain';
  /** Size of the text and height of the rows */
  @Input() size?: 'xs' | 's' | 'm' | 'l' | 'xl';

  @Output() sortChange = new EventEmitter<WaSortChangeEvent>();
  @Output() rowSelect = new EventEmitter<WaRowSelectEvent>();
  @Output() pageChange = new EventEmitter<WaPageChangeEvent>();
  @Output() filterChange = new EventEmitter<WaFilterChangeEvent>();
  @Output() rowExpand = new EventEmitter<WaRowExpandEvent>();
  @Output() rowCollapse = new EventEmitter<WaRowCollapseEvent>();
  @Output() dataRequest = new EventEmitter<WaDataRequestEvent>();
  @Output() dataError = new EventEmitter<WaDataErrorEvent>();
  @Output() columnMove = new EventEmitter<WaColumnMoveEvent>();
  @Output() columnResize = new EventEmitter<WaColumnResizeEvent>();
  @Output() columnVisibilityChange =
    new EventEmitter<WaColumnVisibilityChangeEvent>();
  @Output() columnPin = new EventEmitter<WaColumnPinEvent>();
  @Output() cellClick = new EventEmitter<WaCellClickEvent>();
  @Output() cellContextmenu = new EventEmitter<WaCellContextmenuEvent>();

  private cleanups: (() => void)[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    const el = this.elementRef.nativeElement;
    // Set as properties: no attribute carries every value.
    const dataChange = changes['data'];
    if (dataChange) {
      whenReady(el, 'rendered', () => {
        if (this.data !== undefined) {
          if (dataChange.firstChange) {
            if (this.data.length > 0) el.data = this.data;
          } else {
            el.data = this.data;
          }
        } else if (!dataChange.firstChange) restoreProperty(el, 'data');
      });
    }
    const columnsChange = changes['columns'];
    if (columnsChange) {
      if (this.columns !== undefined) el.columns = this.columns;
      else if (!columnsChange.firstChange) restoreProperty(el, 'columns');
    }
    const selectableRowsChange = changes['selectableRows'];
    if (selectableRowsChange) {
      if (this.selectableRows !== undefined)
        el.selectableRows = this.selectableRows;
      else if (!selectableRowsChange.firstChange)
        restoreProperty(el, 'selectableRows');
    }
    const selectedKeysChange = changes['selectedKeys'];
    if (selectedKeysChange) {
      whenReady(el, 'rendered', () => {
        if (this.selectedKeys !== undefined) {
          el.selectedKeys = this.selectedKeys;
        } else if (!selectedKeysChange.firstChange)
          restoreProperty(el, 'selectedKeys');
      });
    }
    const sortChange = changes['sort'];
    if (sortChange) {
      whenReady(el, 'registered', () => {
        if (this.sort !== undefined) {
          if (differs(el.sort, this.sort)) el.sort = this.sort;
        } else if (!sortChange.firstChange) restoreProperty(el, 'sort');
      });
    }
    const filtersChange = changes['filters'];
    if (filtersChange) {
      whenReady(el, 'registered', () => {
        if (this.filters !== undefined) {
          if (filtersChange.firstChange) {
            el.setState?.({
              version: 1,
              filters: this.filters,
              page: (el as unknown as { page: number }).page,
            });
          } else {
            if (differs(el.filters, this.filters)) el.filters = this.filters;
          }
        } else if (!filtersChange.firstChange) restoreProperty(el, 'filters');
      });
    }
    const searchTermChange = changes['searchTerm'];
    if (searchTermChange) {
      if (this.searchTerm !== undefined) el.searchTerm = this.searchTerm;
      else if (!searchTermChange.firstChange) restoreProperty(el, 'searchTerm');
    }
    const searchFnChange = changes['searchFn'];
    if (searchFnChange) {
      if (this.searchFn !== undefined) el.searchFn = this.searchFn;
      else if (!searchFnChange.firstChange) restoreProperty(el, 'searchFn');
    }
    const pageSizeOptionsChange = changes['pageSizeOptions'];
    if (pageSizeOptionsChange) {
      if (this.pageSizeOptions !== undefined)
        el.pageSizeOptions = this.pageSizeOptions;
      else if (!pageSizeOptionsChange.firstChange)
        restoreProperty(el, 'pageSizeOptions');
    }
    const dataSourceChange = changes['dataSource'];
    if (dataSourceChange) {
      if (this.dataSource !== undefined) el.dataSource = this.dataSource;
      else if (!dataSourceChange.firstChange) restoreProperty(el, 'dataSource');
    }
    const groupByChange = changes['groupBy'];
    if (groupByChange) {
      if (this.groupBy !== undefined) el.groupBy = this.groupBy;
      else if (!groupByChange.firstChange) restoreProperty(el, 'groupBy');
    }
    const childRowsChange = changes['childRows'];
    if (childRowsChange) {
      if (this.childRows !== undefined) el.childRows = this.childRows;
      else if (!childRowsChange.firstChange) restoreProperty(el, 'childRows');
    }
    const rowDetailChange = changes['rowDetail'];
    if (rowDetailChange) {
      if (this.rowDetail !== undefined) el.rowDetail = this.rowDetail;
      else if (!rowDetailChange.firstChange) restoreProperty(el, 'rowDetail');
    }
    const expandedKeysChange = changes['expandedKeys'];
    if (expandedKeysChange) {
      whenReady(el, 'rendered', () => {
        if (this.expandedKeys !== undefined) {
          el.expandedKeys = this.expandedKeys;
        } else if (!expandedKeysChange.firstChange)
          restoreProperty(el, 'expandedKeys');
      });
    }
    const rowClassChange = changes['rowClass'];
    if (rowClassChange) {
      if (this.rowClass !== undefined) el.rowClass = this.rowClass;
      else if (!rowClassChange.firstChange) restoreProperty(el, 'rowClass');
    }
    const columnOrderChange = changes['columnOrder'];
    if (columnOrderChange) {
      whenReady(el, 'rendered', () => {
        if (this.columnOrder !== undefined) {
          el.columnOrder = this.columnOrder;
        } else if (!columnOrderChange.firstChange)
          restoreProperty(el, 'columnOrder');
      });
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

    const handleSortChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.sortChange.emit(e as WaSortChangeEvent);
    };
    el.addEventListener('wa-sort-change', handleSortChange);
    this.cleanups.push(() =>
      el.removeEventListener('wa-sort-change', handleSortChange)
    );
    const handleRowSelect = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.rowSelect.emit(e as WaRowSelectEvent);
    };
    el.addEventListener('wa-row-select', handleRowSelect);
    this.cleanups.push(() =>
      el.removeEventListener('wa-row-select', handleRowSelect)
    );
    const handlePageChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.pageChange.emit(e as WaPageChangeEvent);
    };
    el.addEventListener('wa-page-change', handlePageChange);
    this.cleanups.push(() =>
      el.removeEventListener('wa-page-change', handlePageChange)
    );
    const handleFilterChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.filterChange.emit(e as WaFilterChangeEvent);
    };
    el.addEventListener('wa-filter-change', handleFilterChange);
    this.cleanups.push(() =>
      el.removeEventListener('wa-filter-change', handleFilterChange)
    );
    const handleRowExpand = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.rowExpand.emit(e as WaRowExpandEvent);
    };
    el.addEventListener('wa-row-expand', handleRowExpand);
    this.cleanups.push(() =>
      el.removeEventListener('wa-row-expand', handleRowExpand)
    );
    const handleRowCollapse = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.rowCollapse.emit(e as WaRowCollapseEvent);
    };
    el.addEventListener('wa-row-collapse', handleRowCollapse);
    this.cleanups.push(() =>
      el.removeEventListener('wa-row-collapse', handleRowCollapse)
    );
    const handleDataRequest = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.dataRequest.emit(e as WaDataRequestEvent);
    };
    el.addEventListener('wa-data-request', handleDataRequest);
    this.cleanups.push(() =>
      el.removeEventListener('wa-data-request', handleDataRequest)
    );
    const handleDataError = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.dataError.emit(e as WaDataErrorEvent);
    };
    el.addEventListener('wa-data-error', handleDataError);
    this.cleanups.push(() =>
      el.removeEventListener('wa-data-error', handleDataError)
    );
    const handleColumnMove = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.columnMove.emit(e as WaColumnMoveEvent);
    };
    el.addEventListener('wa-column-move', handleColumnMove);
    this.cleanups.push(() =>
      el.removeEventListener('wa-column-move', handleColumnMove)
    );
    const handleColumnResize = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.columnResize.emit(e as WaColumnResizeEvent);
    };
    el.addEventListener('wa-column-resize', handleColumnResize);
    this.cleanups.push(() =>
      el.removeEventListener('wa-column-resize', handleColumnResize)
    );
    const handleColumnVisibilityChange = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.columnVisibilityChange.emit(e as WaColumnVisibilityChangeEvent);
    };
    el.addEventListener(
      'wa-column-visibility-change',
      handleColumnVisibilityChange
    );
    this.cleanups.push(() =>
      el.removeEventListener(
        'wa-column-visibility-change',
        handleColumnVisibilityChange
      )
    );
    const handleColumnPin = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.columnPin.emit(e as WaColumnPinEvent);
    };
    el.addEventListener('wa-column-pin', handleColumnPin);
    this.cleanups.push(() =>
      el.removeEventListener('wa-column-pin', handleColumnPin)
    );
    const handleCellClick = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.cellClick.emit(e as WaCellClickEvent);
    };
    el.addEventListener('wa-cell-click', handleCellClick);
    this.cleanups.push(() =>
      el.removeEventListener('wa-cell-click', handleCellClick)
    );
    const handleCellContextmenu = (e: Event) => {
      if (e.target !== e.currentTarget) return;
      this.cellContextmenu.emit(e as WaCellContextmenuEvent);
    };
    el.addEventListener('wa-cell-contextmenu', handleCellContextmenu);
    this.cleanups.push(() =>
      el.removeEventListener('wa-cell-contextmenu', handleCellContextmenu)
    );
  }

  ngOnDestroy(): void {
    this.cleanups.forEach((fn) => fn());
  }

  pinColumn(columnId: string, side: 'left' | 'right' | false): void {
    (
      this.elementRef.nativeElement as unknown as {
        pinColumn: (columnId: string, side: 'left' | 'right' | false) => void;
      }
    ).pinColumn(columnId, side);
  }
  getColumnPin(columnId: string): 'left' | 'right' | false {
    return (
      this.elementRef.nativeElement as unknown as {
        getColumnPin: (columnId: string) => 'left' | 'right' | false;
      }
    ).getColumnPin(columnId);
  }
  focus(options?: FocusOptions): void {
    (
      this.elementRef.nativeElement as unknown as {
        focus: (options?: FocusOptions) => void;
      }
    ).focus(options);
  }
  expandRow(key: string | number): void {
    (
      this.elementRef.nativeElement as unknown as {
        expandRow: (key: string | number) => void;
      }
    ).expandRow(key);
  }
  collapseRow(key: string | number): void {
    (
      this.elementRef.nativeElement as unknown as {
        collapseRow: (key: string | number) => void;
      }
    ).collapseRow(key);
  }
  expandAllRows(): void {
    (
      this.elementRef.nativeElement as unknown as { expandAllRows: () => void }
    ).expandAllRows();
  }
  collapseAllRows(): void {
    (
      this.elementRef.nativeElement as unknown as {
        collapseAllRows: () => void;
      }
    ).collapseAllRows();
  }
  getVisibleRows(): Record<string, unknown>[] {
    return (
      this.elementRef.nativeElement as unknown as {
        getVisibleRows: () => Record<string, unknown>[];
      }
    ).getVisibleRows();
  }
  getProcessedRows(): Record<string, unknown>[] {
    return (
      this.elementRef.nativeElement as unknown as {
        getProcessedRows: () => Record<string, unknown>[];
      }
    ).getProcessedRows();
  }
  getColumnFacets(columnId: string): {
    uniqueValues: Map<unknown, number>;
    minMax: [number, number] | undefined;
  } {
    return (
      this.elementRef.nativeElement as unknown as {
        getColumnFacets: (columnId: string) => {
          uniqueValues: Map<unknown, number>;
          minMax: [number, number] | undefined;
        };
      }
    ).getColumnFacets(columnId);
  }
  reload(): void {
    (
      this.elementRef.nativeElement as unknown as { reload: () => void }
    ).reload();
  }
  toggleColumn(columnId: string, visible?: boolean): void {
    (
      this.elementRef.nativeElement as unknown as {
        toggleColumn: (columnId: string, visible?: boolean) => void;
      }
    ).toggleColumn(columnId, visible);
  }
  autoSizeColumn(columnId: string): void {
    (
      this.elementRef.nativeElement as unknown as {
        autoSizeColumn: (columnId: string) => void;
      }
    ).autoSizeColumn(columnId);
  }
  autoSizeColumns(): void {
    (
      this.elementRef.nativeElement as unknown as {
        autoSizeColumns: () => void;
      }
    ).autoSizeColumns();
  }
  sizeColumnsToFit(): void {
    (
      this.elementRef.nativeElement as unknown as {
        sizeColumnsToFit: () => void;
      }
    ).sizeColumnsToFit();
  }
  scrollToIndex(
    index: number,
    options?: { align?: 'start' | 'center' | 'end' }
  ): void {
    (
      this.elementRef.nativeElement as unknown as {
        scrollToIndex: (
          index: number,
          options?: { align?: 'start' | 'center' | 'end' }
        ) => void;
      }
    ).scrollToIndex(index, options);
  }
  getDataAsCsv(options?: {
    columnIds?: string[];
    includeHeaders?: boolean;
    delimiter?: string;
    escapeFormulas?: boolean;
  }): string {
    return (
      this.elementRef.nativeElement as unknown as {
        getDataAsCsv: (options?: {
          columnIds?: string[];
          includeHeaders?: boolean;
          delimiter?: string;
          escapeFormulas?: boolean;
        }) => string;
      }
    ).getDataAsCsv(options);
  }
  exportDataAsCsv(options?: {
    fileName?: string;
    columnIds?: string[];
    includeHeaders?: boolean;
    delimiter?: string;
    escapeFormulas?: boolean;
  }): void {
    (
      this.elementRef.nativeElement as unknown as {
        exportDataAsCsv: (options?: {
          fileName?: string;
          columnIds?: string[];
          includeHeaders?: boolean;
          delimiter?: string;
          escapeFormulas?: boolean;
        }) => void;
      }
    ).exportDataAsCsv(options);
  }
  copySelectedRows(options?: {
    columnIds?: string[];
    includeHeaders?: boolean;
    format?: 'tsv' | 'csv';
    escapeFormulas?: boolean;
  }): Promise<number> {
    return (
      this.elementRef.nativeElement as unknown as {
        copySelectedRows: (options?: {
          columnIds?: string[];
          includeHeaders?: boolean;
          format?: 'tsv' | 'csv';
          escapeFormulas?: boolean;
        }) => Promise<number>;
      }
    ).copySelectedRows(options);
  }
  getState(): DataGridState {
    return (
      this.elementRef.nativeElement as unknown as {
        getState: () => DataGridState;
      }
    ).getState();
  }
  setState(state: DataGridState): void {
    (
      this.elementRef.nativeElement as unknown as {
        setState: (state: DataGridState) => void;
      }
    ).setState(state);
  }
  resetState(): void {
    (
      this.elementRef.nativeElement as unknown as { resetState: () => void }
    ).resetState();
  }
  resetColumns(): void {
    (
      this.elementRef.nativeElement as unknown as { resetColumns: () => void }
    ).resetColumns();
  }
}
