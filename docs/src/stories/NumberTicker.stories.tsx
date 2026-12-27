import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import {
  Button,
  Card,
  NumberTicker,
  type NumberTickerRef,
} from '@/components/ui';
import { clickTrigger, installEventProbe } from '@/test-utils/play-helpers';

/**
 * Runs a number up or down to its value once it scrolls into view.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Number Ticker',
  component: NumberTicker,
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: 'number',
      description:
        'Number to arrive at; a later change runs from the number on show to the new one',
      table: { defaultValue: { summary: '0' } },
    },
    'start-value': {
      control: 'number',
      description: 'Number the first run and restart() begin with',
      table: { defaultValue: { summary: '0' } },
    },
    duration: {
      control: 'number',
      description:
        'Longest time a run takes, in milliseconds; 0 shows the value at once',
      table: { defaultValue: { summary: '2000' } },
    },
    delay: {
      control: 'number',
      description:
        'Milliseconds to wait before a run that begins at start-value',
      table: { defaultValue: { summary: '0' } },
    },
    easing: {
      control: 'text',
      description: 'Pace of the run, as a CSS easing function',
      table: { defaultValue: { summary: 'cubic-bezier(0.16, 1, 0.3, 1)' } },
    },
    eager: {
      control: 'boolean',
      description: 'Runs straight away, also while out of view',
      table: { defaultValue: { summary: 'false' } },
    },
    type: {
      control: 'select',
      options: ['currency', 'decimal', 'percent'],
      description:
        'Shows the number as a plain number, an amount of money or a percentage (0.5 is 50%)',
      table: { defaultValue: { summary: 'decimal' } },
    },
    'without-grouping': {
      control: 'boolean',
      description: 'Leaves out thousands separators',
      table: { defaultValue: { summary: 'false' } },
    },
    currency: {
      control: 'text',
      description: 'ISO 4217 code of the currency, such as EUR',
      table: { defaultValue: { summary: 'USD' } },
    },
    'currency-display': {
      control: 'select',
      options: ['symbol', 'narrowSymbol', 'code', 'name'],
      description: 'Writes the currency as a symbol, a code or a name',
      table: { defaultValue: { summary: 'symbol' } },
    },
    'minimum-integer-digits': {
      control: 'number',
      description: 'Fewest digits before the decimal point, from 1 to 21',
    },
    'minimum-fraction-digits': {
      control: 'number',
      description:
        'Fewest digits after the decimal point, from 0 to 100; also the most when maximum-fraction-digits is unset',
    },
    'maximum-fraction-digits': {
      control: 'number',
      description:
        'Most digits after the decimal point, from 0 to 100; also the fewest when minimum-fraction-digits is unset',
    },
    'minimum-significant-digits': {
      control: 'number',
      description: 'Fewest significant digits, from 1 to 21',
    },
    'maximum-significant-digits': {
      control: 'number',
      description: 'Most significant digits, from 1 to 21',
    },
    valueFormatter: {
      control: false,
      description:
        'Turns the number into the text on show, also while it runs, so round it; type, currency and the digit props no longer apply',
      table: { type: { summary: '(value: number) => string' } },
    },
    onFinish: {
      action: 'finish',
      description: 'Fires each time the number has arrived at its value.',
      table: { category: 'Events' },
    },
  },
  args: { onFinish: fn() },
} satisfies Meta<typeof NumberTicker>;

export default meta;
type Story = StoryObj<typeof meta>;

function tickerIn(canvasElement: HTMLElement) {
  const host = canvasElement.querySelector('wa-number-ticker');
  if (!host) throw new Error('wa-number-ticker not found');
  return host;
}

/** The text sighted visitors see; while it runs, a second one holds the final value. */
function shownText(host: Element): string | null | undefined {
  return host.shadowRoot?.querySelector('span')?.textContent;
}

/** Runs from 0 to the value, and `onFinish` tells your code when it is there. */
export const Default: Story = {
  tags: ['interaction'],
  args: { value: 12480, lang: 'en', style: { fontSize: '3rem' } },
  play: async ({ args, canvasElement }) => {
    const host = tickerIn(canvasElement);
    const cleanup = installEventProbe(host, 'wa-finish', args.onFinish);
    await waitFor(() => expect(args.onFinish).toHaveBeenCalled(), {
      timeout: 5000,
    });
    await expect(shownText(host)).toBe('12,480');
    cleanup();
  },
};

/** Money, a percentage and a fixed number of decimals. */
export const Formats: Story = {
  render: () => (
    <div className="wa-grid">
      <Card>
        <div slot="header">Revenue</div>
        <NumberTicker
          type="currency"
          currency="EUR"
          value={48250}
          maximum-fraction-digits={0}
        />
      </Card>
      <Card>
        <div slot="header">Uptime</div>
        <NumberTicker
          type="percent"
          value={0.998}
          minimum-fraction-digits={1}
        />
      </Card>
      <Card>
        <div slot="header">Rating</div>
        <NumberTicker value={4.7} minimum-fraction-digits={2} />
      </Card>
    </div>
  ),
};

/**
 * `valueFormatter` turns the number into the text on show, on every step of
 * the run, so it rounds as well. It is a function, so it is passed from
 * JavaScript.
 */
export const ValueFormatter: Story = {
  tags: ['interaction'],
  args: {
    value: 128,
    duration: 500,
    valueFormatter: (value: number) => `${Math.round(value)} km`,
  },
  play: async ({ canvasElement }) => {
    const host = tickerIn(canvasElement);
    await waitFor(() => expect(shownText(host)).toBe('128 km'), {
      timeout: 5000,
    });
  },
};

/** `restart()` on the ref plays the run again from `start-value`. */
export const Restart: Story = {
  tags: ['interaction'],
  args: { 'start-value': 100, value: 0, duration: 500 },
  render: function Render(args) {
    const ticker = useRef<NumberTickerRef>(null);
    return (
      <div className="wa-stack wa-align-items-start">
        <NumberTicker {...args} ref={ticker} />
        <Button onClick={() => ticker.current?.restart()}>Run again</Button>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const host = tickerIn(canvasElement);
    const finished = fn();
    const cleanup = installEventProbe(host, 'wa-finish', finished);
    await waitFor(() => expect(shownText(host)).toBe('0'), { timeout: 5000 });
    finished.mockClear();

    await clickTrigger(within(canvasElement), 'Run again');
    await waitFor(() => expect(finished).toHaveBeenCalledTimes(1), {
      timeout: 5000,
    });
    await expect(shownText(host)).toBe('0');
    cleanup();
  },
};

/** Counts with a steady pace, after half a second. */
export const Pace: Story = {
  args: { value: 500, duration: 3000, delay: 500, easing: 'linear' },
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  // No duration, so each number shows its value at once.
  render: () => (
    <div className="wa-stack" lang="en" style={{ padding: '1.5rem' }}>
      <NumberTicker eager duration={0} value={12480} />
      <NumberTicker eager duration={0} value={12480} without-grouping />
      <NumberTicker eager duration={0} value={99.5} type="currency" />
      <NumberTicker eager duration={0} value={0.42} type="percent" />
      <NumberTicker
        eager
        duration={0}
        value={128}
        valueFormatter={(value) => `${Math.round(value)} km`}
      />
    </div>
  ),
};
