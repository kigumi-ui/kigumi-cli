import type { Meta, StoryObj } from '@storybook/react-vite';
import { DatePicker } from '@/components/ui';
import { expect, fn, waitFor } from 'storybook/test';

/** Bastille Day: closed, so nobody can book it. */
const isHoliday = (date: Date): boolean =>
  date.getMonth() === 6 && date.getDate() === 14;

/** A calendar on the page to pick a day or a range from */
const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  argTypes: {
    mode: {
      control: 'select',
      options: ['single', 'range'],
      description: 'Pick a single day or a range',
      table: { defaultValue: { summary: 'single' } },
    },
    value: {
      control: 'text',
      description: 'Chosen day (YYYY-MM-DD), or range (YYYY-MM-DD/YYYY-MM-DD)',
    },
    min: {
      control: 'text',
      description: 'First day that can be picked (YYYY-MM-DD)',
    },
    max: {
      control: 'text',
      description: 'Last day that can be picked (YYYY-MM-DD)',
    },
    today: {
      control: 'text',
      description: 'Date to treat as today (YYYY-MM-DD)',
    },
    'focused-date': {
      control: 'text',
      description: 'Day the keyboard focus is on (YYYY-MM-DD)',
    },
    view: {
      control: 'select',
      options: ['months', 'days', 'years'],
      description: 'Grid on show: days, months or years',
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
        'How far the arrows move: all visible months or a single one',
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
      description: 'Fills the grid with days of the months before and after',
      table: { defaultValue: { summary: 'false' } },
    },
    'with-week-numbers': {
      control: 'boolean',
      description: 'Adds the ISO week number to each row',
      table: { defaultValue: { summary: 'false' } },
    },
    'weekday-format': {
      control: 'select',
      options: ['narrow', 'short', 'long'],
      description: 'Length of the weekday names',
      table: { defaultValue: { summary: 'short' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Turns the calendar off',
      table: { defaultValue: { summary: 'false' } },
    },
    readonly: {
      control: 'boolean',
      description: 'Shows the chosen date but lets nobody change it',
      table: { defaultValue: { summary: 'false' } },
    },
    'disabled-dates': {
      control: 'text',
      description: 'Days to block, as YYYY-MM-DD separated by spaces',
    },
    'disabled-days-of-week': {
      control: 'text',
      description: 'Weekdays to block, such as "sat sun"',
    },
    'disable-past': {
      control: 'boolean',
      description: 'Blocks every day before today',
      table: { defaultValue: { summary: 'false' } },
    },
    'disable-future': {
      control: 'boolean',
      description: 'Blocks every day after today',
      table: { defaultValue: { summary: 'false' } },
    },
    'min-range': {
      control: 'number',
      description: 'Fewest days a range may span; 0 allows any',
      table: { defaultValue: { summary: '0' } },
    },
    'max-range': {
      control: 'number',
      description: 'Most days a range may span; 0 allows any',
      table: { defaultValue: { summary: '0' } },
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'Size of the control',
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
        'Fires when another day becomes the active one, by keyboard or paging, and while hovering to finish a range; `event.detail.date` is that day.',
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

/** Adds the week number in front of each row. */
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
