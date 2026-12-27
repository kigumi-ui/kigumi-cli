# Form Component Cheatsheet

Quick reference: which Kigumi component for which input type.

## Selection Guide

| Input Need                 | Component                                 | Tier    | Install                                  |
| -------------------------- | ----------------------------------------- | ------- | ---------------------------------------- |
| Short text                 | `<Input>`                                 | free    | `npx kigumi add input`                   |
| Email                      | `<Input type="email">`                    | free    | `npx kigumi add input`                   |
| Password                   | `<Input type="password" password-toggle>` | free    | `npx kigumi add input`                   |
| URL                        | `<Input type="url">`                      | free    | `npx kigumi add input`                   |
| Phone                      | `<Input type="tel">`                      | free    | `npx kigumi add input`                   |
| Search                     | `<Input type="search" with-clear>`        | free    | `npx kigumi add input`                   |
| Date                       | `<Input type="date">`                     | free    | `npx kigumi add input`                   |
| Date (blocked days)        | `<DateInput>`, inline `<DatePicker>`      | **pro** | `npx kigumi add date-input date-picker`  |
| Number (basic)             | `<Input type="number">`                   | free    | `npx kigumi add input`                   |
| Number (steppers)          | `<NumberInput>`                           | free    | `npx kigumi add number-input`            |
| Multi-line text            | `<Textarea resize="auto">`                | free    | `npx kigumi add textarea`                |
| Formatted text             | `<RichTextEditor>`                        | **pro** | `npx kigumi add rich-text-editor`        |
| Single select              | `<Select>` + `<Option>`                   | free    | `npx kigumi add select option`           |
| Multi select               | `<Select multiple>` + `<Option>`          | free    | `npx kigumi add select option`           |
| Searchable select          | `<Combobox>` + `<Option>`                 | **pro** | `npx kigumi add combobox option`         |
| Server-side search         | `<Combobox dataSource={fn}>`              | **pro** | `npx kigumi add combobox option`         |
| Yes/No toggle              | `<Switch>`                                | free    | `npx kigumi add switch`                  |
| Checkbox                   | `<Checkbox>`                              | free    | `npx kigumi add checkbox`                |
| Checkbox set               | `<CheckboxGroup>` + `<Checkbox>`          | free    | `npx kigumi add checkbox-group checkbox` |
| Exclusive choice           | `<RadioGroup>` + `<Radio>`                | free    | `npx kigumi add radio-group radio`       |
| File upload                | `<FileInput>`                             | **pro** | `npx kigumi add file-input`              |
| Color                      | `<ColorPicker>`                           | free    | `npx kigumi add color-picker`            |
| Range/slider               | `<Slider>`                                | free    | `npx kigumi add slider`                  |
| Star rating                | `<Rating>`                                | free    | `npx kigumi add rating`                  |
| Time of day                | `<TimeInput>`                             | free    | `npx kigumi add time-input`              |
| Known date (e.g. birthday) | `<KnownDate>`                             | free    | `npx kigumi add known-date`              |
| One-time code / PIN        | `<OtpInput>`                              | free    | `npx kigumi add otp-input`               |
| Keywords / labels          | `<TagInput>`                              | free    | `npx kigumi add tag-input`               |

## Key Props Per Component

### Input

`label` `hint` `type` `placeholder` `value` `required` `disabled` `readonly` `minlength` `maxlength` `pattern` `min` `max` `step` `size` (xs|s|m|l|xl) `appearance` (filled|outlined|filled-outlined) `pill` `with-clear` `password-toggle` `name`

### Textarea

`label` `hint` `rows` `resize` (none|vertical|horizontal|both|auto) `placeholder` `value` `required` `disabled` `readonly` `minlength` `maxlength` `name` `size` `appearance`

### RichTextEditor (Pro)

`label` `hint` `placeholder` `value` `format` (html|markdown) `required` `disabled` `readonly` `minlength` `maxlength` `with-count` `name` `size` `appearance` `toolbar` `toolbar-placement` (top|bottom) `disabled-features` `heading-levels` `text-colors` `highlight-colors` `link-target`

Experimental: Web Awesome may still change it in a minor release. It adds about 180 kB gzip on top of a Button and loads only where it renders, so use `Textarea` for plain text. In a Free project `kigumi add` refuses it.

