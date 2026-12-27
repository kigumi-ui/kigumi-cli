import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Button, Callout, Counter } from '@/components/ui';
import { installEventProbe } from '@/test-utils/play-helpers';

/**
 * Shows the time left until a date, or the time since one, in units from years to seconds.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Counter',
  component: Counter,
  tags: ['autodocs'],
  argTypes: {
    date: {
      control: 'text',
      description:
        'Moment to count to or from, as a Date or as text; write text in ISO 8601 with a time zone. Without it, duration applies',
      table: { type: { summary: 'string | Date' } },
    },
    duration: {
      control: 'number',
      description:
        'Length of a countdown without a date, in milliseconds; it starts when the counter appears and starts over when the value changes',
    },
    direction: {
      control: 'select',
      options: ['down', 'up'],
      description: 'Counts down to the date, or up from it',
      table: { defaultValue: { summary: 'down' } },
    },
    label: {
      control: 'text',
      description: 'Accessible name, such as what the countdown is for',
    },
    'largest-unit': {
      control: 'select',
      options: ['years', 'months', 'days', 'hours', 'minutes', 'seconds'],
      description:
        'Biggest unit on show; longer times count on in it, such as 36 hours with hours',
      table: { defaultValue: { summary: 'days' } },
    },
    'smallest-unit': {
      control: 'select',
      options: ['years', 'months', 'days', 'hours', 'minutes', 'seconds'],
      description: 'Smallest unit on show; anything below it is left out',
      table: { defaultValue: { summary: 'seconds' } },
    },
    format: {
      control: 'select',
      options: ['long', 'short', 'narrow'],
      description: 'Length of the unit names',
      table: { defaultValue: { summary: 'long' } },
    },
    'without-labels': {
      control: 'boolean',
      description: 'Shows the numbers without their unit names',
      table: { defaultValue: { summary: 'false' } },
    },
    delimiter: {
      control: 'text',
      description: 'Text between two units, such as a colon',
    },
    paused: {
      control: 'boolean',
      description:
        'Holds the count; it goes on from the same reading when turned off',
      table: { defaultValue: { summary: 'false' } },
    },
    valueFormatter: {
      control: false,
      description:
        'Turns the number of a unit into the text on show, given the number and its unit; without it, numbers have two digits. Screen readers announce the plain number',
      table: {
        type: { summary: '(value: number, unit: CounterUnit) => string' },
      },
    },
    onFinish: {
      action: 'finish',
      description:
        'Fires when a countdown that was running gets to zero; a date that is already over stays silent.',
      table: { category: 'Events' },
    },
  },
  args: { onFinish: fn() },
} satisfies Meta<typeof Counter>;

export default meta;
type Story = StoryObj<typeof meta>;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

function counterIn(canvasElement: HTMLElement) {
  const host = canvasElement.querySelector('wa-counter');
  if (!host) throw new Error('wa-counter not found');
  return host;
}

function shownValues(host: Element): string[] {
  const values = host.shadowRoot?.querySelectorAll('[part="value"]') ?? [];
  return [...values].map((value) => value.textContent ?? '');
}

/** Three days to go. `date` takes a `Date`, as here, or text such as `2030-01-01T00:00:00Z`. */
export const Default: Story = {
  args: { label: 'Sale ends in', date: new Date(Date.now() + 3 * DAY) },
};

/**
 * What happens at zero: content in the `finished` slot takes the place of the
 * units, and `onFinish` tells your code.
 */
export const Finish: Story = {
  tags: ['interaction'],
  args: { label: 'Doors open in', duration: 2000 },
  render: (args) => (
    <Counter {...args}>
      <Callout slot="finished" variant="success">
        The doors are open.
      </Callout>
    </Counter>
  ),
  play: async ({ args, canvasElement }) => {
    const host = counterIn(canvasElement);
    const cleanup = installEventProbe(host, 'wa-finish', args.onFinish);
    await waitFor(() => expect(args.onFinish).toHaveBeenCalled(), {
      timeout: 5000,
    });
    await waitFor(() => expect(shownValues(host)).toEqual([]));
    cleanup();
  },
};

/** Counts up from a moment in the past. */
export const CountUp: Story = {
  args: {
    label: 'Time since the last incident',
    direction: 'up',
    date: new Date(Date.now() - 400 * DAY),
    'largest-unit': 'years',
    'smallest-unit': 'minutes',
  },
};

/** Hours to seconds with a colon between them, like a clock. */
export const Clock: Story = {
  args: {
    label: 'Time left',
    duration: 36 * HOUR,
    'largest-unit': 'hours',
    'without-labels': true,
    delimiter: ':',
  },
};

/**
 * `valueFormatter` turns each number into the text on show. It is a function,
 * so it is passed from JavaScript.
 */
export const ValueFormatter: Story = {
  tags: ['interaction'],
  args: {
    label: 'Time left',
    duration: 2 * DAY + 5 * HOUR,
    'smallest-unit': 'hours',
    valueFormatter: (value: number, unit: string) =>
      unit === 'days' ? `${value} ×` : String(value),
  },
  play: async ({ canvasElement }) => {
    const host = counterIn(canvasElement);
    await waitFor(() => expect(shownValues(host)).toEqual(['2 ×', '5']));
  },
};

/** Your own unit names, one slot per unit. */
export const CustomLabels: Story = {
  args: {
    label: 'Until the party',
    duration: 5 * DAY,
    'smallest-unit': 'hours',
  },
  render: (args) => (
    <Counter {...args}>
      <span slot="days">sleeps</span>
      <span slot="hours">hours of dancing shoes</span>
    </Counter>
  ),
};

/** `paused` holds the count, and it goes on from the same reading. */
export const Paused: Story = {
  args: { label: 'Round', duration: 90_000, 'largest-unit': 'minutes' },
  render: function Render(args) {
    const [paused, setPaused] = useState(false);
    return (
      <div className="wa-stack wa-align-items-start">
        <Counter {...args} paused={paused} />
        <Button onClick={() => setPaused(!paused)}>
          {paused ? 'Go on' : 'Pause'}
        </Button>
      </div>
    );
  },
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  // Paused from the start, so every snapshot shows the full duration.
  render: () => (
    <div className="wa-stack wa-gap-xl" style={{ padding: '1.5rem' }}>
      <Counter paused duration={3 * DAY + 4 * HOUR} />
      <Counter paused duration={3 * DAY + 4 * HOUR} format="short" />
      <Counter paused duration={3 * DAY + 4 * HOUR} format="narrow" />
      <Counter
        paused
        duration={36 * HOUR}
        largest-unit="hours"
        delimiter=":"
        without-labels
      />
      <Counter
        paused
        duration={2 * DAY}
        smallest-unit="hours"
        valueFormatter={(value) => `${value}!`}
      />
      <Counter date="2020-01-01T00:00:00Z">
        <span slot="finished">It is over</span>
      </Counter>
    </div>
  ),
};
