import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon, Lightbox, LightboxItem } from '@/components/ui';

/**
 * One image or video of a Lightbox, wrapped around the thumbnail that opens it.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Lightbox Item',
  component: LightboxItem,
  tags: ['autodocs'],
  argTypes: {
    type: {
      control: 'select',
      options: ['image', 'video'],
      description:
        'Whether the item is a picture or a video; a video gets a play button on its thumbnail',
      table: { defaultValue: { summary: 'image' } },
    },
    src: {
      control: 'text',
      description:
        'Address of the full-size file; also where the thumbnail links to without JavaScript',
    },
    srcset: {
      control: 'text',
      description:
        'Full-size image in several resolutions, written like the srcset of an img',
    },
    sizes: {
      control: 'text',
      description:
        'Display width that goes with srcset; worked out from the viewport and the zoom when left out',
    },
    alt: {
      control: 'text',
      description:
        "Text alternative for the full-size media; falls back to the thumbnail's own alt",
    },
    caption: {
      control: 'text',
      description: 'Text shown with the item in the viewer',
    },
    thumbnail: {
      control: 'text',
      description:
        'Address of a small preview, for an item without an img inside',
    },
    width: {
      control: 'number',
      description:
        'Natural width of the full-size media in pixels; with height it reserves the space before loading',
    },
    height: {
      control: 'number',
      description: 'Natural height of the full-size media in pixels',
    },
  },
} satisfies Meta<typeof LightboxItem>;

export default meta;
type Story = StoryObj<typeof meta>;

const thumbnailStyle = {
  width: '15rem',
  borderRadius: 'var(--wa-border-radius-m)',
};

/** A thumbnail that opens its full-size image. */
export const Default: Story = {
  args: {
    src: 'https://picsum.photos/id/1015/1800/1200',
    caption: 'The valley',
  },
  render: (args) => (
    <Lightbox label="Valley" style={{ display: 'inline-block' }}>
      <LightboxItem {...args}>
        <img
          src="https://picsum.photos/id/1015/300/200"
          alt="A river winding through a valley"
          style={thumbnailStyle}
        />
      </LightboxItem>
    </Lightbox>
  ),
};

/** Another icon on the play button of a video. */
export const PlayIcon: Story = {
  args: {
    type: 'video',
    src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  },
  render: (args) => (
    <Lightbox label="Film" style={{ display: 'inline-block' }}>
      <LightboxItem {...args}>
        <img
          src="https://picsum.photos/id/152/300/200"
          alt="Play the film"
          style={thumbnailStyle}
        />
        <Icon slot="play-icon" name="film" />
      </LightboxItem>
    </Lightbox>
  ),
};

/**
 * Any markup in place of an image, written in a `<template>`. React puts a
 * template's children where the browser does not look for them, so the markup
 * goes in as HTML: never build it from user input.
 */
export const CustomContent: Story = {
  render: (args) => (
    <Lightbox label="Quotes" style={{ display: 'inline-block' }}>
      <LightboxItem {...args}>
        <span>Read the quote</span>
        <template
          dangerouslySetInnerHTML={{
            __html:
              '<p style="display: grid; place-content: center; height: 100%; margin: 0; color: white; font-size: 2rem">Less, but better.</p>',
          }}
        />
      </LightboxItem>
    </Lightbox>
  ),
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <Lightbox label="Items">
      <div style={{ display: 'flex', gap: '1rem', padding: '1.5rem' }}>
        <LightboxItem src="/fixtures/slide-1.svg">
          <img src="/fixtures/slide-1.svg" alt="Image" style={thumbnailStyle} />
        </LightboxItem>
        <LightboxItem type="video" src="/fixtures/slide-2.svg">
          <img src="/fixtures/slide-2.svg" alt="Video" style={thumbnailStyle} />
        </LightboxItem>
        <LightboxItem type="video" src="/fixtures/slide-3.svg">
          <img
            src="/fixtures/slide-3.svg"
            alt="Video with its own icon"
            style={thumbnailStyle}
          />
          <Icon slot="play-icon" name="film" />
        </LightboxItem>
      </div>
    </Lightbox>
  ),
};
