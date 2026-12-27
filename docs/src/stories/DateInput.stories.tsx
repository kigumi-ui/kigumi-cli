import type { Meta, StoryObj } from '@storybook/react-vite';
import { DateInput } from '@/components/ui';
import { expect, fn, waitFor } from 'storybook/test';

/** Bastille Day: closed, so nobody can book it. */
const isHoliday = (date: Date): boolean =>
  date.getMonth() === 6 && date.getDate() === 14;

/** A segmented date field with an optional popup calendar, for use in forms */
const meta = {
  title: 'Components/DateInput',
  component: DateInput,
  tags: ['autodocs'],
  argTypes: {
    name: {
      control: 'text',
      description: 'The name of the form control, submitted with form data',
    },
    value: {
      control: 'text',
      description: 'The current value; ISO date or range',
    },
    mode: {
      control: 'select',
      options: ['single', 'range'],
      description: 'Pick a single day or a range',
      table: { defaultValue: { summary: 'single' } },
    },
    label: {
      control: 'text',
      description: 'The input label (use the label slot for HTML)',
    },
    hint: {
      control: 'text',
      description: 'The hint text (use the hint slot for HTML)',
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'Size of the control',
      table: { defaultValue: { summary: 'm' } },
    },
    appearance: {
      control: 'select',
      options: ['filled', 'outlined', 'filled-outlined'],
      description: 'The visual appearance',
      table: { defaultValue: { summary: 'outlined' } },
    },
    pill: {
      control: 'boolean',
      description: 'Fully rounds the ends of the field',
      table: { defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'The form cannot be submitted without a date',
      table: { defaultValue: { summary: 'false' } },
    },
    readonly: {
      control: 'boolean',
      description: 'Shows the date but lets nobody change it',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the input',
      table: { defaultValue: { summary: 'false' } },
    },
    autocomplete: {
      control: 'text',
      description: 'Autofill hint for the browser, such as "bday"',
    },
    'with-clear': {
      control: 'boolean',
      description: 'Adds a button that empties the field once it has a date',
      table: { defaultValue: { summary: 'false' } },
    },
    min: { control: 'text', description: 'First day that can be picked' },
    max: { control: 'text', description: 'Last day that can be picked' },
    today: {
      control: 'text',
      description: 'Date to treat as today (YYYY-MM-DD)',
    },
    'first-day-of-week': {
      control: 'select',
      options: ['auto', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
      description: 'Weekday the calendar rows start with',
      table: { defaultValue: { summary: 'auto' } },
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
    months: {
      control: 'number',
      description: 'How many months the calendar shows at once',
      table: { defaultValue: { summary: '1' } },
    },
    'page-by': {
      control: 'select',
      options: ['months', 'single'],
      description:
        'How far the arrows move: all visible months or a single one',
      table: { defaultValue: { summary: 'months' } },
    },
    'with-outside-days': {
      control: 'boolean',
      description:
        'Fills the calendar grid with days of the months before and after',
      table: { defaultValue: { summary: 'false' } },
    },
    'with-week-numbers': {
      control: 'boolean',
      description: 'Adds the ISO week number to each calendar row',
      table: { defaultValue: { summary: 'false' } },
    },
    'weekday-format': {
      control: 'select',
      options: ['narrow', 'short', 'long'],
      description: 'Length of the weekday names in the calendar',
      table: { defaultValue: { summary: 'short' } },
    },
    open: {
      control: 'boolean',
      description: 'Opens or closes the calendar',
      table: { defaultValue: { summary: 'false' } },
    },
    placement: {
      control: 'select',
      options: [
        'top',
        'top-start',
        'top-end',
        'bottom',
        'bottom-start',
        'bottom-end',
      ],
      description: 'Side of the field the calendar opens on',
      table: { defaultValue: { summary: 'bottom-start' } },
    },
    distance: {
      control: 'number',
      description: 'Gap between field and calendar, in pixels',
      table: { defaultValue: { summary: '0' } },
    },
    'custom-error': {
      control: 'text',
      description:
        'Custom validation message; the control is invalid while it is set',
    },
    isDateDisabled: {
      control: false,
      description:
        'Blocks each day of the popup calendar it returns true for, on top of min, max and the other disabling props. A typed date is not checked, so validate it as well',
      table: { type: { summary: '(date: Date) => boolean' } },
    },
    dayContent: {
      control: false,
      description:
        'Returns what a day in the popup calendar shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date',
      table: {
        type: { summary: '(date: Date) => string | TemplateResult | null' },
      },
    },
    onInput: {
      action: 'input',
      description:
        'Fires on each edit, in the field or the calendar, also before the date is complete.',
      table: { category: 'Events' },
    },
    onChange: {
      action: 'change',
      description:
        'Fires as soon as a complete date is entered, picked or removed, without waiting for blur; a partly typed date does not fire it.',
      table: { category: 'Events' },
    },
    onFocus: {
      action: 'focus',
      description: 'Fires when the field gets focus.',
      table: { category: 'Events' },
    },
    onBlur: {
      action: 'blur',
      description: 'Fires when focus leaves the field.',
      table: { category: 'Events' },
    },
    onClear: {
      action: 'clear',
      description: 'Fires when the clear button empties the field.',
      table: { category: 'Events' },
    },
    onShow: {
      action: 'show',
      description:
        'Fires before the calendar opens; prevent the default to keep it closed.',
      table: { category: 'Events' },
    },
    onAfterShow: {
      action: 'after-show',
      description: 'Fires once the calendar is fully open.',
      table: { category: 'Events' },
    },
    onHide: {
      action: 'hide',
      description:
        'Fires before the calendar closes; prevent the default to keep it open.',
      table: { category: 'Events' },
    },
    onAfterHide: {
      action: 'after-hide',
      description: 'Fires once the calendar is fully closed.',
      table: { category: 'Events' },
    },
    onInvalid: {
      action: 'invalid',
      description:
        "Emitted when the form control has been checked for validity and its constraints aren't satisfied.",
      table: { category: 'Events' },
    },
  },
  args: {
    onInput: fn(),
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
    onClear: fn(),
    onShow: fn(),
    onAfterShow: fn(),
    onHide: fn(),
    onAfterHide: fn(),
    onInvalid: fn(),
  },
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A basic labeled date field. */
export const Default: Story = {
  args: { label: 'Start date' },
};

/** Required for form submission, with a clear button. */
export const Required: Story = {
  args: { label: 'Due date', required: true, 'with-clear': true },
};

/** Selecting a start and end date in one field. */
export const RangeMode: Story = {
  args: { label: 'Trip dates', mode: 'range' },
};

/**
 * Blocks a holiday in the popup calendar and marks it. A date typed into the
 * field is not checked, so validate it as well.
 */
export const Holidays: Story = {
  tags: ['interaction'],
  args: {
    label: 'Appointment',
    value: '2026-07-02',
    isDateDisabled: isHoliday,
    dayContent: (date) => (isHoliday(date) ? '🎉' : null),
  },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector<
      HTMLElement & { show?: () => void }
    >('wa-date-input');
    await customElements.whenDefined('wa-date-input');
    host?.show?.();
    const day = (iso: string) =>
      host?.shadowRoot
        ?.querySelector('wa-date-picker')
        ?.shadowRoot?.querySelector(`[data-date="${iso}"]`);
    await waitFor(() =>
      expect(day('2026-07-14')).toHaveAttribute('aria-disabled', 'true')
    );
    await expect(day('2026-07-14')?.textContent.trim()).toBe('🎉');
    await expect(day('2026-07-15')).toHaveAttribute('aria-disabled', 'false');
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
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        maxWidth: '360px',
        padding: '1.5rem',
      }}
    >
      <div style={{ height: '440px' }}>
        <DateInput
          label="Open"
          value="2026-07-02"
          open
          today="2026-07-15"
          lang="en-US"
        />
      </div>
      <DateInput
        label="Empty"
        hint="Pick a date"
        today="2026-07-15"
        lang="en-US"
      />
      <DateInput
        label="Required with clear"
        value="2026-07-02"
        required
        with-clear
        today="2026-07-15"
        lang="en-US"
      />
      <DateInput
        label="Range"
        mode="range"
        value="2026-07-02/2026-07-09"
        today="2026-07-15"
        lang="en-US"
      />
      <DateInput
        label="Filled pill"
        appearance="filled"
        pill
        value="2026-07-02"
        today="2026-07-15"
        lang="en-US"
      />
      <DateInput
        label="Disabled"
        value="2026-07-02"
        disabled
        today="2026-07-15"
        lang="en-US"
      />
      {(['xs', 's', 'm', 'l', 'xl'] as const).map((size) => (
        <DateInput
          key={size}
          label={`Size ${size}`}
          size={size}
          value="2026-07-02"
          today="2026-07-15"
          lang="en-US"
        />
      ))}
    </div>
  ),
};