- **Value:** React `value` with `onInput={(e) => setText((e.target as HTMLElement & { value: string }).value)}`, Vue `v-model="text"`, Angular `[(ngModel)]` or `[formControl]`. HTML, or Markdown with `format="markdown"`.
- **Safety:** the value is HTML your users wrote. Sanitize it on the server before you show it to anyone else.
- **Toolbar:** names separated by spaces, `|` for a divider, such as `toolbar="bold italic | link | lists"`. `toolbar=""` removes it. Your own `<Button slot="actions">` joins it.
- **Colors:** `text-colors="#0053c0; #a62424"`, or a list with names for screen readers: `[{ color: '#0053c0', label: 'Ocean' }]` (Vue `:text-colors`, Angular `[textColors]`).

These three have no attribute, so bind them from code (Vue `:image-provider`, Angular `[imageProvider]`):

- `imageProvider`: `(file?) => Promise<string | { src, alt } | null>`. Your upload: store the picture and resolve to its address. The image button runs it without a file, so you can open a media library; `null` adds nothing. Unless you set it, pictures are stored in the value itself.
- `embedProvider`: `(input) => Promise<string | { src, title, width, height } | null | undefined>`. `null` turns the embed down, `undefined` applies the built-in rules.
- `suggestions`: mentions, one entry per trigger character:

```tsx
const mentions = [
  {
    trigger: '@',
    dataSource: async ({ query, signal }) => {
      const people = await searchPeople(query, signal);
      return people.map((p) => ({ label: p.name, value: p.id }));
    },
  },
];

<RichTextEditor
  label="Comment"
  suggestions={mentions}
  onSuggestionsError={(e) => report(e.detail.error)}
/>;
```

With a `value`, the choice is saved as `<span data-mention="ID">Name</span>`. With a `formatter` you draw a row yourself as HTML; never put text from users into it unescaped.

**From code:** `runCommand('bold')`, `runCommand('heading', { level: 2 })`, `isActive('bold')`, `insertText()`, `insertHtml()`, `undo()`, `redo()`, `getSelection()`. The selected text is `selectedText` on the element: React `ref.current?.element?.selectedText`, Vue `editor.value?.element?.selectedText`, Angular `editor.elementRef.nativeElement.selectedText`. Keep your own buttons in step in `onSelectionchange` (Vue `@selectionchange`, Angular `(selectionchange)`).

### Select

`label` `hint` `placeholder` `value` `multiple` `max-options-visible` `with-clear` `required` `disabled` `open` `size` `appearance` `name`

### Checkbox

`checked` `indeterminate` `disabled` `required` `name` `value` `size` `hint`

### CheckboxGroup

`label` `hint` `orientation` (horizontal|vertical) `required` `size`

### Switch

`checked` `disabled` `required` `name` `value` `size` `hint`

### RadioGroup

`label` `hint` `name` `value` `required` `disabled` `orientation` (horizontal|vertical) `size`

### Slider

`label` `hint` `min` `max` `step` `value` `name` `disabled` `range` `min-value` `max-value` (the two thumbs, with `range`) `indicator-offset` `orientation` `with-markers` `with-tooltip` `tooltip-placement` (top|right|bottom|left) `tooltip-distance` `size` `valueFormatter` (a function from value to the text the tooltip shows and screen readers announce; bind it from code, it has no attribute)

### ColorPicker

`value` `format` (hex|rgb|hsl|hsv) `opacity` `label` `hint` `name` `required` `disabled` `swatches` `size`

### Rating

`label` `value` `default-value` (restored on form reset) `max` `precision` `readonly` `disabled` `size`

### TimeInput

`label` `hint` `value` `min` `max` `step` `hour-format` (auto|12|24) `with-clear` `with-now` `required` `disabled` `readonly` `name` `size` `appearance` `distance`

### KnownDate

`label` `hint` `value` `min` `max` `locale` `required` `disabled` `readonly` `name` `size` `appearance`

### NumberInput

`label` `hint` `value` `min` `max` `step` `placeholder` `required` `disabled` `without-steppers` `size` `appearance` `pill`

### FileInput (Pro)

`label` `hint` `accept` `capture` (user|environment) `multiple` `required` `disabled` `size`

### Combobox (Pro)

