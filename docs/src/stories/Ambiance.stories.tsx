import type { Meta, StoryObj } from '@storybook/react-vite';
import type WaAmbiance from '@awesome.me/webawesome-pro/dist/components/ambiance/ambiance.js';
import { useState } from 'react';
import { expect, fn, waitFor } from 'storybook/test';
import { Ambiance, Button } from '@/components/ui';

/**
 * Reads the colors of an image inside it, so everything around the image can
 * match it through CSS custom properties. An image from another domain needs `crossOrigin` and a
 * server that allows it.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Ambiance',
  component: Ambiance,
  tags: ['autodocs'],
  argTypes: {
    recolor: {
      control: 'select',
      options: ['brand'],
      description:
        "Set to brand to give brand components, links and focus rings inside the image's accent color",
    },
    onLoad: {
      action: 'load',
      description: 'Fires each time the colors of an image are ready.',
      table: { category: 'Events' },
    },
    onError: {
      action: 'error',
      description:
        'Fires when the image does not load or its pixels may not be read, as with another domain that does not allow it.',
      table: { category: 'Events' },
    },
  },
  args: { onLoad: fn(), onError: fn() },
} satisfies Meta<typeof Ambiance>;

export default meta;
type Story = StoryObj<typeof meta>;

const cover = (
  <img
    src="https://picsum.photos/id/1015/300/300"
    crossOrigin="anonymous"
    alt="A river winding through a valley"
    width={120}
    height={120}
    style={{ borderRadius: 'var(--wa-border-radius-m)' }}
  />
);

const ALBUM_CSS = `
  .album {
    display: flex;
    align-items: center;
    gap: var(--wa-space-m);
    max-width: 28rem;
    padding: var(--wa-space-m);
    border-radius: var(--wa-border-radius-l);
    background: var(--ambiance-darkest);
    color: var(--ambiance-on-darkest);
    transition: background 0.4s;
  }
  .album strong {
    color: var(--ambiance-lightest);
  }
`;

/**
 * Styled with nothing but CSS: `--ambiance-1` to `--ambiance-5` are the most
 * common colors, next to `--ambiance-accent`, `--ambiance-lightest` and
 * `--ambiance-darkest`. Each has a readable partner for text, such as
 * `--ambiance-on-darkest`.
 */
export const Default: Story = {
  render: (args) => (
    <Ambiance {...args}>
      <style>{ALBUM_CSS}</style>
      <div className="album">
        {cover}
        <div>
          <strong>River Songs</strong>
          <div>The Valleys</div>
        </div>
      </div>
    </Ambiance>
  ),
};

/** `recolor="brand"` gives brand buttons, links and focus rings inside the accent color. */
export const Recolor: Story = {
  args: { recolor: 'brand' },
  render: (args) => (
    <Ambiance {...args}>
      <div className="wa-cluster">
        {cover}
        <Button variant="brand">Play</Button>
        <a href="#album">About the album</a>
      </div>
    </Ambiance>
  ),
};

/**
 * With several images inside, `data-ambiance-source` marks the one to read.
 * Without it, the first image counts.
 */
export const ChooseTheImage: Story = {
  tags: ['interaction'],
  render: (args) => (
    <Ambiance {...args}>
      <div
        className="wa-cluster"
        style={{
          padding: 'var(--wa-space-m)',
          background: 'var(--ambiance-1)',
        }}
      >
        <img src="/fixtures/slide-1.svg" alt="Green slide" width={150} />
        <img
          src="/fixtures/slide-2.svg"
          alt="The slide the background follows"
          width={150}
          data-ambiance-source
        />
      </div>
    </Ambiance>
  ),
  // The images are local, so this needs no network.
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('wa-ambiance');
    if (!host) throw new Error('wa-ambiance not found');
    await waitFor(() => expect(host.matches(':state(loaded)')).toBe(true));
    // Sand from the second slide, not green from the first.
    const [red, green] = (host.palette[0]?.color ?? '')
      .match(/[0-9a-f]{2}/gi)!
      .map((hex) => parseInt(hex, 16));
    await expect(red).toBeGreaterThan(green);
  },
};

/**
 * The colors in JavaScript. `palette`, `accent`, `lightest` and `darkest` are
 * on the element itself and stay empty until `onLoad`, so read them there.
 */
export const ReadColors: Story = {
  render: function Render({ onLoad, ...args }) {
    const [colors, setColors] = useState<{ name: string; color?: string }[]>(
      []
    );
    return (
      <Ambiance
        {...args}
        onLoad={(event) => {
          onLoad?.(event);
          const element = event.target as WaAmbiance;
          setColors([
            ...element.palette.map(({ color }, i) => ({
              name: `palette ${i + 1}`,
              color,
            })),
            { name: 'accent', color: element.accent?.color },
            { name: 'lightest', color: element.lightest?.color },
            { name: 'darkest', color: element.darkest?.color },
          ]);
        }}
      >
        <div className="wa-cluster wa-align-items-start">
          {cover}
          <ul style={{ margin: 0, listStyle: 'none' }}>
            {colors.map(({ name, color }) => (
              <li key={name} className="wa-cluster wa-gap-xs">
                <span
                  style={{ width: '1em', height: '1em', background: color }}
                />
                {name}: {color}
              </li>
            ))}
          </ul>
        </div>
      </Ambiance>
    );
  },
};

const SWATCHES = ['1', '2', '3', 'accent', 'lightest', 'darkest'];

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div className="wa-stack" style={{ padding: '1.5rem' }}>
      {[1, 2].map((n) => (
        <Ambiance key={n} recolor="brand">
          <div className="wa-cluster">
            <img
              src={`/fixtures/slide-${n}.svg`}
              alt={`Slide ${n}`}
              width={160}
            />
            {SWATCHES.map((name) => (
              <span
                key={name}
                style={{
                  padding: 'var(--wa-space-s)',
                  background: `var(--ambiance-${name})`,
                  color: `var(--ambiance-on-${name})`,
                }}
              >
                {name}
              </span>
            ))}
            <Button variant="brand">Brand</Button>
          </div>
        </Ambiance>
      ))}
    </div>
  ),
};
