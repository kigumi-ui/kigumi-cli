import { useState, useEffect } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { Combobox, Option, type ComboboxProps } from '@/components/ui';
import { installEventProbe, waitForCalled } from '@/test-utils/play-helpers';

const fruits = [
  'Apple',
  'Apricot',
  'Banana',
  'Blueberry',
  'Cherry',
  'Grape',
  'Kiwi',
  'Lemon',
  'Mango',
  'Orange',
  'Peach',
  'Pear',
  'Pineapple',
  'Plum',
  'Raspberry',
  'Strawberry',
  'Watermelon',
];

/** Type into the combobox's own text field, which sits in its shadow root. */
async function typeInto(canvas: HTMLElement, text: string): Promise<void> {
  const host = canvas.querySelector('wa-combobox');
  const input = await waitFor(() => {
    const el = host?.shadowRoot?.querySelector<HTMLInputElement>(
      'input[role="combobox"]'
    );
    if (!el) throw new Error('combobox input not rendered');
    return el;
  });
  await userEvent.type(input, text);
}

function visibleOptions(canvas: HTMLElement): string[] {
  return [...canvas.querySelectorAll<HTMLElement>('wa-option')]
    .filter((option) => !option.hidden)
    .map((option) => option.textContent.trim());
}

/** Combines a text input with a listbox for filtering and selecting options */
const meta = {
  title: 'Components/Combobox',
  component: Combobox,
  tags: ['autodocs'],
  argTypes: {
    'allow-custom-value': {
      control: 'boolean',
      description: 'Allows entering custom values',
      table: { defaultValue: { summary: 'false' } },
    },
    appearance: {
      control: 'select',
      options: ['filled', 'outlined', 'filled-outlined'],
      description: 'Visual appearance style',
      table: { defaultValue: { summary: 'outlined' } },
    },
    'allow-create': {
      control: 'boolean',
      description: 'Allows creating new options not in the list',
      table: { defaultValue: { summary: 'false' } },
    },
    autocapitalize: {
      control: 'select',
      options: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
      description: 'Controls autocapitalization on supported devices',
    },
    autocorrect: {
      control: 'boolean',
      description:
        'Turns autocorrect on or off; the browser decides when unset',
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the combobox',
      table: { defaultValue: { summary: 'false' } },
    },
    enterkeyhint: {
      control: 'select',
      options: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
      description: "Customizes the keyboard's Enter key label",
    },
    hint: { control: 'text', description: 'Hint text' },
    inputmode: {
      control: 'select',
      options: [
        'none',
        'text',
        'decimal',
        'numeric',
        'tel',
        'search',
        'email',
        'url',
      ],
      description: 'Controls virtual keyboard type',
    },
    label: { control: 'text', description: 'Label text' },
    'max-options-visible': {
      control: 'number',
      description: 'Maximum visible options before scrolling',
      table: { defaultValue: { summary: '3' } },
    },
    multiple: {
      control: 'boolean',
      description: 'Allows multiple selections',
      table: { defaultValue: { summary: 'false' } },
    },
    name: { control: 'text', description: 'Form field name' },
    open: {
      control: 'boolean',
      description: 'Whether the listbox is open',
      table: { disable: true, defaultValue: { summary: 'false' } },
    },
    pill: {
      control: 'boolean',
      description: 'Rounded edges style',
      table: { defaultValue: { summary: 'false' } },
    },
    placeholder: { control: 'text', description: 'Placeholder text' },
    placement: {
      control: 'select',
      options: ['top', 'bottom'],
      description: 'Listbox placement',
      table: { defaultValue: { summary: 'bottom' } },
    },
    required: {
      control: 'boolean',
      description: 'Makes field mandatory',
      table: { defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'Combobox size',
      table: { defaultValue: { summary: 'm' } },
    },
    spellcheck: {
      control: 'boolean',
      description: 'Turns spell checking on or off; on when unset',
    },
    'with-clear': {
      control: 'boolean',
      description: 'Shows clear button',
      table: { defaultValue: { summary: 'false' } },
    },
    value: { control: 'text', description: 'Current value of the combobox' },
    'custom-error': {
      control: 'text',
      description:
        'Custom validation message; the control is invalid while it is set',
    },
    server: {
      control: 'boolean',
      description:
        'Turns off client-side filtering; swap the options yourself on options-request',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      description:
        'Whether an options request is pending; reset it once new options are in',
      table: { defaultValue: { summary: 'false' } },
    },
    'filter-debounce': {
      control: 'number',
      description:
        'Milliseconds of typing pause before options are requested in server mode',
      table: { defaultValue: { summary: '250' } },
    },
    filter: {
      control: false,
      description:
        'Decides which options stay while the user types: gets an option and the typed text, returns true to keep it. Without it, options whose label contains the text stay. Not used in server mode',
      table: {
        type: { summary: '(option: WaOption, query: string) => boolean' },
      },
    },
    dataSource: {
      control: false,
      description:
        'Loads the options for the typed text, such as from your API: gets { query, signal } and returns { value, label } objects, elements or trusted HTML, directly or as a promise. Pass the same function on every render: a new one loads again while the list is open',
      table: {
        type: {
          summary:
            '(request: { query: string; signal: AbortSignal }) => Promise<ComboboxOptions> | ComboboxOptions',
        },
      },
    },
    onInput: {
      action: 'input',
      description: 'Emitted when the control receives input.',
      table: { category: 'Events' },
    },
    onChange: {
      action: 'change',
      description: "Emitted when the control's value changes.",
      table: { category: 'Events' },
    },
    onFocus: {
      action: 'focus',
      description: 'Emitted when the control gains focus.',
      table: { category: 'Events' },
    },
    onBlur: {
      action: 'blur',
      description: 'Emitted when the control loses focus.',
      table: { category: 'Events' },
    },
    onClear: {
      action: 'clear',
      description: "Emitted when the control's value is cleared.",
      table: { category: 'Events' },
    },
    onShow: {
      action: 'show',
      description: "Emitted when the combobox's menu opens.",
      table: { category: 'Events' },
    },
    onAfterShow: {
      action: 'after-show',
      description:
        "Emitted after the combobox's menu opens and all animations are complete.",
      table: { category: 'Events' },
    },
    onHide: {
      action: 'hide',
      description: "Emitted when the combobox's menu closes.",
      table: { category: 'Events' },
    },
    onAfterHide: {
      action: 'after-hide',
      description:
        "Emitted after the combobox's menu closes and all animations are complete.",
      table: { category: 'Events' },
    },
    onCreate: {
      action: 'create',
      description:
        'Emitted when the user selects the "create" option. Call `event.preventDefault()` to handle creation yourself. The event `detail` contains `{ inputValue: string }`.',
      table: { category: 'Events' },
    },
    onInvalid: {
      action: 'invalid',
      description:
        "Emitted when the form control has been checked for validity and its constraints aren't satisfied.",
      table: { category: 'Events' },
    },
    onOptionsRequest: {
      action: 'options-request',
      description:
        'Server mode: fires when options should be loaded; `event.detail` has the query and an AbortSignal.',
      table: { category: 'Events' },
    },
    onOptionsError: {
      action: 'options-error',
      description: 'Server mode: fires when a data source request fails.',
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
    onCreate: fn(),
    onInvalid: fn(),
    onOptionsRequest: fn(),
    onOptionsError: fn(),
  },
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A basic single-select combobox with filterable options. */
export const Default: Story = {
  tags: ['interaction'],
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const host = canvasElement.querySelector<HTMLElement>('wa-combobox');
    if (!host) throw new Error('wa-combobox not found');
    const cleanup = installEventProbe(host, 'change', args.onChange);
    // wa-combobox keeps its trigger input in shadow root; show() opens the
    // listbox programmatically without driving the popup-positioning logic.
    (host as HTMLElement & { show?: () => void }).show?.();
    const option = host.querySelector<HTMLElement>('wa-option[value="apple"]');
    if (!option) throw new Error('wa-option for Apple not found');
    await userEvent.click(option);
    await waitForCalled(args, 'onChange');
    cleanup();
  },
};

/** Adds a clear button to reset the selection. */
export const WithClear: Story = {
  args: { 'with-clear': true, value: 'apple' },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
};

/** Enables free-text entry when no matching option exists. */
export const AllowCustomValue: Story = {
  args: { 'allow-custom-value': true, placeholder: 'Type or select...' },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
};

/** Allows selecting more than one option at a time. */
export const Multiple: Story = {
  args: { multiple: true, placeholder: 'Select multiple fruits...' },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
};

/** Compares filled, outlined, and filled-outlined styles. */
export const Appearances: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        maxWidth: '300px',
      }}
    >
      {(['filled', 'outlined', 'filled-outlined'] as const).map((a) => (
        <Combobox key={a} appearance={a} label={a} placeholder="Search...">
          {fruits.slice(0, 5).map((f) => (
            <Option key={f} value={f.toLowerCase()}>
              {f}
            </Option>
          ))}
        </Combobox>
      ))}
    </div>
  ),
};

