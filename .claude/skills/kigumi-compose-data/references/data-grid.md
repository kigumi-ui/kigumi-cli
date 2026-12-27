# Data Grid (Pro)

**Install:** `npx kigumi add data-grid`. In a Free project the CLI refuses it: use a native `<table>` instead ([patterns](data-display-patterns.md)). It adds about 120 kB gzip on top of a Button and loads only where it renders.

## Start

Rows are plain objects, and each column names a field. `row-key` names the field that identifies a row.

```tsx
import { DataGrid } from '@/components/ui';
import type { DataGridColumn } from '@awesome.me/webawesome-pro/dist/components/data-grid/data-grid.js';

const columns: DataGridColumn[] = [
  { field: 'name', label: 'Name', flex: 1 },
  { field: 'city', label: 'City', filterable: true },
  { field: 'hours', label: 'Hours', align: 'end', width: 110 },
];

<DataGrid
  label="Staff"
  data={staff}
  columns={columns}
  row-key="id"
  with-search
  paginate
/>;
```

```vue
<DataGrid
  label="Staff"
  :data="staff"
  :columns="columns"
  row-key="id"
  with-search
  paginate
/>
```

```html
<k-data-grid
  label="Staff"
  [data]="staff"
  [columns]="columns"
  rowKey="id"
  [withSearch]="true"
  [paginate]="true"
/>
```

## Rules

1. **Keep lists and functions the same between renders.** Declare `columns`, `dataSource` and the others outside the component, or memoize them. A new `sort`, `filters`, `selectedKeys`, `expandedKeys` or `columnOrder` list on each render overwrites what the user did, and a new `dataSource` loads again. In Vue, hold many rows in a `shallowRef`.
2. **State goes in as a prop and comes out as an event**, in every framework. In Angular, never write `[(page)]`: `(pageChange)` hands you the event, not the number.
3. **Keys come back as text.** `selectedKeys={[2]}` works, but the event says `['2']`: compare with `String(row.id)`.
4. **Type your rows with `type`, not `interface`.** The grid takes `Record<string, unknown>[]`, which an interface does not fit.
5. **A `page-size` of your own** belongs in `pageSizeOptions` too, or the picker stays empty.

| State        | Prop                                         | React event, `event.detail`                   |
| ------------ | -------------------------------------------- | --------------------------------------------- |
| Sorting      | `sort`: `[{ id: 'name', desc: false }]`      | `onSortChange`: `sort`                        |
| Filters      | `filters`: `[{ id: 'city', value: 'Oslo' }]` | `onFilterChange`: `filters`, `search`         |
| Search text  | `searchTerm`                                 | `onFilterChange`: `search`                    |
| Selection    | `selectable`, `selectedKeys`                 | `onRowSelect`: `selectedKeys`, `selectedRows` |
| Page         | `page` (from 0), `page-size`                 | `onPageChange`: `page`, `pageSize`            |
| Open rows    | `expandedKeys`                               | `onRowExpand`, `onRowCollapse`: `row`         |
| Column order | `columnOrder`                                | `onColumnMove`: `columnOrder`, `finished`     |

Vue `@wa-sort-change`, Angular `(sortChange)`, and so on. Lists and functions have no attribute, so bind them: Vue `:selected-keys`, Angular `[selectedKeys]`. Passing back what an event gave you is safe: the grid is not asked twice.

## A Badge in a Cell

A column's `formatter` returns text, a DOM node or a Lit template, never a React, Vue or Angular component. Text is shown as text, so it is safe with user input. For a badge, build the element, and import its tag once:

```ts
import '@awesome.me/webawesome-pro/dist/components/badge/badge.js';

const status: DataGridColumn = {
  field: 'status',
  label: 'Status',
  formatter: (value) => {
    const badge = document.createElement('wa-badge');
    badge.setAttribute('variant', value === 'here' ? 'success' : 'neutral');
    badge.textContent = String(value);
    return badge;
  },
};
```

`rowDetail={(row) => ...}` works the same way and adds a panel below each row. CSS of your page does not reach cells; style through `::part()`.

## Rows from a Server

`dataSource` gets sorting, filters, search and page, and answers with one page:

```ts
const loadStaff = async ({ sort, filters, search, page, pageSize, signal }: DataGridRequest) => {
  const response = await fetch(`/api/staff?${toQuery({ sort, filters, search, page, pageSize })}`, { signal });
  if (!response.ok) throw new Error('Could not load the staff');
  return response.json(); // { rows, total }
};

<DataGrid columns={columns} dataSource={loadStaff} row-key="id" paginate onDataError={(e) => report(e.detail.error)} />;
```

With a data library of your own, set `server` instead, load in `onDataRequest`, and pass `data`, `total` and `loading`. `reload()` on the ref loads again.

## More

- **Groups:** `group-by="team"`, or a list for groups within groups. A column with `aggregation: 'sum'` adds up.
- **Trees:** `child-rows="files"` names the field with the rows below, or takes a function.
- **Columns:** `resizable`, `reorderable`, `pinnable`, `with-column-menu`, `with-columns-menu`.
- **Export:** `exportDataAsCsv({ fileName })` saves a file, `getDataAsCsv()` gives the text, `copySelectedRows()` copies. React `ref.current?.exportDataAsCsv()`, Vue `grid.value?.exportDataAsCsv()`, Angular on the `DataGridComponent` from `viewChild()`.
- **Remember a view:** `getState()` gives columns, sorting, filters and selection as an object you can store, `setState()` brings them back.
