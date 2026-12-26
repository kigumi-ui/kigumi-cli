import type { Meta, StoryObj } from '@storybook/react-vite';
import { DropdownItem, Dropdown, Button, Icon, Divider } from '@/components/ui';
import { fn } from 'storybook/test';

/** Dropdown items are used inside dropdowns to represent individual menu items */
const meta = {
  title: 'Components/Dropdown Item',
  component: DropdownItem,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['normal', 'checkbox'],
      description: 'The type of menu item',
      table: { defaultValue: { summary: 'normal' } },
    },
    checked: {
      control: 'boolean',
      description: 'Draws the item in a checked state (checkbox type)',
      table: { defaultValue: { summary: 'false' } },
    },
    value: { control: 'text', description: 'A unique value for the menu item' },
    disabled: {
      control: 'boolean',
      description: 'Disables the menu item',
      table: { defaultValue: { summary: 'false' } },
    },
    loading: {
      control: 'boolean',
      description:
        '**Deprecated.** Dropdown items have no loading state, so remove this prop. Removed in the next major.',
      table: { defaultValue: { summary: 'false' } },
    },
    variant: {
      control: 'select',
      options: ['default', 'danger'],
      description: 'The dropdown item variant',
      table: { defaultValue: { summary: 'default' } },
    },
    href: {
      control: 'text',
      description: 'When set, selecting the item navigates to this URL',
    },
    target: {
      control: 'select',
      options: ['_blank', '_parent', '_self', '_top'],
      description:
        'Tells the browser where to open the link (when href is set)',
    },
    rel: {
      control: 'text',
      description:
        'The rel attribute on the underlying link (when href is set)',
    },
    download: {
      control: 'text',
      description: 'Download filename (when href is set)',
    },
    onBlur: {
      action: 'blur',
      description: 'Emitted when the dropdown item loses focus.',
      table: { category: 'Events' },
    },
    onFocus: {
      action: 'focus',
      description: 'Emitted when the dropdown item gains focus.',
      table: { category: 'Events' },
    },
  },
  args: {
    onBlur: fn(),
    onFocus: fn(),
  },
} satisfies Meta<typeof DropdownItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A plain text dropdown item. */
export const Default: Story = {
  render: (args) => (
    <Dropdown>
      <Button slot="trigger" with-caret>
        Actions
      </Button>
      <DropdownItem {...args}>Menu Item</DropdownItem>
      <DropdownItem value="edit">Edit</DropdownItem>
      <DropdownItem value="duplicate">Duplicate</DropdownItem>
    </Dropdown>
  ),
};

/** Shows action, checkbox, and radio item types. */
export const Variants: Story = {
  render: () => (
    <Dropdown>
      <Button slot="trigger" with-caret>
        Options
      </Button>
      <DropdownItem value="edit">
        <Icon name="pencil" slot="icon" />
        Edit
      </DropdownItem>
      <DropdownItem value="copy">
        <Icon name="copy" slot="icon" />
        Duplicate
      </DropdownItem>
      <DropdownItem value="share">
        <Icon name="share" slot="icon" />
        Share
      </DropdownItem>
      <Divider />
      <DropdownItem value="delete" variant="danger">
        <Icon name="trash" slot="icon" />
        Delete
      </DropdownItem>
    </Dropdown>
  ),
};

/** A checkbox item that toggles its checked state. */
export const Checkbox: Story = {
  render: () => (
    <Dropdown>
      <Button slot="trigger" with-caret>
        View Options
      </Button>
      <DropdownItem type="checkbox" checked value="grid">
        Grid view
      </DropdownItem>
      <DropdownItem type="checkbox" value="labels">
        Show labels
      </DropdownItem>
      <DropdownItem type="checkbox" checked value="details">
        Show details
      </DropdownItem>
      <Divider />
      <DropdownItem type="checkbox" disabled value="experimental">
        Experimental features
      </DropdownItem>
    </Dropdown>
  ),
};

/** Navigates when selected. The item stays a menu item for assistive devices. */
export const AsLink: Story = {
  render: () => (
    <Dropdown>
      <Button slot="trigger" with-caret>
        Links
      </Button>
      <DropdownItem
        href="https://webawesome.com/docs"
        target="_blank"
        rel="noreferrer noopener"
      >
        Web Awesome docs
      </DropdownItem>
      <DropdownItem href="https://kigumi.style" target="_blank">
        Kigumi
      </DropdownItem>
    </Dropdown>
  ),
};

/** A non-interactive disabled dropdown item. */
export const Disabled: Story = {
  render: () => (
    <Dropdown>
      <Button slot="trigger" with-caret>
        Actions
      </Button>
      <DropdownItem value="edit">Edit</DropdownItem>
      <DropdownItem value="archive" disabled>
        Archive (no permission)
      </DropdownItem>
      <DropdownItem value="delete" variant="danger" disabled>
        Delete (no permission)
      </DropdownItem>
    </Dropdown>
  ),
};

/** Adds a keyboard shortcut hint in the suffix slot. */
export const WithSuffixSlot: Story = {
  render: () => (
    <Dropdown>
      <Button slot="trigger" with-caret>
        File
      </Button>
      <DropdownItem value="new">
        New File
        <span
          slot="details"
          style={{ fontSize: '0.75rem', color: 'var(--wa-color-neutral-500)' }}
        >
          ⌘N
        </span>
      </DropdownItem>
      <DropdownItem value="open">
        Open…
        <span
          slot="details"
          style={{ fontSize: '0.75rem', color: 'var(--wa-color-neutral-500)' }}
        >
          ⌘O
        </span>
      </DropdownItem>
      <DropdownItem value="save">
        Save
        <span
          slot="details"
          style={{ fontSize: '0.75rem', color: 'var(--wa-color-neutral-500)' }}
        >
          ⌘S
        </span>
      </DropdownItem>
    </Dropdown>
  ),
};

export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div style={{ minHeight: '420px', padding: '1.5rem' }}>
      <Dropdown open>
        <Button slot="trigger" with-caret>
          Actions
        </Button>
        <DropdownItem value="edit">Plain item</DropdownItem>
        <DropdownItem value="copy">
          <Icon name="copy" slot="icon" />
          With icon
        </DropdownItem>
        <DropdownItem value="save">
          With details
          <span slot="details">⌘S</span>
        </DropdownItem>
        <DropdownItem value="archive" disabled>
          Disabled
        </DropdownItem>
        <Divider />
        <DropdownItem type="checkbox" checked value="grid">
          Checked
        </DropdownItem>
        <DropdownItem type="checkbox" value="labels">
          Unchecked
        </DropdownItem>
        <DropdownItem type="checkbox" disabled value="experimental">
          Disabled checkbox
        </DropdownItem>
        <Divider />
        <DropdownItem value="delete" variant="danger">
          <Icon name="trash" slot="icon" />
          Danger
        </DropdownItem>
      </Dropdown>
    </div>
  ),
};
