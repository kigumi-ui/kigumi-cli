import type { Meta, StoryObj } from '@storybook/react-vite';
import { Scroller } from '@/components/ui';

/** Adds a scrollable container with optional shadow indicators */
const meta = {
  title: 'Components/Scroller',
  component: Scroller,
  tags: ['autodocs'],
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical'],
      description: 'Scroll direction',
      table: { defaultValue: { summary: 'horizontal' } },
    },
    'with-scroll-indicator': {
      control: 'boolean',
      description:
        '**Deprecated.** The scroll shadows show by default; set without-shadow to hide them. Removed in the next major.',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-scrollbar': {
      control: 'boolean',
      description: 'Hides the scrollbar',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-shadow': {
      control: 'boolean',
      description: 'Hides shadow indicators',
      table: { defaultValue: { summary: 'false' } },
    },
  },
} satisfies Meta<typeof Scroller>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A vertical scroller with overflow content and edge shadows. */
export const Default: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <Scroller
      {...args}
      style={{
        height: '200px',
        border: '1px solid var(--wa-color-neutral-200)',
        borderRadius: '0.5rem',
      }}
    >
      {Array.from({ length: 20 }, (_, i) => (
        <div
          key={i}
          style={{
            padding: '0.5rem 1rem',
            borderBottom: '1px solid var(--wa-color-neutral-100)',
          }}
        >
          Item {i + 1}
        </div>
      ))}
    </Scroller>
  ),
};

/** Scrolls content horizontally with side shadows. */
export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => (
    <Scroller
      {...args}
      style={{
        border: '1px solid var(--wa-color-neutral-200)',
        borderRadius: '0.5rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          gap: '0.5rem',
          padding: '1rem',
          width: 'max-content',
        }}
      >
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={i}
            style={{
              width: '120px',
              height: '80px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'var(--wa-color-neutral-100)',
              borderRadius: '0.5rem',
              flexShrink: 0,
            }}
          >
            Card {i + 1}
          </div>
        ))}
      </div>
    </Scroller>
  ),
};

/** Hides the scrollbar while keeping content scrollable. */
export const WithoutScrollbar: Story = {
  args: { orientation: 'vertical', 'without-scrollbar': true },
  render: (args) => (
    <Scroller
      {...args}
      style={{
        height: '200px',
        border: '1px solid var(--wa-color-neutral-200)',
        borderRadius: '0.5rem',
      }}
    >
      {Array.from({ length: 20 }, (_, i) => (
        <div
          key={i}
          style={{
            padding: '0.5rem 1rem',
            borderBottom: '1px solid var(--wa-color-neutral-100)',
          }}
        >
          Item {i + 1} (scrollbar hidden)
        </div>
      ))}
    </Scroller>
  ),
};

/** Removes the edge shadows for a flat appearance. */
export const WithoutShadow: Story = {
  args: { orientation: 'vertical', 'without-shadow': true },
  render: (args) => (
    <Scroller
      {...args}
      style={{
        height: '200px',
        border: '1px solid var(--wa-color-neutral-200)',
        borderRadius: '0.5rem',
      }}
    >
      {Array.from({ length: 20 }, (_, i) => (
        <div
          key={i}
          style={{
            padding: '0.5rem 1rem',
            borderBottom: '1px solid var(--wa-color-neutral-100)',
          }}
        >
          Item {i + 1} (no fade shadow)
        </div>
      ))}
    </Scroller>
  ),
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
        gap: '2rem',
        padding: '1.5rem',
      }}
    >
      {[
        { label: 'Vertical', props: {} },
        { label: 'Without shadow', props: { 'without-shadow': true } },
        { label: 'Without scrollbar', props: { 'without-scrollbar': true } },
      ].map(({ label, props }) => (
        <Scroller
          key={label}
          {...props}
          orientation="vertical"
          style={{ height: '120px', width: '300px' }}
        >
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ padding: '0.5rem 1rem' }}>
              {label} item {i + 1}
            </div>
          ))}
        </Scroller>
      ))}
      <Scroller orientation="horizontal" style={{ width: '300px' }}>
        <div style={{ display: 'flex', gap: '0.5rem', width: 'max-content' }}>
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              style={{
                width: '100px',
                padding: '1.5rem 0',
                textAlign: 'center',
                background: 'var(--wa-color-neutral-fill-quiet)',
              }}
            >
              Card {i + 1}
            </div>
          ))}
        </div>
      </Scroller>
    </div>
  ),
};
