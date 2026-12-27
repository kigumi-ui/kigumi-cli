import type { Meta, StoryObj } from '@storybook/react-vite';
import { registerCodeGrammar } from '@awesome.me/webawesome-pro/dist/components/code-highlighter/grammars.js';
import { expect, fn, waitFor } from 'storybook/test';
import { CodeHighlighter } from '@/components/ui';

/**
 * Shows a piece of code in color, with a button that copies it. Pass the code in
 * `code`: it needs no escaping there and keeps its line breaks.
 *
 * **Experimental:** Web Awesome may still change this component in a minor
 * release.
 */
const meta = {
  title: 'Components/Code Highlighter',
  component: CodeHighlighter,
  tags: ['autodocs'],
  argTypes: {
    code: {
      control: 'text',
      description:
        'Code to show, exactly as given; wins over code written between the tags and needs no escaping',
    },
    language: {
      control: 'text',
      description:
        'Language to color the code in, such as html, css, js, ts or json; any other has to be registered first. Plain text when empty',
    },
    label: {
      control: 'text',
      description:
        'Accessible name of the code block; a translated word for code when left out',
    },
    'without-copy': {
      control: 'boolean',
      description: 'Leaves out the copy button',
      table: { defaultValue: { summary: 'false' } },
    },
    'without-dedent': {
      control: 'boolean',
      description:
        'Keeps the indentation of code written between the tags; code from the code prop is never changed',
      table: { defaultValue: { summary: 'false' } },
    },
    wrap: {
      control: 'boolean',
      description:
        'Breaks long lines rather than letting the block scroll sideways',
      table: { defaultValue: { summary: 'false' } },
    },
    onLoad: {
      action: 'load',
      description: 'Fires when the language is ready and the code is colored.',
      table: { category: 'Events' },
    },
    onError: {
      action: 'error',
      description:
        'Fires when the language is unknown; the code then shows as plain text.',
      table: { category: 'Events' },
    },
  },
  args: { onLoad: fn(), onError: fn() },
} satisfies Meta<typeof CodeHighlighter>;

export default meta;
type Story = StoryObj<typeof meta>;

const SCRIPT = `// Greets everyone on the list
const names = ['Ada', 'Grace'];

for (const name of names) {
  console.log(\`Hello, \${name}!\`);
}`;

const MARKUP = `<article class="card">
  <h2>Opening hours</h2>
  <p>Monday to Friday, 9 to 5</p>
</article>`;

const STYLES = `.card {
  padding: 1rem;
  border: 1px solid #ccc; /* a thin frame */
}`;

const SETTINGS = `{
  "name": "bakery",
  "open": true,
  "seats": 24
}`;

/** JavaScript with a copy button in the corner. */
export const Default: Story = {
  tags: ['interaction'],
  args: { code: SCRIPT, language: 'js' },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('wa-code-highlighter');
    if (!host) throw new Error('wa-code-highlighter not found');
    await waitFor(() => expect(host.matches(':state(highlighted)')).toBe(true));
    await expect(host.shadowRoot?.querySelector('code')?.textContent).toBe(
      SCRIPT
    );
  },
};

/**
 * These languages work without any setup: `html`, `css`, `js`, `ts` and
 * `json`.
 */
export const Languages: Story = {
  render: () => (
    <div className="wa-stack">
      <CodeHighlighter language="html" label="Markup" code={MARKUP} />
      <CodeHighlighter language="css" label="Styles" code={STYLES} />
      <CodeHighlighter language="json" label="Settings" code={SETTINGS} />
    </div>
  ),
};

// Runs once, in the module: every highlighter on the page then knows `env`.
registerCodeGrammar('env', {
  scopeName: 'source.env',
  patterns: [
    { match: '^#.*$', name: 'comment.line' },
    {
      match: '^([A-Z_]+)(=)(.*)$',
      captures: {
        1: { name: 'variable.other' },
        2: { name: 'keyword.operator' },
        3: { name: 'string.unquoted' },
      },
    },
  ],
});

/**
 * Any other language has to be registered first, with `registerCodeGrammar()`
 * from the Web Awesome package. It takes a name and a TextMate grammar, either
 * your own or a ready one from the `microlighter` package. In a Pro project the
 * import starts with `@awesome.me/webawesome-pro`.
 *
 * ```ts
 * import { registerCodeGrammar } from '@awesome.me/webawesome/dist/components/code-highlighter/grammars.js';
 *
 * registerCodeGrammar('env', {
 *   scopeName: 'source.env',
 *   patterns: [
 *     { match: '^#.*$', name: 'comment.line' },
 *     {
 *       match: '^([A-Z_]+)(=)(.*)$',
 *       captures: {
 *         1: { name: 'variable.other' },
 *         2: { name: 'keyword.operator' },
 *         3: { name: 'string.unquoted' },
 *       },
 *     },
 *   ],
 * });
 * ```
 */
export const RegisterLanguage: Story = {
  tags: ['interaction'],
  args: {
    language: 'env',
    code: '# Shown in the page header\nSHOP_NAME=Bakery\nOPENING_HOUR=9',
  },
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('wa-code-highlighter');
    if (!host) throw new Error('wa-code-highlighter not found');
    await waitFor(() => expect(host.matches(':state(highlighted)')).toBe(true));
  },
};

/** Long lines break instead of scrolling sideways. */
export const Wrap: Story = {
  args: {
    language: 'json',
    wrap: true,
    code: '{ "note": "This line is much longer than the block is wide, so it continues below instead of making you scroll to the right to read the end of it." }',
  },
  render: (args) => (
    <div style={{ maxWidth: '24rem' }}>
      <CodeHighlighter {...args} />
    </div>
  ),
};

/** A plain install command, without colors or a copy button. */
export const WithoutCopy: Story = {
  args: { code: 'npx kigumi add code-highlighter', 'without-copy': true },
};

/** Your own colors, through the CSS custom properties of the element. */
export const CustomColors: Story = {
  args: { code: SCRIPT, language: 'js' },
  render: (args) => (
    <>
      <style>{`
        .sepia {
          --keyword-color: light-dark(#8a3b12, #f0a878);
          --string-color: light-dark(#5b6b1f, #c3d07a);
          --comment-color: light-dark(#7a6a55, #b3a48e);
        }
      `}</style>
      <CodeHighlighter {...args} className="sepia" />
    </>
  ),
};

/** Static snapshot for visual regression testing. */
export const ChromaticOnly: Story = {
  tags: ['!dev', '!autodocs'],
  parameters: {
    chromatic: { disableSnapshot: false, pauseAnimationAtEnd: true },
  },
  render: () => (
    <div className="wa-stack" style={{ padding: '1.5rem', maxWidth: '32rem' }}>
      <CodeHighlighter language="js" code={SCRIPT} />
      <CodeHighlighter language="html" code={MARKUP} />
      <CodeHighlighter language="css" code={STYLES} without-copy />
      <CodeHighlighter language="env" code={'# Shop\nSHOP_NAME=Bakery'} />
      <CodeHighlighter code="Plain text, as no language is set" />
      <CodeHighlighter
        wrap
        code="A line that is longer than the block is wide continues on the next one instead of scrolling."
      />
    </div>
  ),
};
