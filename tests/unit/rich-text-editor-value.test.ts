/**
 * A new `value` from the parent reaches Rich Text Editor itself, not only its
 * `value` attribute (issue #323). The attribute is the editor's default: once
 * the user has typed, a changed default shows nothing, so `setText('')` after
 * sending a comment would leave the old text standing. React 18 always writes
 * the attribute. React 19 does too while the element has no `value` property
 * yet, as here, so without the wrapper's own write the property stays unset.
 */
// @vitest-environment jsdom

import React from 'react';
import { render } from '@testing-library/react';
import { expect, it } from 'vitest';

it.each([
  ['.tsx', '../../templates/react/RichTextEditor/RichTextEditor.tsx'],
  ['.jsx', '../../templates/react/RichTextEditor/RichTextEditor.jsx'],
  [
    'docs wrapper',
    '../../docs/src/components/ui/RichTextEditor/RichTextEditor.tsx',
  ],
])('React %s sets a changed value on the element', async (_label, path) => {
  const { RichTextEditor } = (await import(/* @vite-ignore */ path)) as {
    RichTextEditor: React.ComponentType<{ value?: string }>;
  };
  const editor = (value: string) =>
    React.createElement(RichTextEditor, { value });
  const view = render(editor('first'));
  const host = view.container.querySelector(
    'wa-rich-text-editor'
  ) as HTMLElement & { value?: string };
  expect(host.value).toBe('first');

  view.rerender(editor(''));
  expect(host.value).toBe('');
});
