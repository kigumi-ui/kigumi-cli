import type { Meta, StoryObj } from '@storybook/react-vite';
import type WaDataGrid from '@awesome.me/webawesome-pro/dist/components/data-grid/data-grid.js';
import type {
  DataGridColumn,
  DataGridRequest,
} from '@awesome.me/webawesome-pro/dist/components/data-grid/data-grid.js';
import { useRef, useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import { Button, DataGrid, type DataGridRef } from '@/components/ui';
import { clickTrigger, installEventProbe } from '@/test-utils/play-helpers';

/**
 * A table for many rows, with sorting, filters, selection, pages, groups and
 * server data. Needs Web Awesome Pro.
 *
 * Declare `columns` and other lists and functions outside the component, or
 * memoize them, so they stay the same between renders.
 */
const meta = {
  title: 'Components/Data Grid',
  component: DataGrid,
  tags: ['autodocs'],
  argTypes: {
    data: {
      control: false,
      description: 'Your rows, as plain objects',
      table: { type: { summary: 'Record<string, unknown>[]' } },
    },
    columns: {
      control: false,
      description:
        'What each column shows and can do, as objects such as { field: "name", label: "Name", filterable: true }',
      table: { type: { summary: 'DataGridColumn[]' } },
    },
    'row-key': {
      control: 'text',
      description:
        'Field that identifies a row, such as id; needed for selected and expanded rows',
    },
    label: { control: 'text', description: 'Accessible name of the grid' },
    selectable: {
      control: 'select',
      options: ['', 'single', 'multiple', 'none'],
      description: 'Lets users select one row or several',
      table: { defaultValue: { summary: 'none' } },
    },
    selectableRows: {
      control: false,
      description: 'Says per row whether it can be selected, given the row',
      table: { type: { summary: '(row) => boolean' } },
    },
    selectedKeys: {
      control: false,
      description:
        'Selected rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time',
      table: { type: { summary: '(string | number)[]' } },
    },
    sort: {
      control: false,
      description:
        'Current sorting, such as [{ id: "name", desc: false }]; several entries sort by several columns. Keep the list the same between renders, or the grid takes it as a new one each time',
      table: { type: { summary: '{ id: string; desc: boolean }[]' } },
    },
    'without-sort-removal': {
      control: 'boolean',
      description:
        'Once a column is sorted, clicks only turn the direction around',
      table: { defaultValue: { summary: 'false' } },
    },
    'sort-desc-first': {
      control: 'boolean',
      description: 'The first click on a column sorts from high to low',
      table: { defaultValue: { summary: 'false' } },
    },
    'max-multi-sort': {
      control: 'number',
      description: 'How many columns can sort together; 0 for any number',
      table: { defaultValue: { summary: '0' } },
    },
    filters: {
      control: false,
      description:
        'Current column filters, such as [{ id: "city", value: "Oslo" }]. Keep the list the same between renders, or the grid takes it as a new one each time',
      table: { type: { summary: '{ id: string; value: unknown }[]' } },
    },
    'filter-debounce': {
      control: 'number',
      description:
        'Pause after typing before the server is asked, in milliseconds',
      table: { defaultValue: { summary: '250' } },
    },
    'with-search': {
      control: 'boolean',
      description: 'Adds a search field above the grid',
      table: { defaultValue: { summary: 'false' } },
    },
    searchTerm: {
      control: false,
      description: 'Text in the search field; also searches without the field',
    },
    searchFn: {
      control: false,
      description:
        'Your own search: given a cell value, the text and the row, it says whether the cell matches',
      table: { type: { summary: '(value, term: string, row) => boolean' } },
    },
    paginate: {
      control: 'boolean',
      description: 'Splits the rows into pages',
      table: { defaultValue: { summary: 'false' } },
    },
    page: {
      control: 'number',
      description: 'Page on show, where 0 is the first',
      table: { defaultValue: { summary: '0' } },
    },
    'page-size': {
      control: 'number',
      description: 'Rows on a page',
      table: { defaultValue: { summary: '20' } },
    },
    pageSizeOptions: {
      control: false,
      description: 'Page sizes users can pick from, such as [10, 50]',
      table: { type: { summary: 'number[]' } },
    },
    dataSource: {
      control: false,
      description:
        'Loads the rows from your server: it receives sorting, filters, search text, page and an abort signal, and resolves to { rows, total }. Declare it once, since a new function loads again',
      table: { type: { summary: '(request) => Promise<{ rows, total }>' } },
    },
    server: {
      control: 'boolean',
      description:
        'For rows your own code loads: the grid asks with an event, and shows the data, total and loading state you give it',
      table: { defaultValue: { summary: 'false' } },
    },
    total: {
      control: 'number',
      description: 'Number of rows on the server, for the page count',
      table: { defaultValue: { summary: '-1' } },
    },
    loading: {
      control: 'boolean',
      description: 'Shows that rows are on their way',
      table: { defaultValue: { summary: 'false' } },
    },
    'group-by': {
      control: false,
      description:
        'Column to group the rows by, or a list of columns for groups within groups',
      table: { type: { summary: 'string | string[]' } },
    },
    'child-rows': {
      control: false,
      description:
        'Turns the rows into a tree: name the field with the rows below, such as files, or pass a function that finds them',
      table: { type: { summary: 'string | ((row) => row[] | undefined)' } },
    },
    'filter-from-leaf-rows': {
      control: 'boolean',
      description: 'In a tree, a match deep down brings its parent rows along',
      table: { defaultValue: { summary: 'false' } },
    },
    rowDetail: {
      control: false,
      description:
        'Adds a panel that opens below a row; returns its content as text, a DOM node or a Lit template',
      table: { type: { summary: '(row) => string | Node | TemplateResult' } },
    },
    expandedKeys: {
      control: false,
      description:
        'Open rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time',
      table: { type: { summary: '(string | number)[]' } },
    },
    rowClass: {
      control: false,
      description:
        'Your own class names per row, given the row; none with null. Reach them with a stylesheet inside the shadow root',
      table: { type: { summary: '(row) => string | null | undefined' } },
    },
    columnOrder: {
      control: false,
      description:
        'Order of the columns, by their ids. Keep the list the same between renders, or the grid takes it as a new one each time',
      table: { type: { summary: 'string[]' } },
    },
    resizable: {
      control: 'boolean',
      description: 'Lets users drag columns wider or narrower',
      table: { defaultValue: { summary: 'false' } },
    },
    reorderable: {
      control: 'boolean',
      description: 'Lets users drag columns to another place',
      table: { defaultValue: { summary: 'false' } },
    },
    pinnable: {
      control: 'boolean',
      description: 'Lets users fix columns to an edge while the rest scrolls',
      table: { defaultValue: { summary: 'false' } },
    },
    'with-column-menu': {
      control: 'boolean',
      description: 'Gives each column header a menu',
      table: { defaultValue: { summary: 'false' } },
    },
    'with-columns-menu': {
      control: 'boolean',
      description: 'Adds a menu above the grid to show and hide columns',
      table: { defaultValue: { summary: 'false' } },
    },
    striped: {
      control: 'boolean',
      description: 'Shades every other row',
      table: { defaultValue: { summary: 'false' } },
    },
    appearance: {
      control: 'select',
      options: ['outlined', 'plain'],
      description: 'With or without a frame',
      table: { defaultValue: { summary: 'outlined' } },
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'Size of the text and height of the rows',
      table: { defaultValue: { summary: 'm' } },
    },
    onSortChange: {
      action: 'sort-change',
      description:
        'Fires when the user sorts, with the new list in `event.detail.sort`.',
      table: { category: 'Events' },
    },
    onFilterChange: {
      action: 'filter-change',
      description:
        'Fires when the user filters or searches, with `filters` and `search` in `event.detail`.',
      table: { category: 'Events' },
    },
    onRowSelect: {
      action: 'row-select',
      description:
        'Fires when the selection changes, with `selectedKeys` and `selectedRows` in `event.detail`.',
      table: { category: 'Events' },
    },
    onPageChange: {
      action: 'page-change',
      description:
        'Fires when the user turns the page or picks another page size, with both in `event.detail`.',
      table: { category: 'Events' },
    },
    onRowExpand: {
      action: 'row-expand',
      description: 'Fires when a row opens, with it in `event.detail.row`.',
      table: { category: 'Events' },
    },
    onRowCollapse: {
      action: 'row-collapse',
      description: 'Fires when a row closes, with it in `event.detail.row`.',
      table: { category: 'Events' },
    },
    onDataRequest: {
      action: 'data-request',
      description:
        'Fires with `server` when the grid needs rows; `event.detail` says which.',
      table: { category: 'Events' },
    },
    onDataError: {
      action: 'data-error',
      description:
        'Fires when `dataSource` fails, with `error` and `request` in `event.detail`.',
      table: { category: 'Events' },
    },
    onColumnMove: {
      action: 'column-move',
      description:
        'Fires while the user drags a column; `event.detail.finished` marks the end.',
      table: { category: 'Events' },
    },
    onColumnResize: {
      action: 'column-resize',
      description:
        'Fires while the user drags a column edge; `event.detail.finished` marks the end.',
      table: { category: 'Events' },
    },
    onColumnVisibilityChange: {
      action: 'column-visibility-change',
      description:
        'Fires for each change in the columns menu, with `column` and `visible` in `event.detail`.',
      table: { category: 'Events' },
    },
    onColumnPin: {
      action: 'column-pin',
      description:
        'Fires when a column sticks to an edge or scrolls again, with `column` and `side` in `event.detail`.',
      table: { category: 'Events' },
    },
    onCellClick: {
      action: 'cell-click',
      description:
        'Fires on a click or Enter in a cell, with `column`, `value`, `row` and `rowIndex` in `event.detail`.',
      table: { category: 'Events' },
    },
    onCellContextmenu: {
      action: 'cell-contextmenu',
      description:
        'Fires before the context menu of a cell; call `preventDefault()` to open one of your own.',
      table: { category: 'Events' },
    },
  },
  args: {
    onSortChange: fn(),
    onFilterChange: fn(),
    onRowSelect: fn(),
    onPageChange: fn(),
    onRowExpand: fn(),
    onRowCollapse: fn(),
    onDataRequest: fn(),
    onDataError: fn(),
    onColumnMove: fn(),
    onColumnResize: fn(),
    onColumnVisibilityChange: fn(),
    onColumnPin: fn(),
    onCellClick: fn(),
    onCellContextmenu: fn(),
  },
} satisfies Meta<typeof DataGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

const STAFF = [
  {
    id: 1,
    name: 'Ada',
    city: 'London',
    team: 'Bakery',
    hours: 38,
    status: 'here',
  },
  {
    id: 2,
    name: 'Bruno',
    city: 'Rome',
    team: 'Shop',
    hours: 20,
    status: 'away',
  },
  {
    id: 3,
    name: 'Chloe',
    city: 'Lyon',
    team: 'Bakery',
    hours: 32,
    status: 'here',
  },
  {
    id: 4,
    name: 'Dan',
    city: 'London',
    team: 'Office',
    hours: 40,
    status: 'here',
  },
  {
    id: 5,
    name: 'Elif',
    city: 'Rome',
    team: 'Shop',
    hours: 25,
    status: 'sick',
  },
  {
    id: 6,
    name: 'Finn',
    city: 'Lyon',
    team: 'Bakery',
    hours: 38,
    status: 'away',
  },
];

const COLUMNS: DataGridColumn[] = [
  { field: 'name', label: 'Name', flex: 1 },
  { field: 'city', label: 'City', flex: 1 },
  { field: 'team', label: 'Team', flex: 1 },
  { field: 'hours', label: 'Hours', align: 'end', width: 110 },
];

async function gridIn(canvasElement: HTMLElement) {
  const host = canvasElement.querySelector('wa-data-grid');
  if (!host) throw new Error('wa-data-grid not found');
  const grid = host as WaDataGrid;
  await grid.updateComplete;
  return grid;
}

const namesIn = (grid: WaDataGrid) =>
  grid.getVisibleRows().map((row) => row.name);

/**
 * Rows and columns are plain objects. A click on a header sorts.
 *
 * **Load size:** about 120 kB gzip on top of a Button. The grid loads only
 * where you render it.
 */
export const Default: Story = {
  tags: ['interaction'],
  args: { label: 'Staff', data: STAFF, columns: COLUMNS, 'row-key': 'id' },
  play: async ({ args, canvasElement }) => {
    const grid = await gridIn(canvasElement);
    const cleanup = installEventProbe(
      grid,
      'wa-sort-change',
      args.onSortChange
    );
    const header = grid.shadowRoot?.querySelectorAll<HTMLElement>(
      '[part~="header-cell"]'
    )[3];
    header?.click();
    await waitFor(() => expect(args.onSortChange).toHaveBeenCalled());
    await waitFor(() => expect(namesIn(grid)[0]).toBe('Bruno'));
    cleanup();
  },
};

const BY_NAME_DOWN = [{ id: 'name', desc: true }];
const IN_LONDON = [{ id: 'city', value: 'London' }];
const FILTER_COLUMNS: DataGridColumn[] = COLUMNS.map((column) => ({
  ...column,
  filterable: true,
  filterType:
    column.field === 'hours'
      ? 'number-range'
      : column.field === 'team'
        ? 'set'
        : 'text',
}));

/**
 * `sort` and `filters` set where the grid starts and change it later. The
 * events hand you what the user did.
 */
export const SortAndFilter: Story = {
  tags: ['interaction'],
  args: { label: 'Staff', 'with-search': true, 'row-key': 'id' },
  render: function Render(args) {
    const [sort, setSort] = useState(BY_NAME_DOWN);
    const [filters, setFilters] =
      useState<{ id: string; value: unknown }[]>(IN_LONDON);
    return (
      <div className="wa-stack">
        <div className="wa-cluster">
          <Button onClick={() => setFilters([])}>Everyone</Button>
          <span data-testid="state">
            {filters.length} filters, sorted by {sort[0]?.id ?? 'nothing'}
          </span>
        </div>
        <DataGrid
          {...args}
          data={STAFF}
          columns={FILTER_COLUMNS}
          sort={sort}
          filters={filters}
          onSortChange={(event) => setSort(event.detail.sort)}
          onFilterChange={(event) => setFilters(event.detail.filters)}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = await gridIn(canvasElement);
    await waitFor(() => expect(namesIn(grid)).toEqual(['Dan', 'Ada']));

    await clickTrigger(canvas, 'Everyone');
    await waitFor(() => expect(namesIn(grid)).toHaveLength(6));
    await expect(namesIn(grid)[0]).toBe('Finn');

    grid.shadowRoot
      ?.querySelector<HTMLElement>('[part~="header-cell"]')
      ?.click();
    await waitFor(() =>
      expect(canvas.getByTestId('state')).toHaveTextContent('sorted by nothing')
    );
  },
};

/**
 * `selectedKeys` holds the `row-key` values of the selected rows. The grid
 * hands keys back as text, so compare them as text. `selectableRows` locks a
 * row, here everyone who is sick.
 */
export const Selection: Story = {
  tags: ['interaction'],
  args: { label: 'Staff', selectable: 'multiple', 'row-key': 'id' },
  render: function Render(args) {
    const [keys, setKeys] = useState<(string | number)[]>([2]);
    return (
      <div className="wa-stack">
        <div className="wa-cluster">
          <Button onClick={() => setKeys([])}>Clear</Button>
          <span data-testid="count">{keys.length} selected</span>
        </div>
        <DataGrid
          {...args}
          data={STAFF}
          columns={COLUMNS}
          selectableRows={canWork}
          selectedKeys={keys}
          onRowSelect={(event) => setKeys(event.detail.selectedKeys)}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const grid = await gridIn(canvasElement);
    await waitFor(() =>
      expect(grid.selectedRows.map((row) => row.name)).toEqual(['Bruno'])
    );

    const boxes = grid.shadowRoot?.querySelectorAll<HTMLElement>(
      '[part~="row"] wa-checkbox'
    );
    boxes?.[0].click();
    await waitFor(() =>
      expect(canvas.getByTestId('count')).toHaveTextContent('2 selected')
    );
    await expect(boxes?.[4]).toHaveProperty('disabled', true);

    await clickTrigger(canvas, 'Clear');
    await waitFor(() => expect(grid.selectedRows).toEqual([]));
  },
};

function canWork(row: Record<string, unknown>) {
  return row.status !== 'sick';
}

/** Stands in for your server: it sorts, filters and cuts out one page. */
async function loadStaff({ sort, search, page, pageSize }: DataGridRequest) {
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (search === 'fail') throw new Error('The server is down');
  const rows = STAFF.filter((row) =>
    row.name.toLowerCase().includes(search.toLowerCase())
  );
  const [by] = sort;
  if (by) {
    const field = by.id as keyof (typeof STAFF)[number];
    rows.sort((a, b) => (a[field] < b[field] ? -1 : 1) * (by.desc ? -1 : 1));
  }
  return {
    rows: rows.slice(page * pageSize, (page + 1) * pageSize),
    total: rows.length,
  };
}

const SMALL_PAGES = [2, 4];

/**
 * `dataSource` asks your server for one page at a time and passes on sorting,
 * filters and search. Search for "fail" to see `onDataError`.
 */
export const ServerData: Story = {
  tags: ['interaction'],
  args: {
    label: 'Staff',
    'row-key': 'id',
    paginate: true,
    'page-size': 4,
    pageSizeOptions: SMALL_PAGES,
    'with-search': true,
  },
  render: function Render(args) {
    const [problem, setProblem] = useState('');
    return (
      <div className="wa-stack">
        <DataGrid
          {...args}
          columns={COLUMNS}
          dataSource={loadStaff}
          onDataError={(event) =>
            setProblem((event.detail.error as Error).message)
          }
        />
        <p data-testid="problem">{problem}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const grid = await gridIn(canvasElement);
    await waitFor(() =>
      expect(namesIn(grid)).toEqual(['Ada', 'Bruno', 'Chloe', 'Dan'])
    );
    await expect(grid.pageCount).toBe(2);

    grid.page = 1;
    await waitFor(() => expect(namesIn(grid)).toEqual(['Elif', 'Finn']));

    grid.searchTerm = 'fail';
    await waitFor(
      () =>
        expect(within(canvasElement).getByTestId('problem')).toHaveTextContent(
          'The server is down'
        ),
      { timeout: 3000 }
    );
  },
};

/**
 * `server` without `dataSource`: the grid asks through `onDataRequest`, and
 * you set `data`, `total` and `loading`, as with a data library of your own.
 */
export const ServerEvents: Story = {
  tags: ['interaction'],
  args: {
    label: 'Staff',
    'row-key': 'id',
    server: true,
    paginate: true,
    sort: BY_NAME_DOWN,
  },
  render: function Render(args) {
    const [state, setState] = useState({
      rows: [] as Record<string, unknown>[],
      total: 0,
      loading: true,
    });
    return (
      <DataGrid
        {...args}
        columns={COLUMNS}
        data={state.rows}
        total={state.total}
        loading={state.loading}
        onDataRequest={(event) => {
          args.onDataRequest?.(event);
          setState((before) => ({ ...before, loading: true }));
          void loadStaff(event.detail).then((answer) =>
            setState({ ...answer, loading: false })
          );
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const grid = await gridIn(canvasElement);
    await waitFor(() => expect(namesIn(grid)).toHaveLength(6));
    await expect(namesIn(grid)[0]).toBe('Finn');
    await expect(grid.loading).toBe(false);
    // One request, and it has the start sorting.
    await expect(args.onDataRequest).toHaveBeenCalledTimes(1);
  },
};

const GROUP_COLUMNS: DataGridColumn[] = COLUMNS.map((column) =>
  column.field === 'hours' ? { ...column, aggregation: 'sum' } : column
);

/** One group per team, with its hours added up in the group's row. */
export const Groups: Story = {
  args: {
    label: 'Staff by team',
    data: STAFF,
    columns: GROUP_COLUMNS,
    'row-key': 'id',
    'group-by': 'team',
  },
};

const FOLDERS = [
  {
    id: 'recipes',
    name: 'Recipes',
    size: '2 files',
    files: [
      { id: 'rye', name: 'Rye bread', size: '12 kB' },
      { id: 'rolls', name: 'Rolls', size: '8 kB' },
    ],
  },
  { id: 'plan', name: 'Weekly plan', size: '3 kB' },
];
const FOLDER_COLUMNS: DataGridColumn[] = [
  { field: 'name', label: 'Name', flex: 1 },
  { field: 'size', label: 'Size', width: 140 },
];
const OPEN_FOLDERS = ['recipes'];

/** `child-rows` names the field with the rows below, and `expandedKeys` holds the open ones. */
export const TreeRows: Story = {
  tags: ['interaction'],
  args: {
    label: 'Files',
    data: FOLDERS,
    columns: FOLDER_COLUMNS,
    'row-key': 'id',
    'child-rows': 'files',
  },
  render: function Render(args) {
    const [open, setOpen] = useState(OPEN_FOLDERS);
    return (
      <div className="wa-stack">
        <div>
          <Button onClick={() => setOpen([])}>Close all</Button>
        </div>
        <DataGrid {...args} expandedKeys={open} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const grid = await gridIn(canvasElement);
    await waitFor(() =>
      expect(
        grid.shadowRoot?.querySelectorAll('[part~="row"]').length
      ).toBeGreaterThanOrEqual(4)
    );
    await expect(grid.shadowRoot?.textContent).toContain('Rye bread');

    await clickTrigger(within(canvasElement), 'Close all');
    await waitFor(() =>
      expect(grid.shadowRoot?.textContent).not.toContain('Rye bread')
    );
  },
};

const describePerson = (row: Record<string, unknown>) =>
  `${String(row.name)} works ${String(row.hours)} hours a week in ${String(row.city)}.`;

const OPEN_ROW = [2];

/** `rowDetail` adds a panel below each row. */
export const DetailPanel: Story = {
  args: {
    label: 'Staff',
    data: STAFF.slice(0, 3),
    columns: COLUMNS,
    'row-key': 'id',
    rowDetail: describePerson,
    expandedKeys: OPEN_ROW,
  },
};

const STATUS_VARIANT: Record<string, string> = {
  here: 'success',
  away: 'neutral',
  sick: 'warning',
};

const BADGE_COLUMNS: DataGridColumn[] = [
  { field: 'name', label: 'Name', flex: 1 },
  {
    field: 'status',
    label: 'Status',
    width: 140,
    formatter: (value) => {
      const badge = document.createElement('wa-badge');
      badge.setAttribute('variant', STATUS_VARIANT[String(value)]);
      badge.textContent = String(value);
      return badge;
    },
  },
];

/**
 * A cell shows text, a DOM node or a Lit template, not a React component. For
 * a badge, build the element in the column's `formatter` and import its tag
 * once: `import '@awesome.me/webawesome-pro/dist/components/badge/badge.js'`.
 */
export const BadgeInCell: Story = {
  tags: ['interaction'],
  args: {
    label: 'Staff',
    data: STAFF,
    columns: BADGE_COLUMNS,
    'row-key': 'id',
  },
  play: async ({ canvasElement }) => {
    const grid = await gridIn(canvasElement);
    await waitFor(() =>
      expect(
        [...(grid.shadowRoot?.querySelectorAll('wa-badge') ?? [])].map(
          (badge) => badge.getAttribute('variant')
        )
      ).toEqual([
        'success',
        'neutral',
        'success',
        'success',
        'warning',
        'neutral',
      ])
    );
  },
};

const TEAM_FIRST = ['team', 'name', 'city', 'hours'];
const CITY_FIRST = ['city', 'name', 'team', 'hours'];

/** Users can move, resize, fix and hide columns, and you can put them back. */
export const ColumnControls: Story = {
  tags: ['interaction'],
  args: {
    label: 'Staff',
    data: STAFF,
    columns: COLUMNS,
    'row-key': 'id',
    reorderable: true,
    resizable: true,
    pinnable: true,
    'with-column-menu': true,
    'with-columns-menu': true,
  },
  render: function Render(args) {
    const grid = useRef<DataGridRef>(null);
    const [order, setOrder] = useState(TEAM_FIRST);
    return (
      <div className="wa-stack">
        <div className="wa-cluster">
          <Button onClick={() => setOrder(CITY_FIRST)}>City first</Button>
          <Button onClick={() => grid.current?.resetColumns()}>
            Reset columns
          </Button>
        </div>
        <DataGrid
          {...args}
          ref={grid}
          columnOrder={order}
          onColumnMove={(event) => setOrder(event.detail.columnOrder)}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const grid = await gridIn(canvasElement);
    const headers = () =>
      [
        ...(grid.shadowRoot?.querySelectorAll('[part~="header-cell"]') ?? []),
      ].map((cell) => cell.textContent?.trim().split(/\s/)[0]);
    await waitFor(() => expect(headers()[0]).toBe('Team'));
    await clickTrigger(within(canvasElement), 'City first');
    await waitFor(() => expect(headers()[0]).toBe('City'));
    await clickTrigger(within(canvasElement), 'Reset columns');
    await waitFor(() => expect(headers()[0]).toBe('Name'));
  },
};

/** `exportDataAsCsv()` on the ref saves a file; `getDataAsCsv()` gives you the text. */
export const Export: Story = {
  tags: ['interaction'],
  args: { label: 'Staff', data: STAFF, columns: COLUMNS, 'row-key': 'id' },
  render: function Render(args) {
    const grid = useRef<DataGridRef>(null);
    const [csv, setCsv] = useState('');
    return (
      <div className="wa-stack">
        <div className="wa-cluster">
          <Button
            onClick={() =>
              grid.current?.exportDataAsCsv({ fileName: 'staff.csv' })
            }
          >
            Save as CSV
          </Button>
          <Button onClick={() => setCsv(grid.current?.getDataAsCsv() ?? '')}>
            Show CSV
          </Button>
        </div>
        <DataGrid {...args} ref={grid} />
        <pre data-testid="csv">{csv}</pre>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await gridIn(canvasElement);
    await clickTrigger(canvas, 'Show CSV');
    await waitFor(() =>
      expect(canvas.getByTestId('csv')).toHaveTextContent('Ada,London,Bakery')
    );
  },
};

const FIRST_TWO = [1, 3];
const NO_ROWS: Record<string, unknown>[] = [];

const NOT_IN_ROME = [{ id: 'city', value: 'l' }];

/**
 * A larger grid that starts on its second page, with a filter. Add a `page-size` of your own
 * to `pageSizeOptions` too, or the picker stays empty.
 */
export const SizeAndPage: Story = {
  tags: ['interaction'],
  args: {
    label: 'Staff',
    data: STAFF,
    columns: COLUMNS,
    'row-key': 'id',
    size: 'l',
    filters: NOT_IN_ROME,
    paginate: true,
    page: 1,
    'page-size': 2,
    pageSizeOptions: SMALL_PAGES,
  },
  play: async ({ args, canvasElement }) => {
    const grid = await gridIn(canvasElement);
    // Start filters leave the start page alone.
    await waitFor(() => expect(namesIn(grid)).toEqual(['Dan', 'Finn']));
    await expect(args.onPageChange).not.toHaveBeenCalled();
    // Rows set before the first render would be spaced for size m and overlap.
    await waitFor(() => {
      const [first, second] = [
        ...(grid.shadowRoot?.querySelectorAll('[part~="row"]') ?? []),
      ].map((row) => row.getBoundingClientRect());
      expect(Math.round(second.top - first.top)).toBe(Math.round(first.height));
    });
  },
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div className="wa-stack wa-gap-xl" style={{ padding: '1.5rem' }}>
      <DataGrid
        label="Selection, sorting, filters and pages"
        data={STAFF}
        columns={FILTER_COLUMNS}
        row-key="id"
        selectable="multiple"
        selectedKeys={FIRST_TWO}
        sort={BY_NAME_DOWN}
        with-search
        with-columns-menu
        paginate
        page-size={4}
        pageSizeOptions={SMALL_PAGES}
      />
      <DataGrid
        label="Groups"
        data={STAFF}
        columns={GROUP_COLUMNS}
        row-key="id"
        group-by="team"
        striped
        size="s"
      />
      <DataGrid
        label="Tree"
        data={FOLDERS}
        columns={FOLDER_COLUMNS}
        row-key="id"
        child-rows="files"
        expandedKeys={OPEN_FOLDERS}
        appearance="plain"
      />
      <DataGrid
        label="Badges"
        data={STAFF.slice(0, 3)}
        columns={BADGE_COLUMNS}
        row-key="id"
      />
      <DataGrid label="Empty" data={NO_ROWS} columns={COLUMNS} />
    </div>
  ),
};
