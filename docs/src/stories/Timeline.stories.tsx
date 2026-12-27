import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, Icon, Timeline, TimelineItem } from '@/components/ui';

/**
 * Lists events in the order they happened, along a line.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Timeline',
  component: Timeline,
  tags: ['autodocs'],
  argTypes: {
    orientation: {
      control: 'select',
      options: ['horizontal', 'vertical', 'auto'],
      description:
        'Direction of the line; auto runs in a row where the items fit and in a column where they do not',
      table: { defaultValue: { summary: 'vertical' } },
    },
    'marker-placement': {
      control: 'select',
      options: ['start', 'end', 'alternate'],
      description:
        'Side of the content the markers are on; alternate switches from item to item. Column layout only',
      table: { defaultValue: { summary: 'start' } },
    },
    'marker-alignment': {
      control: 'select',
      options: ['start', 'center'],
      description:
        'Puts the marker at the first line of its item or at the middle of it. Column layout only',
      table: { defaultValue: { summary: 'start' } },
    },
    label: {
      control: 'text',
      description:
        'Accessible name of the timeline; worth setting when a page has several',
    },
  },
  args: { label: 'Order history' },
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

const ORDER = [
  { title: 'Ordered', day: 'Monday', icon: 'cart-shopping' },
  { title: 'Packed', day: 'Tuesday', icon: 'box' },
  { title: 'Shipped', day: 'Wednesday', icon: 'truck' },
  { title: 'Delivered', day: 'Friday', icon: 'house' },
];

const orderItems = ORDER.map(({ title, day }) => (
  <TimelineItem key={title}>
    <span slot="opposite">{day}</span>
    {title}
  </TimelineItem>
));

/** A column of events, each with its day on the opposite side of the line. */
export const Default: Story = {
  render: (args) => <Timeline {...args}>{orderItems}</Timeline>,
};

/** The same events in a row. */
export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
  render: (args) => <Timeline {...args}>{orderItems}</Timeline>,
};

/** A row while there is room for it, a column when the container gets narrow. */
export const Responsive: Story = {
  args: { orientation: 'auto' },
  render: (args) => (
    <div
      style={{
        resize: 'horizontal',
        overflow: 'auto',
        padding: 'var(--wa-space-m)',
        border: '1px solid var(--wa-color-surface-border)',
      }}
    >
      <Timeline {...args}>{orderItems}</Timeline>
    </div>
  ),
};

/** Icons in the markers, and content that switches sides from item to item. */
export const Alternating: Story = {
  args: { 'marker-placement': 'alternate' },
  render: (args) => (
    <Timeline {...args}>
      {ORDER.map(({ title, day, icon }) => (
        <TimelineItem key={title} variant="brand">
          <Icon slot="icon" name={icon} />
          <span slot="opposite">{day}</span>
          {title}
        </TimelineItem>
      ))}
    </Timeline>
  ),
};

/** Markers centred on taller content, such as cards. */
export const WithCards: Story = {
  args: { 'marker-alignment': 'center' },
  render: (args) => (
    <Timeline {...args}>
      {ORDER.map(({ title, day }) => (
        <TimelineItem key={title}>
          <Card>
            <strong>{title}</strong>
            <p style={{ margin: 0 }}>{day}</p>
          </Card>
        </TimelineItem>
      ))}
    </Timeline>
  ),
};

/** Static snapshot for visual regression testing. */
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
      <Timeline label="Vertical">{orderItems}</Timeline>
      <Timeline label="Horizontal" orientation="horizontal">
        {orderItems}
      </Timeline>
      <Timeline label="Markers at the end" marker-placement="end">
        {orderItems}
      </Timeline>
      <Timeline label="Alternating" marker-placement="alternate">
        {orderItems}
      </Timeline>
      <Timeline label="Centred" marker-alignment="center">
        <TimelineItem>
          <Card>First</Card>
        </TimelineItem>
        <TimelineItem>
          <Card>Second</Card>
        </TimelineItem>
      </Timeline>
    </div>
  ),
};
