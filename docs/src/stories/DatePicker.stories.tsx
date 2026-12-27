import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from '@/components/ui';
import { expect, fn, waitFor } from 'storybook/test';

/** Bastille Day: closed, so nobody can book it. */
const isHoliday = (date: Date): boolean =>
  date.getMonth() === 6 && date.getDate() === 14;

/** An inline calendar for selecting a single date or a date range */
const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  argTypes: {
    mode: {
      control: 'select',
      options: ['single', 'range'],
      description: 'The selection mode',
      table: { defaultValue: { summary: 'single' } },
    },
    value: {
      control: 'text',
      description: 'The selected date(s) in ISO format',
    },
    min: {
      control: 'text',
      description: 'The earliest selectable date (YYYY-MM-DD)',
    },
    max: {
      control: 'text',
      description: 'The latest selectable date (YYYY-MM-DD)',
    },
    today: {
      control: 'text',
      description: 'Date to treat as today (YYYY-MM-DD)',
    },
    'focused-date': {
      control: 'text',
      description: 'The currently focused date',
    },
    view: {
      control: 'select',
      options: ['months', 'days', 'years'],
      description: 'The current calendar view',
      table: { defaultValue: { summary: 'days' } },
    },
    months: {
      control: 'number',
      description: 'How many months to show at once',
      table: { defaultValue: { summary: '1' } },
    },
    'page-by': {
      control: 'select',
      options: ['single', 'months'],
      description:
        'Whether prev/next advances by the visible range or one month',
      table: { defaultValue: { summary: 'months' } },
    },
    'first-day-of-week': {
      control: 'select',
      options: ['auto', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
      description: 'Weekday the rows start with',
      table: { defaultValue: { summary: 'auto' } },
    },
    'with-outside-days': {
      control: 'boolean',
      description: 'Show leading/trailing days from adjacent months',
      table: { defaultValue: { summary: 'false' } },
    },
    'with-week-numbers': {
      control: 'boolean',
      description: 'Show the ISO week-number column',
      table: { defaultValue: { summary: 'false' } },
    },
    'weekday-format': {
      control: 'select',
      options: ['narrow', 'short', 'long'],
      description: 'The weekday header format',
      table: { defaultValue: { summary: 'short' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the entire picker',
      table: { defaultValue: { summary: 'false' } },
    },
    readonly: {
      control: 'boolean',
      description: 'Displays the value without allowing changes',
      table: { defaultValue: { summary: 'false' } },
    },
    'disabled-dates': {
      control: 'text',
      description: 'Whitespace-separated ISO dates to disable',
    },
    'disabled-days-of-week': {
      control: 'text',
      description: 'Space-separated 3-letter weekday names to disable',
    },
    'disable-past': {
      control: 'boolean',
      description: 'Disable all dates before today',
      table: { defaultValue: { summary: 'false' } },
    },
    'disable-future': {
      control: 'boolean',
      description: 'Disable all dates after today',
      table: { defaultValue: { summary: 'false' } },
    },
    'min-range': {
      control: 'number',
      description:
        'Minimum range length in days (range mode); 0 disables the check',
      table: { defaultValue: { summary: '0' } },
    },
    'max-range': {
      control: 'number',
      description:
        'Maximum range length in days (range mode); 0 disables the check',
      table: { defaultValue: { summary: '0' } },
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'The visual size',
      table: { defaultValue: { summary: 'm' } },
    },
    locale: { control: 'text', description: 'A BCP-47 locale override' },
    isDateDisabled: {
      control: false,
      description:
        'Blocks each day it returns true for, on top of min, max and the other disabling props',
      table: { type: { summary: '(date: Date) => boolean' } },
    },
    dayContent: {
      control: false,
      description:
        'Returns what a day shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date',
      table: {
        type: { summary: '(date: Date) => string | TemplateResult | null' },
      },
    },
    onInput: {
      action: 'input',
      description:
        'Fires while the user picks, in range mode already on the first day.',
      table: { category: 'Events' },
    },
    onChange: {
      action: 'change',
      description:
        'Fires when a date or a whole range is chosen; `event.target.value` holds it.',
      table: { category: 'Events' },
    },
    onFocusDay: {
      action: 'focus-day',
      description:
        'Fires when another day gets the focus or the pointer; `event.detail.date` is that day.',
      table: { category: 'Events' },
    },
    onViewChange: {
      action: 'view-change',
      description:
        'Fires on a change to the day, month or year grid; `event.detail` has the new `view` and its `date`.',
      table: { category: 'Events' },
    },
  },
  args: {
    onInput: fn(),
    onChange: fn(),
    onFocusDay: fn(),
    onViewChange: fn(),
  },
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A single-date calendar. */
export const Default: Story = {
  args: { value: '2026-07-02' },
};

/** Selecting a start and end date. */
export const RangeMode: Story = {
  args: { mode: 'range', value: '2026-07-02/2026-07-09' },
};

/** Shows the ISO week-number column alongside the grid. */
export const WithWeekNumbers: Story = {
  args: { value: '2026-07-02', 'with-week-numbers': true },
};

/** Blocks a holiday and marks it in the calendar. */
export const Holidays: Story = {
  tags: ['interaction'],
  args: {
    value: '2026-07-02',
    isDateDisabled: isHoliday,
    dayContent: (date) => (isHoliday(date) ? '🎉' : null),
  },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('wa-date-picker');
    const day = (iso: string) =>
      host?.shadowRoot?.querySelector(`[data-date="${iso}"]`);
    await waitFor(() =>
      expect(day('2026-07-14')).toHaveAttribute('aria-disabled', 'true')
    );
    await expect(day('2026-07-14')?.textContent.trim()).toBe('🎉');
    await expect(day('2026-07-15')).toHaveAttribute('aria-disabled', 'false');
    await expect(day('2026-07-15')?.textContent.trim()).toBe('15');
  },
};

export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div
      style={{
        display: 'grid',
        // Two columns: three overflowed Chromatic's 1200px viewport, and the
        // clipped right border rendered differently from run to run.
        gridTemplateColumns: 'repeat(2, 360px)',
        gap: '2rem',
        padding: '1.5rem',
      }}
    >
      <DatePicker value="2026-07-02" today="2026-07-15" locale="en-US" />
      <DatePicker
        mode="range"
        value="2026-07-02/2026-07-09"
        today="2026-07-15"
        locale="en-US"
      />
      <DatePicker
        value="2026-07-02"
        with-week-numbers
        with-outside-days
        today="2026-07-15"
        locale="en-US"
      />
      <DatePicker
        value="2026-07-02"
        min="2026-07-01"
        max="2026-07-24"
        disabled-days-of-week="sat sun"
        today="2026-07-15"
        locale="en-US"
      />
      <DatePicker
        value="2026-07-02"
        disabled
        today="2026-07-15"
        locale="en-US"
      />
      <DatePicker
        value="2026-07-02"
        readonly
        today="2026-07-15"
        locale="en-US"
      />
      {(['xs', 's', 'm', 'l', 'xl'] as const).map((size) => (
        <DatePicker
          key={size}
          size={size}
          value="2026-07-02"
          today="2026-07-15"
          locale="en-US"
        />
      ))}
    </div>
  ),
};