`label` `hint` `placeholder` `value` `multiple` `allow-custom-value` `required` `disabled` `size` `appearance` `server` `loading` `filter-debounce` `filter` `dataSource`

Server mode (`server`): the combobox stops filtering and fires `onOptionsRequest` (Vue `@wa-options-request`, Angular `(optionsRequest)`) with `event.detail.query` and an `AbortSignal`. Replace the `<Option>` children with the results, then set `loading` back to `false`. The `loading`, `no-results`, `empty` and `error` slots cover the in-between states.

`filter` and `dataSource` are functions, so bind them from code; they have no attribute:

- `filter`: `(option, query) => boolean`, which options stay while the user types.
- `dataSource`: `({ query, signal }) => options`, or a promise of them, as `{ value, label }` objects. The shorter way to load from a server: no `server`, no `loading`, no `<Option>` children. It turns `filter` off. Declare it outside the component or memoize it; a new function on each render loads again while the list is open. A string result is inserted as HTML, so never build one from user input.

### DatePicker and DateInput (Pro)

`value` `mode` (single|range) `min` `max` `disabled-dates` `disabled-days-of-week` `disable-past` `disable-future` `min-range` `max-range` `months` `first-day-of-week` `size` `isDateDisabled` `dayContent`; DateInput also `label` `hint` `name` `required` `with-clear` `appearance`

`isDateDisabled` and `dayContent` are functions, so bind them from code; they have no attribute:

- `isDateDisabled`: `(date) => boolean`, blocks a day no other prop can describe, such as a public holiday. In DateInput it blocks the popup calendar only: check a typed date yourself.
- `dayContent`: `(date) => string | TemplateResult | null`, replaces the day number, or keeps it for `null`. A string is inserted as HTML, so never build one from user input. Screen readers announce only the date, so say anything important elsewhere too.

### OtpInput

`label` `hint` `value` `length` `type` (numeric|alpha|alphanumeric) `format` `mask` `autosubmit` `required` `disabled` `readonly` `name` `size` `appearance`

### TagInput

`label` `hint` `value` `placeholder` `delimiter` `max-tags` `min-tags` `allow-duplicates` `with-clear` `required` `disabled` `readonly` `name` `size` `appearance` `pill`

## Key Slots

Slots let you place icons or custom content inside form controls. Use `slot="name"` on child elements.

| Component          | Slots                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------- |
| **Input**          | `start`, `end`, `label`, `hint`, `clear-icon`, `show-password-icon`, `hide-password-icon` |
| **Select**         | `start`, `end`, `label`, `hint`, `clear-icon`, `expand-icon`                              |
| **Textarea**       | `label`, `hint`                                                                           |
| **TimeInput**      | `start`, `end`, `label`, `hint`, `clear-icon`, `expand-icon`, `footer`                    |
| **KnownDate**      | `label`, `hint`                                                                           |
| **OtpInput**       | `label`, `hint`                                                                           |
| **TagInput**       | `start`, `end`, `label`, `hint`, `clear-icon`                                             |
| **Combobox** (pro) | `start`, `end`, `label`, `hint`, `clear-icon`, `expand-icon`                              |

Most-used pattern -- prefix/suffix icons in Input:

```tsx
<Input label="Search" type="search">
  <Icon slot="start" name="search" />
  <Icon slot="end" name="x-circle" />
</Input>
```

See [form-patterns.md](form-patterns.md#form-control-slots) for more slot examples.

## Event Patterns

All form controls use **native DOM events**:

```tsx
// React
<Input onInput={(e) => setValue((e.target as HTMLInputElement).value)} />
<Checkbox onChange={(e) => setChecked((e.target as HTMLInputElement).checked)} />
<Select onInput={(e) => setRole((e.target as HTMLSelectElement).value)} />
<Switch onChange={(e) => setEnabled((e.target as HTMLInputElement).checked)} />
<Slider onInput={(e) => setVolume(Number((e.target as HTMLInputElement).value))} />
```

```vue
<!-- Vue -->
<Input @input="(e: Event) => value = (e.target as HTMLInputElement).value" />
<Checkbox
  @change="(e: Event) => checked = (e.target as HTMLInputElement).checked"
/>
<Select @input="(e: Event) => role = (e.target as HTMLSelectElement).value" />
```
