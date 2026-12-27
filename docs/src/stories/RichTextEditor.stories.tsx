import type { Meta, StoryObj } from '@storybook/react-vite';
import type WaRichTextEditor from '@awesome.me/webawesome-pro/dist/components/rich-text-editor/rich-text-editor.js';
import { useRef, useState } from 'react';
import { expect, fn, waitFor, within } from 'storybook/test';
import {
  Button,
  RichTextEditor,
  type RichTextEditorProps,
  type RichTextEditorRef,
} from '@/components/ui';
import { clickTrigger, installEventProbe } from '@/test-utils/play-helpers';

/**
 * A text field with formatting, links, images and tables, for use in forms.
 * Needs Web Awesome Pro.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Rich Text Editor',
  component: RichTextEditor,
  tags: ['autodocs'],
  argTypes: {
    name: {
      control: 'text',
      description: 'Name the content is submitted under in a form',
    },
    value: {
      control: 'text',
      description: 'Content, as HTML or as Markdown depending on format',
    },
    format: {
      control: 'select',
      options: ['html', 'markdown'],
      description: 'Language of the value, in and out',
      table: { defaultValue: { summary: 'html' } },
    },
    label: {
      control: 'text',
      description: 'Visible name of the field; use the label slot for markup',
    },
    hint: {
      control: 'text',
      description: 'Help text below the field; use the hint slot for markup',
    },
    placeholder: {
      control: 'text',
      description: 'Text shown while there is no content',
    },
    size: {
      control: 'select',
      options: ['xs', 's', 'm', 'l', 'xl'],
      description: 'Size of the control',
      table: { defaultValue: { summary: 'm' } },
    },
    appearance: {
      control: 'select',
      options: ['filled', 'outlined', 'filled-outlined'],
      description: 'Fill and border of the box',
      table: { defaultValue: { summary: 'outlined' } },
    },
    disabled: {
      control: 'boolean',
      description: 'Turns the editor off',
      table: { defaultValue: { summary: 'false' } },
    },
    readonly: {
      control: 'boolean',
      description: 'Shows the content but lets nobody change it',
      table: { defaultValue: { summary: 'false' } },
    },
    required: {
      control: 'boolean',
      description: 'The form cannot be submitted while the editor is empty',
      table: { defaultValue: { summary: 'false' } },
    },
    minlength: {
      control: 'number',
      description:
        'Shortest text that passes validation, in characters; formatting is not counted',
    },
    maxlength: {
      control: 'number',
      description:
        'Longest text that passes validation, in characters. A check, not a lock: longer text stays and is reported on submit',
    },
    'with-count': {
      control: 'boolean',
      description:
        'Adds a counter under the field, counting down once maxlength is set',
      table: { defaultValue: { summary: 'false' } },
    },
    toolbar: {
      control: 'text',
      description:
        'Buttons to show, such as "bold italic | link", in the order you name them. A | sets groups apart, and actions is the place for your own buttons. No toolbar with ""',
      table: {
        defaultValue: {
          summary:
            'block | bold italic format-menu | link image table | lists | undo redo',
        },
      },
    },
    'toolbar-placement': {
      control: 'select',
      options: ['top', 'bottom'],
      description: 'Edge the toolbar is on',
      table: { defaultValue: { summary: 'top' } },
    },
    'icon-library': {
      control: 'text',
      description: 'Icon library the buttons take their icons from',
      table: { defaultValue: { summary: 'system' } },
    },
    'disabled-features': {
      control: 'text',
      description:
        'What authors must not use, such as "image table": no button, no shortcut, and nothing of it left in saved or pasted content',
    },
    'heading-levels': {
      control: 'text',
      description:
        'Which of h1 to h6 authors can choose, such as "2 3"; none with ""',
      table: { defaultValue: { summary: '1 2 3' } },
    },
    'text-colors': {
      control: false,
      description:
        'Your own text colors instead of the built-in ones, such as "#0053c0; #a62424" or [{ color: "#0053c0", label: "Ocean" }]; none with ""',
      table: {
        type: {
          summary: 'string | (string | { color: string; label?: string })[]',
        },
      },
    },
    'highlight-colors': {
      control: false,
      description: 'Your own marker colors, written like text-colors',
      table: {
        type: {
          summary: 'string | (string | { color: string; label?: string })[]',
        },
      },
    },
    'link-target': {
      control: 'text',
      description: 'Where links made in the editor open, such as _blank',
    },
    'link-rel': {
      control: 'text',
      description: 'Value for rel on links made in the editor',
    },
    'without-smart-punctuation': {
      control: 'boolean',
      description:
        'Keeps straight quotes, three dots and double hyphens as typed',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-markdown-shortcuts': {
      control: 'boolean',
      description:
        'Stops typed Markdown, such as # and a space, from turning into formatting',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-autolink': {
      control: 'boolean',
      description: 'Leaves typed web addresses as plain text',
      table: { defaultValue: { summary: 'false' } },
    },
    autocapitalize: {
      control: 'select',
      options: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
      description: 'Capital letters the virtual keyboard adds on its own',
    },
    autocorrect: {
      control: 'boolean',
      description:
        'Turns the correction of typing errors by the browser on or off',
    },
    enterkeyhint: {
      control: 'select',
      options: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
      description: 'Label of the Enter key on a virtual keyboard',
    },
    spellcheck: {
      control: 'boolean',
      description: 'Turns spell checking on or off; on when unset',
    },
    inputmode: {
      control: 'select',
      options: [
        'none',
        'text',
        'decimal',
        'numeric',
        'tel',
        'search',
        'email',
        'url',
      ],
      description: 'Virtual keyboard to show',
    },
    'custom-error': {
      control: 'text',
      description:
        'Custom validation message; the control is invalid while it is set',
    },
    imageProvider: {
      control: false,
      description:
        'Your upload: it receives a picture the author added and resolves to its address, as text or { src, alt }. The image button runs it without a file, so you can open your media library; null adds nothing. Unless set, pictures are stored in the value itself',
      table: {
        type: {
          summary: '(file?: File) => Promise<string | { src, alt } | null>',
        },
      },
    },
    embedProvider: {
      control: false,
      description:
        'Your rules for embeds: it receives what the author typed and resolves to the address to show, as text or { src, title, width, height }. null turns the embed down, undefined applies the built-in rules',
      table: {
        type: {
          summary:
            '(input: string) => Promise<string | { src, title, width, height } | null | undefined>',
        },
      },
    },
    suggestions: {
      control: false,
      description:
        'Menus that open while typing, such as mentions: each has a trigger character, a dataSource that returns the matches, and optionally a formatter for a row',
      table: { type: { summary: '{ trigger, dataSource, formatter? }[]' } },
    },
    onInput: {
      action: 'input',
      description: 'Fires on every change of the content.',
      table: { category: 'Events' },
    },
    onChange: {
      action: 'change',
      description: 'Fires once the user is done with a change and moves on.',
      table: { category: 'Events' },
    },
    onFocus: {
      action: 'focus',
      description: 'Fires when the user enters the editor, toolbar included.',
      table: { category: 'Events' },
    },
    onBlur: {
      action: 'blur',
      description: 'Fires when the user leaves the editor, toolbar included.',
      table: { category: 'Events' },
    },
    onSelectionchange: {
      action: 'selectionchange',
      description:
        'Fires when the cursor, the selection or its formatting changes.',
      table: { category: 'Events' },
    },
    onInvalid: {
      action: 'invalid',
      description: 'Fires when a check finds the field invalid, as on submit.',
      table: { category: 'Events' },
    },
    onSelect: {
      action: 'select',
      description:
        'Fires when the user picks an entry of your own in the table menu, in `event.detail.item`.',
      table: { category: 'Events' },
    },
    onSuggestionsError: {
      action: 'suggestions-error',
      description:
        'Fires when loading suggestions fails, with `error` and `request` in `event.detail`.',
      table: { category: 'Events' },
    },
  },
  args: {
    label: 'Description',
    onInput: fn(),
    onChange: fn(),
    onFocus: fn(),
    onBlur: fn(),
    onSelectionchange: fn(),
    onInvalid: fn(),
    onSelect: fn(),
    onSuggestionsError: fn(),
  },
} satisfies Meta<typeof RichTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The editor loads its core after it registers; until then it has no `view`. */
async function readyEditor(canvasElement: HTMLElement) {
  const host = canvasElement.querySelector('wa-rich-text-editor');
  if (!host) throw new Error('wa-rich-text-editor not found');
  const editor = host as WaRichTextEditor;
  await waitFor(() => expect(editor.view).toBeDefined(), { timeout: 10_000 });
  return editor;
}

