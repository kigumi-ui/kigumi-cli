---
'kigumi': minor
---

### Added

- **Rich Text Editor (Pro)**: A form field with formatting, links, images, tables, embeds and mentions, as HTML or Markdown. It binds with `v-model`, `ngModel`, reactive forms or a controlled `value`, and `required` works as in other fields. `imageProvider` sends images to your server, `embedProvider` decides what may be embedded, and `suggestions` adds mentions. Run `kigumi add rich-text-editor`. Experimental in Web Awesome: a minor release may still change it.

### Fixed

- **React, Angular**: Methods give back what the element returns, for example the new item from Toast's `create()` or the state from Video's `getState()`. Before, the result was lost. Run `kigumi update` to get it for Random Content, Textarea, Toast, Tree Item and Video.
