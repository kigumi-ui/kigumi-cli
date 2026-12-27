import type { Meta, StoryObj } from '@storybook/react-vite';
import { useRef, useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import {
  Button,
  Icon,
  Lightbox,
  LightboxItem,
  type LightboxRef,
} from '@/components/ui';
import {
  clickTrigger,
  installEventProbe,
  waitForCalled,
} from '@/test-utils/play-helpers';

/**
 * Shows the images and videos of a gallery one at a time, full screen, with
 * captions and zoom.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Lightbox',
  component: Lightbox,
  tags: ['autodocs'],
  argTypes: {
    open: {
      control: 'boolean',
      description: 'Whether the viewer is showing',
      table: { disable: true, defaultValue: { summary: 'false' } },
    },
    index: {
      control: 'number',
      description:
        'Position of the item to show, counted from 0; set it before opening to pick the first one',
      table: { defaultValue: { summary: '0' } },
    },
    label: {
      control: 'text',
      description: 'Accessible name of the viewer, such as the gallery name',
    },
    loop: {
      control: 'boolean',
      description:
        'Continues with the first item after the last one, and the other way round',
      table: { defaultValue: { summary: 'false' } },
    },
    'with-thumbnails': {
      control: 'boolean',
      description: 'Adds a row of thumbnails to jump to any item',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-navigation': {
      control: 'boolean',
      description:
        'Leaves out the previous and next buttons; swiping and arrow keys stay available',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-counter': {
      control: 'boolean',
      description: 'Leaves out the position display, such as 3 of 12',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-zoom': {
      control: 'boolean',
      description: 'Turns zooming off, including its button',
      table: { defaultValue: { summary: 'false' } },
    },
    onShow: {
      action: 'show',
      description: 'Fires before the viewer opens; cancelable.',
      table: { category: 'Events' },
    },
    onAfterShow: {
      action: 'after-show',
      description: 'Fires once the viewer is open and has stopped moving.',
      table: { category: 'Events' },
    },
    onHide: {
      action: 'hide',
      description:
        'Fires before the viewer closes; cancelable. `event.detail.source` is the element that asked for it.',
      table: { category: 'Events' },
    },
    onAfterHide: {
      action: 'after-hide',
      description: 'Fires once the viewer is gone.',
      table: { category: 'Events' },
    },
    onItemChange: {
      action: 'item-change',
      description:
        'Fires when another item is shown, with both items and their positions in `event.detail`.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Landscapes',
    onShow: fn(),
    onAfterShow: fn(),
    onHide: fn(),
    onAfterHide: fn(),
    onItemChange: fn(),
  },
} satisfies Meta<typeof Lightbox>;

export default meta;
type Story = StoryObj<typeof meta>;

const PHOTOS = [
  { id: 1015, alt: 'A river winding through a valley', caption: 'The valley' },
  { id: 1016, alt: 'A canyon of layered rock', caption: 'The canyon' },
  { id: 1018, alt: 'Mountains above a forest', caption: 'The mountains' },
];

const photo = (id: number, width: number, height: number) =>
  `https://picsum.photos/id/${id}/${width}/${height}`;

const galleryStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 'var(--wa-space-s)',
  maxWidth: '40rem',
};

const thumbnailStyle = {
  width: '100%',
  borderRadius: 'var(--wa-border-radius-m)',
};

const photoItems = PHOTOS.map(({ id, alt, caption }) => (
  <LightboxItem
    key={id}
    src={photo(id, 1800, 1200)}
    width={1800}
    height={1200}
    caption={caption}
  >
    <img src={photo(id, 300, 200)} alt={alt} style={thumbnailStyle} />
  </LightboxItem>
));

function lightboxIn(canvasElement: HTMLElement) {
  const host = canvasElement.querySelector('wa-lightbox');
  if (!host) throw new Error('wa-lightbox not found');
  return host as HTMLElement & { open: boolean; index: number };
}

/** A gallery with captions and a thumbnail strip. Click a photo to open it. */
export const Default: Story = {
  tags: ['interaction'],
  args: { 'with-thumbnails': true },
  render: (args) => (
    <Lightbox {...args}>
      <div style={galleryStyle}>{photoItems}</div>
    </Lightbox>
  ),
  play: async ({ args, canvasElement }) => {
    const host = lightboxIn(canvasElement);
    const cleanups = [
      installEventProbe(host, 'wa-after-show', args.onAfterShow),
      installEventProbe(host, 'wa-item-change', args.onItemChange),
      installEventProbe(host, 'wa-after-hide', args.onAfterHide),
    ];
    // The host opens on a click that bubbles up from one of its items.
    canvasElement.querySelectorAll('img')[1].click();
    await waitForCalled(args, 'onAfterShow');
    await expect(host.index).toBe(1);

    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(host.index).toBe(2));
    await waitForCalled(args, 'onItemChange');

    await userEvent.keyboard('{Escape}');
    await waitForCalled(args, 'onAfterHide');
    await expect(host.open).toBe(false);
    cleanups.forEach((cleanup) => cleanup());
  },
};