/**
 * Works like any other field: `value` goes in, `onInput` tells you what the
 * user wrote.
 *
 * **Load size:** about 180 kB gzip on top of a Button. The editor loads only
 * where you render it, so keep it off pages that do not need it.
 */
export const Default: Story = {
  tags: ['interaction'],
  render: function Render(args) {
    const [text, setText] = useState(
      '<p>Fresh bread, <strong>every morning</strong>.</p>'
    );
    return (
      <div className="wa-stack">
        <RichTextEditor
          {...args}
          value={text}
          onInput={(event) => {
            args.onInput?.(event);
            setText((event.target as WaRichTextEditor).value);
          }}
        />
        <code data-testid="value">{text}</code>
        <div>
          <Button onClick={() => setText('')}>Clear</Button>
        </div>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await readyEditor(canvasElement);
    const shown = canvas.getByTestId('value');

    editor.focus();
    editor.selectAll();
    editor.insertText('Closed today');
    await waitFor(() => expect(shown).toHaveTextContent('<p>Closed today</p>'));

    // The parent's value wins, also over what the user typed.
    await clickTrigger(canvas, 'Clear');
    await waitFor(() => expect(editor.textValue).toBe(''));
  },
};

/** With `format="markdown"` the value is Markdown, on the way in and out. */
export const Markdown: Story = {
  tags: ['interaction'],
  args: { format: 'markdown', value: '## Today\n\n- Rye bread\n- **Rolls**' },
  play: async ({ canvasElement }) => {
    const editor = await readyEditor(canvasElement);
    await expect(editor.textValue).toContain('Rye bread');
    editor.selectAll();
    editor.insertHtml('<p>Only <strong>rolls</strong></p>');
    await expect(editor.value.trim()).toBe('Only **rolls**');
  },
};

/** Stands in for your server: it would store the file and answer its address. */
const upload: NonNullable<RichTextEditorProps['imageProvider']> = async (
  file
) => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return { src: '/fixtures/slide-1.svg', alt: file?.name ?? 'Green hills' };
};