/** Shows small, medium, and large combobox sizes. */
export const Sizes: Story = {
  render: () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        maxWidth: '300px',
      }}
    >
      {(['s', 'm', 'l'] as const).map((s) => (
        <Combobox key={s} size={s} label={s} placeholder="Search...">
          {fruits.slice(0, 5).map((f) => (
            <Option key={f} value={f.toLowerCase()}>
              {f}
            </Option>
          ))}
        </Combobox>
      ))}
    </div>
  ),
};

/** Displays hint text beneath the control for user guidance. */
export const WithHint: Story = {
  args: { hint: 'Start typing to filter the list', label: 'Favorite Fruit' },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
};

/**
 * Server mode: client-side filtering is off, and each typed query fires
 * `onOptionsRequest`. This demo filters a local list after a short delay to
 * stand in for a network call, and resets `loading` once the options are in.
 */
export const ServerMode: Story = {
  args: { label: 'Fruit', placeholder: 'Type to search', server: true },
  render: (args) => {
    const [matches, setMatches] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    return (
      <div style={{ maxWidth: '300px' }}>
        <Combobox
          {...args}
          loading={loading}
          onOptionsRequest={(e) => {
            args.onOptionsRequest?.(e);
            const { query, signal } = e.detail;
            setLoading(true);
            const timer = setTimeout(() => {
              const q = query.toLowerCase();
              setMatches(fruits.filter((f) => f.toLowerCase().includes(q)));
              setLoading(false);
            }, 400);
            signal.addEventListener('abort', () => clearTimeout(timer));
          }}
        >
          {matches.map((f) => (
            <Option key={f} value={f.toLowerCase()}>
              {f}
            </Option>
          ))}
        </Combobox>
      </div>
    );
  },
};

