import type { Meta, StoryObj } from '@storybook/react-vite';
import { RadarChart } from '@/components/ui';

/** Maps multiple variables onto radial axes to compare profiles at a glance */
const meta = {
  title: 'Components/RadarChart',
  component: RadarChart,
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Accessible name announced by assistive technology',
    },
    description: {
      control: 'text',
      description: 'Extended accessible description for the chart',
    },
    'legend-position': {
      control: 'select',
      options: ['top', 'right', 'bottom', 'left', 'start', 'end'],
      description: 'Placement of the dataset legend relative to the chart',
      table: { defaultValue: { summary: 'top' } },
    },
    stacked: {
      control: 'boolean',
      description:
        '**Deprecated.** Radar charts cannot stack datasets, so remove this prop. Removed in the next major.',
      table: { category: 'Deprecated', defaultValue: { summary: 'false' } },
    },
    grid: {
      control: 'select',
      options: ['x', 'y', 'both', 'none'],
      description:
        '**Deprecated.** Hide the radial grid by setting options.scales.r.grid.display to false in the chart JSON config (the application/json script inside the chart). Removed in the next major.',
      table: { category: 'Deprecated', defaultValue: { summary: 'both' } },
    },
    min: {
      control: 'number',
      description:
        '**Deprecated.** Set options.scales.r.min in the chart JSON config (the application/json script inside the chart) instead. Removed in the next major.',
      table: { category: 'Deprecated' },
    },
    max: {
      control: 'number',
      description:
        '**Deprecated.** Set options.scales.r.max in the chart JSON config (the application/json script inside the chart) instead. Removed in the next major.',
      table: { category: 'Deprecated' },
    },
    'without-animation': {
      control: 'boolean',
      description: 'Disables entrance and update motion effects',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-legend': {
      control: 'boolean',
      description: 'Hides the dataset legend entirely',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-tooltip': {
      control: 'boolean',
      description: 'Prevents hover tooltips from appearing on data points',
      table: { defaultValue: { summary: 'false' } },
    },
  },
} satisfies Meta<typeof RadarChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const featureComparisonConfig = {
  data: {
    labels: [
      'Performance',
      'Reliability',
      'Usability',
      'Security',
      'Scalability',
      'Cost',
    ],
    datasets: [
      { label: 'Product Alpha', data: [88, 72, 91, 65, 78, 82] },
      { label: 'Product Beta', data: [75, 85, 68, 90, 84, 70] },
    ],
  },
};

/** Radar chart comparing two products across six feature dimensions. */
export const Default: Story = {
  args: { label: 'Product feature comparison' },
  render: (args) => (
    <RadarChart {...args} style={{ height: '300px' }}>
      <script type="application/json">
        {JSON.stringify(featureComparisonConfig)}
      </script>
    </RadarChart>
  ),
};

const skillAssessmentConfig = {
  data: {
    labels: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'CSS', 'Testing'],
    datasets: [{ label: 'Skill Level', data: [92, 85, 88, 70, 78, 65] }],
  },
};

/** Single-dataset radar showing an individual skill assessment profile. */
export const SingleProfile: Story = {
  render: () => (
    <RadarChart label="Developer skill assessment" style={{ height: '300px' }}>
      <script type="application/json">
        {JSON.stringify(skillAssessmentConfig)}
      </script>
    </RadarChart>
  ),
};

/**
 * The radial scale is configured in the chart's JSON config, not through
 * props: `options.scales.r` pins the scale to 0 to 100 and hides its grid.
 * This replaces the deprecated `min`, `max` and `grid` props, which a radar
 * chart never applied.
 */
export const RadialScaleFromConfig: Story = {
  render: () => (
    <RadarChart label="Product feature comparison" style={{ height: '300px' }}>
      <script type="application/json">
        {JSON.stringify({
          ...featureComparisonConfig,
          options: {
            scales: { r: { min: 0, max: 100, grid: { display: false } } },
          },
        })}
      </script>
    </RadarChart>
  ),
};

export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div style={{ width: '600px', padding: '1.5rem' }}>
      <RadarChart
        label="Two series"
        without-animation
        style={{ height: '300px' }}
      >
        <script type="application/json">
          {JSON.stringify({
            data: {
              labels: ['Q1', 'Q2', 'Q3', 'Q4'],
              datasets: [
                { label: 'Online', data: [48, 62, 55, 71] },
                { label: 'In-Store', data: [35, 41, 38, 52] },
              ],
            },
          })}
        </script>
      </RadarChart>
    </div>
  ),
};