/**
 * `imageProvider` gets each file the user pastes or drops, sends it to your
 * server and answers with the address. The image button calls it without a
 * file, for your own media library. Without it, the whole file ends up in the
 * value.
 */
export const ImageUpload: Story = {
  tags: ['interaction'],
  args: { hint: 'Drop a picture here', imageProvider: upload },
  play: async ({ canvasElement }) => {
    const editor = await readyEditor(canvasElement);
    editor.focus();
    const clipboardData = new DataTransfer();
    clipboardData.items.add(
      new File(['x'], 'hills.png', { type: 'image/png' })
    );
    editor.view?.dom.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData,
        bubbles: true,
        cancelable: true,
      })
    );
    await waitFor(() =>
      expect(editor.value).toContain('src="/fixtures/slide-1.svg"')
    );
    await expect(editor.value).toContain('alt="hills.png"');
  },
};

const PEOPLE = [
  { label: 'Ada Lovelace', value: 'ada' },
  { label: 'Grace Hopper', value: 'grace' },
  { label: 'Katherine Johnson', value: 'katherine' },
];

const mentions: RichTextEditorProps['suggestions'] = [
  {
    trigger: '@',
    dataSource: ({ query }) =>
      PEOPLE.filter(({ label }) =>
        label.toLowerCase().includes(query.toLowerCase())
      ),
  },
  {
    trigger: '#',
    dataSource: () => Promise.reject(new Error('The server is down')),
  },
];

/**
 * Type `@` to name a person. `suggestions` holds one source per trigger
 * character, and its `dataSource` may ask your server. Type `#` to see one
 * that fails: `onSuggestionsError` tells your code.
 */
export const Mentions: Story = {
  tags: ['interaction'],
  args: { suggestions: mentions },
  render: function Render(args) {
    const [problem, setProblem] = useState('');
    return (
      <div className="wa-stack">
        <RichTextEditor
          {...args}
          onSuggestionsError={(event) => {
            args.onSuggestionsError?.(event);
            setProblem((event.detail.error as Error).message);
          }}
        />
        <p role="status">{problem}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const editor = await readyEditor(canvasElement);
    editor.focus();
    editor.insertText('@gra');
    await waitFor(() =>
      expect(
        editor.shadowRoot?.querySelector('[part~="suggestion-item"]')
          ?.textContent
      ).toContain('Grace Hopper')
    );
    editor.view?.dom.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })
    );
    await waitFor(() =>
      expect(editor.value).toContain(
        '<span data-mention="grace">Grace Hopper</span>'
      )
    );

    editor.insertText(' #x');
    await waitFor(() =>
      expect(within(canvasElement).getByRole('status')).toHaveTextContent(
        'The server is down'
      )
    );
  },
};

/**
 * Your own controls. The ref has `runCommand()`, `isActive()`,
 * `insertText()`, `insertHtml()`, `undo()`, `redo()` and
 * `getSelection()`; the selected text is on `element`.
 */
