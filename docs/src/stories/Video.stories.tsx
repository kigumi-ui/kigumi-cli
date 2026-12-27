import type { Meta, StoryObj } from '@storybook/react-vite';
import { Video } from '@/components/ui';
import { fn } from 'storybook/test';

/** Displays a video player with customizable controls, captions, and thumbnails */
const meta = {
  title: 'Components/Video',
  component: Video,
  tags: ['autodocs'],
  argTypes: {
    controls: {
      control: 'select',
      options: ['none', 'standard', 'full'],
      description: 'The set of controls to display',
      table: { defaultValue: { summary: 'standard' } },
    },
    src: { control: 'text', description: 'The video source URL' },
    poster: {
      control: 'text',
      description: 'Picture to show until the video starts',
    },
    title: { control: 'text', description: 'The video title' },
    thumbnails: {
      control: 'text',
      description: 'WebVTT file with the preview pictures for the timeline',
    },
    playing: {
      control: 'boolean',
      description:
        'True while the video plays; the element sets it, so use play() and pause()',
      table: { defaultValue: { summary: 'false' } },
    },
    muted: {
      control: 'boolean',
      description: 'Turns the sound off',
      table: { defaultValue: { summary: 'false' } },
    },
    volume: {
      control: 'number',
      description: 'Volume, from 0 (silent) to 1 (full)',
      table: { defaultValue: { summary: '1' } },
    },
    autoplay: {
      control: 'boolean',
      description: 'Starts the video as soon as it is on the page',
      table: { defaultValue: { summary: 'false' } },
    },
    loop: {
      control: 'boolean',
      description: 'Starts over at the end',
      table: { defaultValue: { summary: 'false' } },
    },
    'autoplay-muted': {
      control: 'boolean',
      description:
        'Mutes the video from the start, as browsers require for autoplay',
      table: { defaultValue: { summary: 'false' } },
    },
    'autoplay-on-visible': {
      control: 'boolean',
      description: 'Goes on playing when the user scrolls back to it',
      table: { defaultValue: { summary: 'false' } },
    },
    preload: {
      control: 'select',
      options: ['auto', 'metadata', 'none'],
      description: 'The browser preload strategy',
      table: { defaultValue: { summary: 'metadata' } },
    },
    'icon-library': {
      control: 'text',
      description: "Icon library for the player's buttons",
      table: { defaultValue: { summary: 'system' } },
    },
    onTimeupdate: {
      action: 'timeupdate',
      description: 'Fires as the playback position moves.',
      table: { category: 'Events' },
    },
    onPlay: {
      action: 'play',
      description: 'Fires when the video starts to play.',
      table: { category: 'Events' },
    },
    onPause: {
      action: 'pause',
      description: 'Fires when the video is paused.',
      table: { category: 'Events' },
    },
    onVolumechange: {
      action: 'volumechange',
      description: 'Fires on a new volume or mute state.',
      table: { category: 'Events' },
    },
    onError: {
      action: 'error',
      description: 'Fires when the video cannot be loaded or played.',
      table: { category: 'Events' },
    },
    onEnded: {
      action: 'ended',
      description: 'Fires when the video reaches its end.',
      table: { category: 'Events' },
    },
    onLoadedmetadata: {
      action: 'loadedmetadata',
      description: 'Fires when length and dimensions are known.',
      table: { category: 'Events' },
    },
  },
  args: {
    onTimeupdate: fn(),
    onPlay: fn(),
    onPause: fn(),
    onVolumechange: fn(),
    onError: fn(),
    onEnded: fn(),
    onLoadedmetadata: fn(),
  },
} satisfies Meta<typeof Video>;

export default meta;
type Story = StoryObj<typeof meta>;

const SAMPLE_SRC = 'https://videos.webawesome.com/video/sample.mp4';
const SAMPLE_POSTER = 'https://images.webawesome.com/video/poster.jpg';

/** A standard player with the default control set. */
export const Default: Story = {
  args: {
    src: SAMPLE_SRC,
    poster: SAMPLE_POSTER,
    title: 'Sample Video',
    controls: 'standard',
  },
};

/** `full` also has buttons for speed and picture-in-picture. */
export const FullControls: Story = {
  args: {
    src: SAMPLE_SRC,
    poster: SAMPLE_POSTER,
    title: 'Sample Video',
    controls: 'full',
  },
};

/** No chrome — useful for background or hero videos. */
export const NoControls: Story = {
  args: {
    src: SAMPLE_SRC,
    poster: SAMPLE_POSTER,
    controls: 'none',
    muted: true,
    loop: true,
  },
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
        width: '640px',
        padding: '1.5rem',
      }}
    >
      <Video
        poster="/fixtures/poster.svg"
        title="Standard controls"
        controls="standard"
      />
      <Video
        poster="/fixtures/poster.svg"
        title="Full controls"
        controls="full"
      />
      <Video
        poster="/fixtures/poster.svg"
        title="No controls"
        controls="none"
      />
    </div>
  ),
};
