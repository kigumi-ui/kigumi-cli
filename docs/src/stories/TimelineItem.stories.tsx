import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar, Icon, Timeline, TimelineItem } from '@/components/ui';

/**
 * One event of a Timeline, with a marker, its content and an optional
 * opposite side.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Timeline Item',
  component: TimelineItem,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['neutral', 'brand', 'success', 'warning', 'danger'],
      description:
        'Semantic color of the marker; add an icon or text, since color alone carries no meaning',
      table: { defaultValue: { summary: 'neutral' } },
    },
  },
} satisfies Meta<typeof TimelineItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An event with a time on the opposite side; the controls apply to the second one. */
export const Default: Story = {
  args: { variant: 'brand' },
  render: (args) => (
    <Timeline label="Build">
      <TimelineItem>
        <span slot="opposite">09:00</span>
        Build started
      </TimelineItem>
      <TimelineItem {...args}>
        <span slot="opposite">09:04</span>
        Tests running
      </TimelineItem>
      <TimelineItem>
        <span slot="opposite">09:12</span>
        Published
      </TimelineItem>
    </Timeline>
  ),
};

const variantItems = (
  <>
    <TimelineItem variant="neutral">
      <Icon slot="icon" name="circle-info" />
      Neutral
    </TimelineItem>
    <TimelineItem variant="brand">
      <Icon slot="icon" name="star" />
      Brand
    </TimelineItem>
    <TimelineItem variant="success">
      <Icon slot="icon" name="check" />
      Success
    </TimelineItem>
    <TimelineItem variant="warning">
      <Icon slot="icon" name="triangle-exclamation" />
      Warning
    </TimelineItem>
    <TimelineItem variant="danger">
      <Icon slot="icon" name="xmark" />
      Danger
    </TimelineItem>
  </>
);

/** Every variant, each with an icon that says the same as the color. */
export const Variants: Story = {
  render: () => <Timeline label="Variants">{variantItems}</Timeline>,
};

/** Who did it, as an avatar in place of an icon. */
export const WithAvatar: Story = {
  render: () => (
    <Timeline label="Activity">
      <TimelineItem>
        <Avatar slot="icon" initials="AB" label="Ada" />
        Ada opened the request
      </TimelineItem>
      <TimelineItem>
        <Avatar slot="icon" initials="LT" label="Linus" />
        Linus approved it
      </TimelineItem>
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
    <div style={{ padding: '1.5rem' }}>
      <Timeline label="States">
        <TimelineItem>No icon</TimelineItem>
        {variantItems}
        <TimelineItem>
          <Avatar slot="icon" initials="AB" label="Ada" />
          Avatar
          <span slot="opposite">Opposite</span>
        </TimelineItem>
      </Timeline>
    </div>
  ),
};