export const FromCode: Story = {
  tags: ['interaction'],
  args: { toolbar: '', value: '<p>Bread and rolls</p>' },
  render: function Render(args) {
    const editor = useRef<RichTextEditorRef>(null);
    const [bold, setBold] = useState(false);
    const [selected, setSelected] = useState('');
    return (
      <div className="wa-stack">
        <div className="wa-cluster">
          <Button
            appearance={bold ? 'accent' : 'outlined'}
            onClick={() => editor.current?.runCommand('bold')}
          >
            Bold
          </Button>
          <Button onClick={() => editor.current?.insertText('Cake')}>
            Insert cake
          </Button>
          <Button onClick={() => editor.current?.undo()}>Undo</Button>
        </div>
        <RichTextEditor
          {...args}
          ref={editor}
          onSelectionchange={() => {
            setBold(editor.current?.isActive('bold') ?? false);
            setSelected(editor.current?.element?.selectedText ?? '');
          }}
        />
        <p data-testid="selected">Selected: {selected || 'nothing'}</p>
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await readyEditor(canvasElement);
    editor.focus();
    editor.selectAll();
    await waitFor(() =>
      expect(canvas.getByTestId('selected')).toHaveTextContent(
        'Bread and rolls'
      )
    );
    await expect(editor.getSelection().empty).toBe(false);

    await clickTrigger(canvas, 'Bold');
    await waitFor(() =>
      expect(editor.value).toBe('<p><strong>Bread and rolls</strong></p>')
    );
    await expect(editor.isActive('bold')).toBe(true);

    await clickTrigger(canvas, 'Undo');
    await waitFor(() => expect(editor.value).toBe('<p>Bread and rolls</p>'));
  },
};

/** An empty `required` editor blocks the form, as any other field does. */
export const Validation: Story = {
  tags: ['interaction'],
  args: { name: 'description', required: true },
  render: function Render(args) {
    const [sent, setSent] = useState('nothing yet');
    return (
      <form
        className="wa-stack"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          setSent(String(data.get('description')));
        }}
      >
        <RichTextEditor {...args} />
        <div>
          <Button type="submit">Send</Button>
        </div>
        <p data-testid="sent">Sent: {sent}</p>
      </form>
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const editor = await readyEditor(canvasElement);
    const cleanup = installEventProbe(editor, 'wa-invalid', args.onInvalid);
    // What a click on the button does; a simulated one stops at its host.
    const submit = () => editor.closest('form')?.requestSubmit();

    submit();
    await waitFor(() => expect(args.onInvalid).toHaveBeenCalled());
    await expect(canvas.getByTestId('sent')).toHaveTextContent('nothing yet');

    editor.insertText('Rye');
    // The element checks itself again once it has updated.
    await editor.updateComplete;
    submit();
    await waitFor(() =>
      expect(canvas.getByTestId('sent')).toHaveTextContent('<p>Rye</p>')
    );
    cleanup();
  },
};

/**
 * Only the colors of your brand. A list gives each color a name for screen
 * readers; text such as `"#0053c0; #a62424"` works too.
 */
export const BrandColors: Story = {
  tags: ['interaction'],
  args: {
    toolbar: 'bold italic | color',
    'text-colors': [
      { color: '#0053c0', label: 'Ocean' },
      { color: '#a62424', label: 'Brick' },
    ],
    'highlight-colors': '#fff3b0; #d5f5e3',
  },
  play: async ({ canvasElement }) => {
    const editor = await readyEditor(canvasElement);
    await waitFor(() => {
      const names = [
        ...(editor.shadowRoot?.querySelectorAll('.swatch') ?? []),
      ].map((swatch) => swatch.getAttribute('aria-label'));
      expect(names).toEqual(
        expect.arrayContaining(['Ocean', 'Brick', '#fff3b0', '#d5f5e3'])
      );
    });
  },
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div className="wa-stack wa-gap-xl" style={{ padding: '1.5rem' }}>
      <RichTextEditor
        label="Everything"
        hint="With a hint and a count"
        with-count
        toolbar="block | bold italic format-menu | color | link image table | lists | undo redo"
        value='<h2>Our bread</h2><p>Baked <strong>every</strong> <em>morning</em>, see <a href="#menu">the menu</a>.</p><ul><li>Rye</li><li>Rolls</li></ul><blockquote><p>The best in town</p></blockquote>'
      />
      <RichTextEditor label="Empty" placeholder="Write something" required />
      <RichTextEditor
        label="Toolbar below"
        toolbar="bold italic"
        toolbar-placement="bottom"
        appearance="filled"
        size="s"
      />
      <RichTextEditor label="Disabled" disabled value="<p>Locked</p>" />
      <RichTextEditor label="No toolbar" toolbar="" value="<p>Plain</p>" />
    </div>
  ),
};
