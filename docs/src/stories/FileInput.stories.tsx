import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FileInput } from '@/components/ui';

/** File inputs allow users to select and upload files from their device */
const meta = {
  title: 'Components/File Input',
  component: FileInput,
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text', description: 'Accessible label for the input' },
    hint: { control: 'text', description: 'Descriptive hint text' },
    accept: {
      control: 'text',
      description: 'Accepted file types (MIME types or extensions)',
    },
    capture: {
      control: 'select',
      options: ['user', 'environment'],
      description:
        'Camera or mic to open directly on phones and tablets: user (front) or environment (rear)',
    },
    multiple: {
      control: 'boolean',
      description: 'Allow multiple file selection',
      table: { defaultValue: { summary: 'false' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables the input',
      table: { defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'Makes field mandatory',
      table: { defaultValue: { summary: 'false' } },
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'Input size',
      table: { defaultValue: { summary: 'm' } },
    },
    name: {
      control: 'text',
      description: 'The name of the control, submitted with form data',
    },
    'custom-error': {
      control: 'text',
      description:
        'Custom validation message; the control is invalid while it is set',
    },
    onInput: {
      action: 'input',
      description: 'Fires when the user picks, drops or removes a file.',
      table: { category: 'Events' },
    },
    onChange: {
      action: 'change',
      description: 'Fires when the list of files is different.',
      table: { category: 'Events' },
    },
    onFocus: {
      action: 'focus',
      description: 'Fires when the drop area gets focus.',
      table: { category: 'Events' },
    },
    onBlur: {
      action: 'blur',
      description: 'Fires when focus leaves the drop area.',
      table: { category: 'Events' },
    },
    onInvalid: {
      action: 'invalid',
      description:
        "Emitted when the form control has been checked for validity and its constraints aren't satisfied.",
      table: { category: 'Events' },
    },
  },
  args: {
    onInput: fn(),
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
    onInvalid: fn(),
  },
} satisfies Meta<typeof FileInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A basic file input with a label and hint. */
export const Default: Story = {
  args: {
    label: 'Upload a file',
    hint: 'Drag and drop a file here or click to browse.',
  },
};

/** Allows selecting more than one file at a time. */
export const MultipleFiles: Story = {
  args: {
    label: 'Upload images',
    multiple: true,
    hint: 'You can select multiple files.',
  },
};

/** Restricts selection to image files only. */
export const AcceptImages: Story = {
  args: {
    label: 'Upload an image',
    accept: 'image/*',
    hint: 'Only image files are accepted (JPG, PNG, GIF, WebP, etc.).',
  },
};

/**
 * A photo field that skips the gallery on phones and tablets and goes
 * straight to the rear camera. Pair `capture` with an image, video or audio
 * `accept`; on a desktop the usual file picker opens either way.
 */
export const CaptureFromCamera: Story = {
  args: {
    label: 'Take a photo',
    accept: 'image/*',
    capture: 'environment',
    hint: 'On a phone, this opens the rear camera.',
  },
};

/** The input is non-interactive when disabled. */
export const Disabled: Story = {
  args: {
    label: 'Upload a file',
    disabled: true,
  },
};

/** Shows all three available sizes. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {(['s', 'm', 'l'] as const).map((size) => (
        <FileInput
          key={size}
          label={`${size.charAt(0).toUpperCase() + size.slice(1)} size`}
          size={size}
        />
      ))}
    </div>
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
      <FileInput
        label="Default"
        hint="Drag and drop a file here or click to browse."
      />
      <FileInput
        label="Multiple files"
        multiple
        hint="Select multiple files."
      />
      <FileInput label="Images only" accept="image/*" />
      <FileInput label="Disabled" disabled />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <FileInput label="Small" size="s" />
        <FileInput label="Large" size="l" />
      </div>
    </div>
  ),
};