/**
 * Opened, stepped through and zoomed from code. `open` and `index` are state,
 * `onItemChange` keeps the position in step, and the ref has `next()`,
 * `previous()`, `zoomIn()` and `zoomOut()`.
 */
export const FromCode: Story = {
  tags: ['interaction'],
  args: { loop: true },
  render: function Render(args) {
    const lightbox = useRef<LightboxRef>(null);
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(0);
    return (
      <>
        <Button
          variant="brand"
          onClick={() => {
            setIndex(2);
            setOpen(true);
          }}
        >
          Open the last photo
        </Button>
        <p data-testid="lightbox-state">
          {open ? 'open' : 'closed'} at {PHOTOS[index].caption}
        </p>
        <Lightbox
          {...args}
          ref={lightbox}
          open={open}
          index={index}
          onShow={() => setOpen(true)}
          onHide={() => setOpen(false)}
          onItemChange={(e) => setIndex(e.detail.index)}
        >
          {PHOTOS.map(({ id, alt, caption }) => (
            <LightboxItem
              key={id}
              src={photo(id, 1800, 1200)}
              alt={alt}
              caption={caption}
            />
          ))}
          <Button slot="actions" onClick={() => lightbox.current?.next()}>
            Next photo
          </Button>
          <Button slot="actions" onClick={() => lightbox.current?.zoomIn()}>
            Zoom in
          </Button>
        </Lightbox>
      </>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const host = lightboxIn(canvasElement);
    const state = canvas.getByTestId('lightbox-state');
    await expect(state).toHaveTextContent('closed at The valley');

    await clickTrigger(canvas, 'Open the last photo');
    await waitFor(() => expect(host.open).toBe(true));
    await expect(state).toHaveTextContent('open at The mountains');

    // `loop` takes next() from the last photo to the first.
    canvas.getByText('Next photo').click();
    await waitFor(() => expect(state).toHaveTextContent('open at The valley'));

    await userEvent.keyboard('{Escape}');
    await waitFor(() =>
      expect(state).toHaveTextContent('closed at The valley')
    );
    await waitFor(() => expect(host.open).toBe(false));
  },
};

/** Images and videos in one gallery; a video has a play button on its thumbnail. */
export const WithVideo: Story = {
  render: (args) => (
    <Lightbox {...args} label="Trip">
      <div style={galleryStyle}>
        <LightboxItem
          type="video"
          src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
          caption="A flower in the wind"
        >
          <img
            src="https://picsum.photos/id/152/300/200"
            alt="Play the film of a flower"
            style={{
              ...thumbnailStyle,
              aspectRatio: '3 / 2',
              objectFit: 'cover',
            }}
          />
        </LightboxItem>
        {photoItems.slice(0, 2)}
      </div>
    </Lightbox>
  ),
};

/** Your own icons on the controls, and a download button beside them. */
export const IconsAndActions: Story = {
  render: function Render(args) {
    const lightbox = useRef<LightboxRef>(null);
    return (
      <Lightbox {...args} ref={lightbox}>
        <div style={galleryStyle}>{photoItems}</div>
        <Button
          slot="actions"
          onClick={() =>
            window.open(lightbox.current?.element?.currentItem?.src, '_blank')
          }
        >
          <Icon name="download" label="Open the original" />
        </Button>
        <Icon slot="previous-icon" name="arrow-left" />
        <Icon slot="next-icon" name="arrow-right" />
        <Icon slot="zoom-in-icon" name="plus" />
        <Icon slot="zoom-out-icon" name="minus" />
        <Icon slot="close-icon" name="circle-xmark" />
      </Lightbox>
    );
  },
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div style={{ minHeight: '600px' }}>
      <Lightbox open index={1} label="Slides" with-thumbnails>
        {[1, 2, 3].map((n) => (
          <LightboxItem
            key={n}
            src={`/fixtures/slide-${n}.svg`}
            thumbnail={`/fixtures/slide-${n}.svg`}
            alt={`Slide ${n}`}
            caption={`Slide ${n}`}
          />
        ))}
        <Button slot="actions">Share</Button>
      </Lightbox>
    </div>
  ),
};
