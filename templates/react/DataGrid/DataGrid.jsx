import React from 'react';
import clsx from 'clsx';
import './DataGrid.css';

/**
 * Runs before the element's first update, so it misses no request and no start
 * value. On a server, where layout effects do nothing but warn, a plain effect.
 */
const useEarlyEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

let loadPromise = null;
function ensureLoaded() {
  return (loadPromise ??=
    import('@awesome.me/webawesome/dist/components/data-grid/data-grid.js'));
}

/**
 * React 18 writes `false` as the text "false", which turns `disabled` and
 * the like on. Leave it out, except where the text is the value.
 */
const KEEPS_FALSE = /^(aria-|data-|(contenteditable|draggable|spellcheck)$)/i;

function hostProps(props) {
  if (Number.parseInt(React.version, 10) >= 19) return props;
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
 *
 * @example
 * ```jsx
 * // Outside the component, so the list stays the same between renders
 * const columns = [
 *   { field: 'name', label: 'Name' },
 *   { field: 'city', label: 'City', filterable: true },
 * ];
 *
 * <DataGrid label="People" columns={columns} data={people} row-key="id" />
 * ```
 */
export const DataGrid = React.forwardRef(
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
    const dataGridRef = React.useRef(null);

    React.useImperativeHandle(
      ref,
      () => ({
        pinColumn: (columnId, side) =>
          dataGridRef.current?.pinColumn?.(columnId, side),
        getColumnPin: (columnId) =>
          dataGridRef.current?.getColumnPin?.(columnId),
        focus: (options) => dataGridRef.current?.focus?.(options),
        expandRow: (key) => dataGridRef.current?.expandRow?.(key),
        collapseRow: (key) => dataGridRef.current?.collapseRow?.(key),
        expandAllRows: () => dataGridRef.current?.expandAllRows?.(),
        collapseAllRows: () => dataGridRef.current?.collapseAllRows?.(),
        getVisibleRows: () => dataGridRef.current?.getVisibleRows?.(),
        getProcessedRows: () => dataGridRef.current?.getProcessedRows?.(),
        getColumnFacets: (columnId) =>
          dataGridRef.current?.getColumnFacets?.(columnId),
        reload: () => dataGridRef.current?.reload?.(),
        toggleColumn: (columnId, visible) =>
          dataGridRef.current?.toggleColumn?.(columnId, visible),
        autoSizeColumn: (columnId) =>
          dataGridRef.current?.autoSizeColumn?.(columnId),
        autoSizeColumns: () => dataGridRef.current?.autoSizeColumns?.(),
        sizeColumnsToFit: () => dataGridRef.current?.sizeColumnsToFit?.(),
        scrollToIndex: (index, options) =>
          dataGridRef.current?.scrollToIndex?.(index, options),
        getDataAsCsv: (options) => dataGridRef.current?.getDataAsCsv?.(options),
        exportDataAsCsv: (options) =>
          dataGridRef.current?.exportDataAsCsv?.(options),
        copySelectedRows: (options) =>
          dataGridRef.current?.copySelectedRows?.(options),
        getState: () => dataGridRef.current?.getState?.(),
        setState: (state) => dataGridRef.current?.setState?.(state),
        resetState: () => dataGridRef.current?.resetState?.(),
        resetColumns: () => dataGridRef.current?.resetColumns?.(),
        get element() {
          return dataGridRef.current;
        },
      }),
      []
    );

    useEarlyEffect(() => {
      ensureLoaded();
      const el = dataGridRef.current;
      if (!el) return;

      const handleSortChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onSortChange?.(e);
      };
      const handleRowSelect = (e) => {
        if (e.target !== e.currentTarget) return;
        onRowSelect?.(e);
      };
      const handlePageChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onPageChange?.(e);
      };
      const handleFilterChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onFilterChange?.(e);
      };
      const handleRowExpand = (e) => {
        if (e.target !== e.currentTarget) return;
        onRowExpand?.(e);
      };
      const handleRowCollapse = (e) => {
        if (e.target !== e.currentTarget) return;
        onRowCollapse?.(e);
      };
      const handleDataRequest = (e) => {
        if (e.target !== e.currentTarget) return;
        onDataRequest?.(e);
      };
      const handleDataError = (e) => {
        if (e.target !== e.currentTarget) return;
        onDataError?.(e);
      };
      const handleColumnMove = (e) => {
        if (e.target !== e.currentTarget) return;
        onColumnMove?.(e);
      };
      const handleColumnResize = (e) => {
        if (e.target !== e.currentTarget) return;
        onColumnResize?.(e);
      };
      const handleColumnVisibilityChange = (e) => {
        if (e.target !== e.currentTarget) return;
        onColumnVisibilityChange?.(e);
      };
      const handleColumnPin = (e) => {
        if (e.target !== e.currentTarget) return;
        onColumnPin?.(e);
      };
      const handleCellClick = (e) => {
        if (e.target !== e.currentTarget) return;
        onCellClick?.(e);
      };
      const handleCellContextmenu = (e) => {
        if (e.target !== e.currentTarget) return;
        onCellContextmenu?.(e);
      };

      el.addEventListener('wa-sort-change', handleSortChange);
      el.addEventListener('wa-row-select', handleRowSelect);
      el.addEventListener('wa-page-change', handlePageChange);
      el.addEventListener('wa-filter-change', handleFilterChange);
      el.addEventListener('wa-row-expand', handleRowExpand);
      el.addEventListener('wa-row-collapse', handleRowCollapse);
      el.addEventListener('wa-data-request', handleDataRequest);
      el.addEventListener('wa-data-error', handleDataError);
      el.addEventListener('wa-column-move', handleColumnMove);
      el.addEventListener('wa-column-resize', handleColumnResize);
      el.addEventListener(
        'wa-column-visibility-change',
        handleColumnVisibilityChange
      );
      el.addEventListener('wa-column-pin', handleColumnPin);
      el.addEventListener('wa-cell-click', handleCellClick);
      el.addEventListener('wa-cell-contextmenu', handleCellContextmenu);

      return () => {
        el.removeEventListener('wa-sort-change', handleSortChange);
        el.removeEventListener('wa-row-select', handleRowSelect);
        el.removeEventListener('wa-page-change', handlePageChange);
        el.removeEventListener('wa-filter-change', handleFilterChange);
        el.removeEventListener('wa-row-expand', handleRowExpand);
        el.removeEventListener('wa-row-collapse', handleRowCollapse);
        el.removeEventListener('wa-data-request', handleDataRequest);
        el.removeEventListener('wa-data-error', handleDataError);
        el.removeEventListener('wa-column-move', handleColumnMove);
        el.removeEventListener('wa-column-resize', handleColumnResize);
        el.removeEventListener(
          'wa-column-visibility-change',
          handleColumnVisibilityChange
        );
        el.removeEventListener('wa-column-pin', handleColumnPin);
        el.removeEventListener('wa-cell-click', handleCellClick);
        el.removeEventListener('wa-cell-contextmenu', handleCellContextmenu);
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

    // These are set on the element itself: no attribute carries them.
    const dataSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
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

    const columnsSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (columns !== undefined) {
        el.columns = columns;
        columnsSet.current = true;
      } else if (columnsSet.current) {
        restoreProperty(el, 'columns');
        columnsSet.current = false;
      }
    }, [columns]);

    const selectableRowsSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (selectableRows !== undefined) {
        el.selectableRows = selectableRows;
        selectableRowsSet.current = true;
      } else if (selectableRowsSet.current) {
        restoreProperty(el, 'selectableRows');
        selectableRowsSet.current = false;
      }
    }, [selectableRows]);

    const selectedKeysSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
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

    const sortSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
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

    const filtersSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      return whenReady(el, 'registered', () => {
        if (filters !== undefined) {
          if (filtersSet.current) {
            if (differs(el.filters, filters)) el.filters = filters;
          } else {
            el.setState?.({
              version: 1,
              filters: filters,
              page: el.page,
            });
          }
          filtersSet.current = true;
        } else if (filtersSet.current) {
          restoreProperty(el, 'filters');
          filtersSet.current = false;
        }
      });
    }, [filters]);

    const searchTermSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (searchTerm !== undefined) {
        el.searchTerm = searchTerm;
        searchTermSet.current = true;
      } else if (searchTermSet.current) {
        restoreProperty(el, 'searchTerm');
        searchTermSet.current = false;
      }
    }, [searchTerm]);

    const searchFnSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (searchFn !== undefined) {
        el.searchFn = searchFn;
        searchFnSet.current = true;
      } else if (searchFnSet.current) {
        restoreProperty(el, 'searchFn');
        searchFnSet.current = false;
      }
    }, [searchFn]);

    const pageSizeOptionsSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (pageSizeOptions !== undefined) {
        el.pageSizeOptions = pageSizeOptions;
        pageSizeOptionsSet.current = true;
      } else if (pageSizeOptionsSet.current) {
        restoreProperty(el, 'pageSizeOptions');
        pageSizeOptionsSet.current = false;
      }
    }, [pageSizeOptions]);

    const dataSourceSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (dataSource !== undefined) {
        el.dataSource = dataSource;
        dataSourceSet.current = true;
      } else if (dataSourceSet.current) {
        restoreProperty(el, 'dataSource');
        dataSourceSet.current = false;
      }
    }, [dataSource]);

    const groupBySet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (groupBy !== undefined) {
        el.groupBy = groupBy;
        groupBySet.current = true;
      } else if (groupBySet.current) {
        restoreProperty(el, 'groupBy');
        groupBySet.current = false;
      }
    }, [groupBy]);

    const childRowsSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (childRows !== undefined) {
        el.childRows = childRows;
        childRowsSet.current = true;
      } else if (childRowsSet.current) {
        restoreProperty(el, 'childRows');
        childRowsSet.current = false;
      }
    }, [childRows]);

    const rowDetailSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (rowDetail !== undefined) {
        el.rowDetail = rowDetail;
        rowDetailSet.current = true;
      } else if (rowDetailSet.current) {
        restoreProperty(el, 'rowDetail');
        rowDetailSet.current = false;
      }
    }, [rowDetail]);

    const expandedKeysSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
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

    const rowClassSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
      if (!el) return;
      if (rowClass !== undefined) {
        el.rowClass = rowClass;
        rowClassSet.current = true;
      } else if (rowClassSet.current) {
        restoreProperty(el, 'rowClass');
        rowClassSet.current = false;
      }
    }, [rowClass]);

    const columnOrderSet = React.useRef(false);
    useEarlyEffect(() => {
      const el = dataGridRef.current;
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
        ref={dataGridRef}
        class={clsx('DataGrid', className)}
        {...hostProps(props)}
      >
        {children}
      </wa-data-grid>
    );
  }
);

DataGrid.displayName = 'DataGrid';