/** Keeps only options that start with the typed text, instead of any match. */
export const Filter: Story = {
  tags: ['interaction'],
  args: {
    label: 'Fruit',
    filter: (option, query) =>
      option.label.toLowerCase().startsWith(query.toLowerCase()),
  },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
  // Without the filter, "ap" also matches Grape and Pineapple.
  play: async ({ canvasElement }) => {
    await typeInto(canvasElement, 'ap');
    await waitFor(() =>
      expect(visibleOptions(canvasElement)).toEqual(['Apple', 'Apricot'])
    );
  },
};

/** Stands in for a server: answers after a short delay, unless aborted. */
const searchFruits: ComboboxProps['dataSource'] = ({ query, signal }) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      const q = query.toLowerCase();
      resolve(
        fruits
          .filter((f) => f.toLowerCase().includes(q))
          .map((f) => ({ value: f.toLowerCase(), label: f }))
      );
    }, 400);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

/**
 * `dataSource` loads the options for what the user typed. Declare the
 * function outside the component (or memoize it): a new one on each render
 * loads again while the list is open.
 */
export const DataSource: Story = {
  tags: ['interaction'],
  args: {
    label: 'Fruit',
    placeholder: 'Type to search',
    dataSource: searchFruits,
  },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await typeInto(canvasElement, 'an');
    await waitFor(
      () =>
        expect(visibleOptions(canvasElement)).toEqual([
          'Banana',
          'Mango',
          'Orange',
        ]),
      { timeout: 5000 }
    );
  },
};

/** A non-interactive disabled combobox. */
export const Disabled: Story = {
  args: { disabled: true, value: 'apple', label: 'Fruit (disabled)' },
  render: (args) => (
    <div style={{ maxWidth: '300px' }}>
      <Combobox {...args}>
        {fruits.map((f) => (
          <Option key={f} value={f.toLowerCase()}>
            {f}
          </Option>
        ))}
      </Combobox>
    </div>
  ),
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: function Render() {
    // Web Awesome ignores `open` on the first render, so set it one frame later.
    const [open, setOpen] = useState(false);
    useEffect(() => {
      const frame = requestAnimationFrame(() => setOpen(true));
      return () => cancelAnimationFrame(frame);
    }, []);

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '2rem',
          padding: '1.5rem',
        }}
      >
        <Combobox label="Fruit" placeholder="Select a fruit">
          <Option value="apple">Apple</Option>
          <Option value="banana">Banana</Option>
          <Option value="cherry">Cherry</Option>
        </Combobox>
        <Combobox label="Disabled" disabled>
          <Option value="a">Option A</Option>
        </Combobox>
        <div style={{ minHeight: '16rem' }}>
          <Combobox label="Open" placeholder="Select a fruit" open={open}>
            <Option value="apple">Apple</Option>
            <Option value="banana">Banana</Option>
            <Option value="cherry">Cherry</Option>
          </Combobox>
        </div>
      </div>
    );
  },
};
