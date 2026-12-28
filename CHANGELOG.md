# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.5.4] - 2026-12-28

### Fixed

- **Select and Combobox**: Opening the list and choosing an option no longer reports focus and blur, so a check on blur waits until the user has left the field. Select now also reports blur when the user leaves while its list is open. Focus can then sit on an option, so read the control from `event.currentTarget` in a blur handler, not from `event.target`. Run `kigumi update` to get it for components you already have.

## [1.5.3] - 2026-12-28

### Fixed

- **Focus and blur**: Color Picker reports blur when the user leaves its hex field, and Slider, in React also Rich Text Editor, reports focus and blur once instead of twice. In Angular, Color Picker and Radio Group now count as touched when the user leaves them. The handlers receive the browser's `focusin` and `focusout` events (except on `<wa-dropdown-item>` in Angular), so code that reads `event.type`, or a test that dispatches `blur` on the element, has to use those names. Run `kigumi update` to get it for components you already have.

## [1.5.2] - 2026-12-27

### Fixed

- **React without TypeScript**: Event handlers that were never called now are: `onInvalid` on Button, File Input, Input, Number Input and Rating, `onClear` on Input and `onBeforeinput` on Number Input. On React 18, `onChange` on Checkbox, Color Picker and Comparison too. On React 19, those three now pass `onChange` the browser's own event, as the other components do, so read `event` instead of `event.nativeEvent`. Run `kigumi update` to get it for components you already have.

## [1.5.1] - 2026-12-27

### Fixed

- **React 18**: `disabled={false}`, `checked={false}` and other on/off props set to `false` now mean off. Before, `<Button disabled={isSaving}>` stayed disabled after saving, and `<Checkbox checked={false}>` started checked. Run `kigumi update` to get it for components you already have. React 19 was not affected.
- **React 18**: Form fields follow a new `value` or `checked` after the user has changed them, so `setText('')` empties a Textarea again. This applies to Checkbox, Color Picker, Date Input, Input, Known Date, Number Input, OTP Input, Radio Group, Slider, Switch, Tag Input, Textarea and Time Input. Run `kigumi update` to get it for components you already have.

## [1.5.0] - 2026-12-27

### Added

- **Angular**: Tabs, Accordion, Carousel, Stepper, Breadcrumb, Dropdown, Toast, nested Tree Items and Video Playlist now recognise their children. Write the child with its Web Awesome tag, for example `<wa-tab panel="a">` inside `<k-tab-group>`, and import `TabComponent` as before. This applies to Accordion Item, Breadcrumb Item, Carousel Item, Dropdown Item, Step, Tab, Tab Panel, Toast Item and Tree Item, and to Video inside a Video Playlist. On the new tag a native event such as `focus` reaches `(focus)` in a template, but not `item.focus.subscribe()` in a class. Run `kigumi update` to get the new components.
- **Code Highlighter**: Shows code in color, with a copy button. HTML, CSS, JavaScript, TypeScript and JSON work as they are; register any other language with `registerCodeGrammar()` from the Web Awesome package. Run `kigumi add code-highlighter`. Experimental in Web Awesome: a minor release may still change it.
- **Counter**: Shows the time left until a date, or the time since one, and tells your code when a countdown is over. `date` takes a `Date` or text, and `valueFormatter` a function for your own numbers. Run `kigumi add counter`. Experimental in Web Awesome: a minor release may still change it.
- **Number Ticker**: Runs a number to its value once it scrolls into view, as a plain number, money or a percentage, or through your own `valueFormatter`. `restart()` plays it again. Run `kigumi add number-ticker`. Experimental in Web Awesome: a minor release may still change it.
- **Ambiance**: Reads the colors of an image, so everything around the image can match it through CSS custom properties. Run `kigumi add ambiance`. Experimental in Web Awesome: a minor release may still change it.
- **Data Grid (Pro)**: A table for many rows, with sorting, filters, search, selection, pages, groups, tree rows, detail panels and CSV export. Sorting, filters, selection, page, open rows and column order go in as props and come out as events. `dataSource` loads one page at a time from your server. Cells show text, DOM nodes or Lit templates. Run `kigumi add data-grid`.
- **Lightbox, Lightbox Item**: Shows the images and videos of a gallery full screen, with captions, thumbnails and zoom. A click on a thumbnail opens it; `open`, `index`, `next()`, `previous()`, `zoomIn()` and `zoomOut()` do it from code, and Vue has `v-model:open`. Slots take your own icons and toolbar buttons. Run `kigumi add lightbox lightbox-item`. Experimental in Web Awesome: a minor release may still change it.
- **Timeline, Timeline Item**: Lists events along a horizontal or vertical line, with variants, icons and content on the opposite side. In Angular, write the items as `<wa-timeline-item>` inside `<k-timeline>`. Run `kigumi add timeline timeline-item`. Experimental in Web Awesome: a minor release may still change it.
- **Rich Text Editor (Pro)**: A form field with formatting, links, images, tables, embeds and mentions, as HTML or Markdown. It binds with `v-model`, `ngModel`, reactive forms or a controlled `value`, and `required` works as in other fields. `imageProvider` sends images to your server, `embedProvider` decides what may be embedded, and `suggestions` adds mentions. Run `kigumi add rich-text-editor`. Experimental in Web Awesome: a minor release may still change it.

### Fixed

- **React, Angular**: Methods give back what the element returns, for example the new item from Toast's `create()` or the state from Video's `getState()`. Before, the result was lost. Run `kigumi update` to get it for Random Content, Textarea, Toast, Tree Item and Video.
- **init**: A React or Vue project created with Vite 6 or 7 builds again after `kigumi init`. The `@/` alias in `vite.config` is now `'/src'`, which needs neither Node imports nor `@types/node`. A config that sets its own `root` still gets an absolute path. If you set the root elsewhere, such as `vite build web`, point the alias at your `src` folder yourself.

### Deprecated

- **Angular**: The old child tags `<k-accordion-item>`, `<k-breadcrumb-item>`, `<k-carousel-item>`, `<k-dropdown-item>`, `<k-step>`, `<k-tab>`, `<k-tab-panel>`, `<k-toast-item>` and `<k-tree-item>` work as before and are removed in the next major. `<k-video>` stays for a video on its own.

## [1.4.0] - 2026-12-27

### Added

- **Combobox**: `filter` decides which options stay while the user types, and `dataSource` loads them from your server. In React, keep `dataSource` the same function between renders: a new one loads again while the list is open
- **Date Picker, Date Input**: `isDateDisabled` blocks single days, such as holidays, and `dayContent` replaces what a day shows. In Date Input both apply to the popup calendar; a typed date is not checked
- **Animation**: `keyframes` takes your own keyframes in place of a built-in animation. In React, keep it the same array between renders: a new one restarts the animation
- **Slider**: `valueFormatter` turns the value into the text the tooltip shows and screen readers announce, such as "20 °C". It is an ordinary prop in React, Vue and Angular (`valueFormatter={fn}`, `:value-formatter="fn"`, `[valueFormatter]="fn"`), typed from the Web Awesome package. Without it, the slider keeps Web Awesome's own number formatting. Run `kigumi update slider` to get it.
- **Page**: `disable-sticky` names the regions (banner, header, subheader, menu, aside) that scroll with the page instead of sticking
- **Include**: `without-fragment` loads the complete file even when `src` ends in a `#hash`
- **`kigumi upgrade`**: lists new props and deprecations as notes, apart from the breaking changes

### Changed

- **Toast, Toast Item, Number Input**: now Free components. Web Awesome ships them in its Free package, so `kigumi add toast` no longer asks for a Pro licence.
- **Size props**: the long values `small`, `medium` and `large` still work, but the prop comment in every wrapper now marks them as deprecated and names the short value to use (`s`, `m`, `l`). They go in the next major.
- **Skills and `llms.txt`**: examples use the short sizes and the current CSS parts (`button`, `input-wrapper`) instead of the deprecated `base` part, Page is no longer called a Pro component, and `llms.txt` now covers every component.
- **Web Awesome 3.16.0**: `kigumi init` and `kigumi upgrade` install it, with the fixes of 3.15 and 3.16. Some components look slightly different, among them Accordion, Checkbox, Checkbox Group, Copy Button, Dropdown Item, Date Input, Time Input and the charts; Radar and Polar Area Chart hide their scale values by default
- **CSS parts**: parts passed on from inner components have new names, such as `close-button__button` for `close-button__base` on Dialog and Drawer. The old names work until Web Awesome's next major; the comments in each component's CSS file name both
- **Pro components**: the comment in each CSS file lists parts and custom properties by name and default, and marks the deprecated ones. The descriptions are gone, because they came from the Web Awesome Pro documentation; read them at the documentation link in the same comment. Your styles are not affected. The prop comments of the Pro components are reworded, in Kigumi's own words

### Fixed

- **`overrides.css`**: the example comment `kigumi init` writes styles `wa-button::part(button)` instead of the deprecated `base` part.
- **llms.txt**: React event props are named as the wrappers expose them (`onAfterHide`, `onInvalid`), not `onWaAfterHide`; Page lists no events, since it has none; Dialog and Drawer examples close through `open` and list no `show()` or `requestClose()`, which are private
- **Skills**: Angular Dialog, Drawer and Dropdown outputs are `(show)` and `(hide)`; `(showEvent)` and `(hideEvent)` are taught only where the component has a public `show()` or `hide()` method
- **Skills**: Dialog and Drawer close through their `open` state or a `data-dialog="close"` button, not `requestClose()`, which the wrappers do not expose
- **Skills**: the Vue skill uses the `slot` attribute throughout and no longer says Kigumi wrappers lack `v-model`; the paginated table uses `Option` inside `Select` and describes the summary Pagination prints; the layout skill shows how to pin content to the bottom of a sidebar and no longer halves the flank with `flex: 1`; the conversion skills rename old `prefix`/`suffix` slots; the API surfaces drop Dialog and Drawer's private methods

### Deprecated

- **Form controls**: `resetValidity()` (call `setCustomValidity('')`) and `formStateRestoreCallback()` (the browser calls it itself). Both still work and go in the next major
- **Page**: `visiblePixelsInViewport()` (work out the visible height from `getBoundingClientRect()` and `window.innerHeight`). It still works and goes in the next major

## [1.3.0] - 2026-12-21

### Added

- **Slider**: Expose `min-value` and `max-value`, so a `range` slider can start its two thumbs where you want them, plus `indicator-offset` (the value the filled track starts from), `tooltip-placement` and `tooltip-distance`. Run `kigumi update` to pick up new props in installed components.
- **QrCode**: Expose `image`, `image-background` and `image-coverage`, for a logo in the centre of the code.
- **Popup**: Expose `boundary` (`viewport` | `scroll`), the area flip, shift and auto-size keep the popup inside, and `hover-bridge`, which lets the pointer cross the gap between anchor and popup.
- **CopyButton**: Expose `tooltip` (`full` | `copy` | `none`), to show the tooltip only after copying, or never.
- **NumberInput**: Expose `pill`, matching Input and TimeInput.
- **TimeInput**: Expose `distance`, the gap between the input and its dropdown.
- **IntersectionObserver**: Expose `root`, the ID of the element whose bounds count as the viewport.
- **Rating**: Expose `default-value`, the value a form reset restores.
- **Styles**: A Kigumi project gets `overrides.css` next to `theme.css`, for custom CSS rules no `--wa-*` token expresses. `layers.css` imports it last, into a new `overrides` cascade layer after `theme`, so a rule there beats the same rule in `theme.css` whatever their specificity. On the Next.js Pages Router, which drops the layers, it wins by coming later, so give it at least the same specificity. Like `theme.css`, the file is yours: Kigumi creates it once and never overwrites it.
- **Upgrade**: `kigumi init`, `theme`, `brand`, `palette` and `kigumi upgrade` create `overrides.css` when it is missing. `theme`, `brand` and `palette` rewrite `layers.css` with the new layer, as they always rewrite it. `kigumi upgrade`, and `kigumi init` when it keeps your `layers.css`, add the layer in place instead, right after the `theme.css` import, and leave the rest of the file as it is. If your `layers.css` has no `theme.css` import, Kigumi warns and says what to add.
- **Stepper, Step**: Free wrappers for Web Awesome 3.14.0's new stepper (experimental upstream), with React/Vue/Angular templates, docs stories, and the compose-form wizard pattern. Stepper exposes `goTo()` / `next()` / `previous()` and `onBeforeStepChange` / `onStepChange`.
- **Combobox**: Server mode from Web Awesome 3.14.0: `server`, `loading` and `filter-debounce` props, `onOptionsRequest` / `onOptionsError` events, and a `reload()` method.
- **Divider**: Children render as a label on the line, placed with the new `label-placement` prop.
- **Page**: `nonce` prop for the injected media-query style tag under a Content Security Policy.
- **ZoomableFrame**: `allow`, `name` and `label` props for the embedded frame.
- **Pro registry**: `KIGUMI_PRO_REGISTRY` names a registry that serves Web Awesome Pro instead of Cloudsmith, such as a company mirror. `init`, `upgrade` and token detection use it for the registry line and the auth key alike; unset, empty or not an http(s) URL, Cloudsmith stays the registry.

### Changed

- **add**: `kigumi add` no longer writes a test file next to each component. Projects with Vitest or Jest plus Testing Library got one, and Angular projects always did, but the stub only checked that the Web Awesome element rendered. Kigumi's own test suite now checks every component against Web Awesome's manifest instead. Test files you already have stay where they are and are yours to keep or delete.
- **diff / update**: Test files are no longer compared or merged. `kigumi diff` stops reporting a missing `Button.test.tsx` in projects that never had one, and `kigumi update --force` no longer overwrites a test you wrote. A copy of the old test file in `.kigumi/snapshots/` is removed the next time `add` or `update` saves that component's snapshot.
- **Next.js Pages Router**: The setup instructions import only `layers.css` and `@/lib/kigumi` in `pages/_app.tsx`. `layers.css` already imports `theme.css` and `overrides.css`, so a separate `theme.css` import is redundant and can go.
- **Web Awesome**: `kigumi add`, `init` and `upgrade` now install Web Awesome 3.14.0.
- **Method signatures**: Wrapper methods now mark a parameter optional exactly where Web Awesome does, in React, Vue and Angular alike. React and Vue no longer require arguments Web Awesome treats as optional (`focus()`, `Carousel.next()`). Angular now requires the ones it needs: a call such as `stepper.goTo()` or `toast.create()` without an argument no longer compiles, where it used to reach Web Awesome as `undefined`.

### Fixed

- **add**: A component `kigumi add` leaves alone now says why. Files that already match the template read "already up to date" (also with `--force`, which overwrites only what differs), a component `--all` skips without `--force` says to pass `--force` to overwrite it, and a declined overwrite says your local version was kept. Before, all three printed "already exists", which made `--force` look ignored. The summary counts each reason on its own line, and a run where everything was already up to date ends with "Already up to date" instead of "No new components added". The same applies to `kigumi add --from`.
- **Angular init**: `kigumi init --framework=angular` no longer writes a setup file that fails `ng build` (and, on Angular 22, `ngc`) because it imported `layers.css` through an `@/` alias `ng new` never sets up. Kigumi now adds `layers.css` to the `styles` in `angular.json`, the Angular `kigumi.ts` imports no CSS, and `init` prints `import './lib/kigumi';` for `src/main.ts`. Running `kigumi theme`, `brand` or `palette` in an existing Angular project applies the same change.
- **Config**: Kigumi now replaces `kigumi.config.json` (or the `kigumi` key in `package.json`) in one step when a command saves it, instead of rewriting the file in place. Two `kigumi` commands saving at once, or a save stopped with Ctrl-C or a full disk, could leave the file empty or with a stray tail that is no longer valid JSON. The file keeps its permissions, and a symlinked config is written through to its target.
- **Events**: A component no longer reports an event that bubbled up from a component inside it. Closing a Dropdown, Select or Tooltip inside a Dialog or Drawer used to fire the Dialog's hide event, so the usual `onHide={() => setOpen(false)}` closed the Dialog, and in Vue the Dialog closed on its own. The same happened to a TreeItem or Accordion with nested items, whose expand and collapse events reached the outer one. Every wrapper in React, Vue and Angular now forwards only the events its own Web Awesome element fires. Run `kigumi update` to pick it up in installed components.
- **init**: Re-running `kigumi init` in a project whose `kigumi.config.json` still has the `aliases` key that older versions wrote (the Starters do) no longer treats the config as invalid and rewrites it from scratch. `installedComponents`, `registries`, `installedThemes`, `aliases` and every other key init does not set itself are kept, so `kigumi diff` still shows the version each component was installed with and saved registries still work with `kigumi add --from`.
- **Palettes**: `kigumi palette <name>` now takes effect. `layers.css` imports the selected palette's stylesheet after the theme; before, only `default` (and a palette the selected theme happens to load itself) changed any color, since Web Awesome scopes every other palette to its `wa-palette-<name>` class. Run `kigumi doctor` to add the import to an existing `layers.css`, or `kigumi palette <name>` to regenerate it.
- **Pro install**: `kigumi init` no longer fails with a 401 when your Web Awesome Pro token is only in `WEBAWESOME_NPM_TOKEN`, in the project `.env`, or passed with `--token`. The project `.npmrc` now reads the token through `//npm.cloudsmith.io/fortawesome/webawesome-pro/:_authToken=${WEBAWESOME_NPM_TOKEN}`, which holds no secret and is safe to commit, and Kigumi hands the token it found to the package manager. If your token is in `~/.npmrc`, `.npmrc` stays registry-only, because a project line would take precedence over yours. Re-running `kigumi init` updates an older `.npmrc`, and so does `kigumi upgrade` when it installs a new Web Awesome version. A token you pass with `--token` or at the prompt is the one `init` installs with, and replaces an older one in `.env`.
- **.npmrc**: `kigumi init` keeps the lines of an existing `.npmrc` instead of overwriting the file, and never replaces an auth line you wrote.
- **Pro token detection**: Kigumi reads the user npmrc that npm and pnpm read (`npm_config_userconfig` when set), resolves `${VAR}` values in it, and no longer takes a commented-out line for a token.
- **Pro guidance**: The 401 note names the two setups npm and pnpm authenticate from (the variable, or `npm config set` once per machine) instead of `.env`, which they never read. The Pro upgrade hints point at `kigumi init` instead of `.env` or a `tier` key in `kigumi.config.json`. When pnpm cannot fill the reference and fails with a 404, the same guidance shows. After a Pro install, Kigumi warns when `.npmrc` reads `WEBAWESOME_NPM_TOKEN` and your shell does not set it (with `--no-install`, Next Steps says so), and `init --no-install` shows the install step again.
- **Vue (JavaScript)**: Components no longer write Kigumi's documented defaults onto the Web Awesome element when a prop is unset, so they render like the React, Vue TypeScript and Angular components. In JavaScript Vue projects this means Button uses Web Awesome's `accent` appearance instead of `filled`, Slider hides its tooltip until you set `with-tooltip`, SplitPanel no longer pins its start panel, Sparkline draws `solid` / `linear` by default, an unnamed RadioGroup is no longer submitted as `option`, and the console no longer warns that `size="medium"` is deprecated. Run `kigumi update` to pick it up in installed components.
- **Docs and skills**: The documented defaults now match Web Awesome's: `size` defaults to `m`, Button `appearance` to `accent`, Slider `with-tooltip` to off, Sparkline `appearance` / `curve` to `solid` / `linear`, and SplitPanel `primary`, Callout `appearance` and RadioGroup `name` have none.

### Deprecated

- **Props Web Awesome does not declare**: 16 props never had an effect, because the Web Awesome element has no such attribute. They are deprecated and will be removed in the next major. Run `kigumi update` to see them struck through in your editor, each with what to do instead:
  - **ColorPicker**: `inline`
  - **Dropdown**: `disabled`, `stay-open-on-select`, `hoist`
  - **DropdownItem**: `loading`
  - **MutationObserver**: `subtree`
  - **Popover**: `disabled`, `trigger`, `with-arrow`
  - **Popup**: `strategy`
  - **RadioGroup**: `invalid`, `help-text`
  - **Scroller**: `with-scroll-indicator`
  - **Select**: `hoist`, `invalid`, `help-text`

  Use `hint` instead of `help-text`. The Popover arrow shows by default (`without-arrow` hides it), and so do the Scroller shadows (`without-shadow` hides them). Dropdown and Select panels render in the top layer, so they need no `hoist` to escape a clipping container.

### Security

- **Pro token**: The token prompt in `kigumi init` is masked. `init` also makes sure `.gitignore` keeps `.env`, where it saves the token, out of git: a `.gitignore` that listed only `.env.local` or `!.env.example` used to count as ignoring it.

## [1.2.0] - 2026-09-28

### Added

- **ScatterChart**: Expose `stacked` and `index-axis`, matching LineChart and BubbleChart. Run `kigumi update` to pick them up in installed components.
- **FileInput**: Expose `capture` (`user` | `environment`), so a photo or video field can open the front or rear camera directly on phones and tablets.
- **Form controls**: new typed props for native-style attributes that Web Awesome already supports, in React, Vue and Angular. Run `kigumi update` to pick them up in installed components.
  - `custom-error` (Angular `customError`), a custom validation message that keeps the control invalid while it is set: `Button`, `Checkbox`, `ColorPicker`, `Combobox`, `DateInput`, `FileInput`, `Input`, `KnownDate`, `NumberInput`, `OtpInput`, `Radio`, `RadioGroup`, `Rating`, `Select`, `Slider`, `Switch`, `TagInput`, `Textarea`, `TimeInput`
  - `title`: `Button`, `Checkbox`, `Input`, `NumberInput`, `Switch`, `Textarea`
  - `name`: `FileInput`, `NumberInput`, `Radio`
  - `readonly`: `NumberInput`
  - `autocomplete`: `KnownDate`, `NumberInput`, `TagInput`, `Textarea`, `TimeInput`
  - `autofocus`: `NumberInput`, `OtpInput`, `Textarea`
  - `autocapitalize`, `inputmode`: `TagInput`, `Textarea` (`inputmode` on `NumberInput` too, limited to `numeric` and `decimal`)
  - `enterkeyhint`: `NumberInput`, `TagInput`, `Textarea`
  - `spellcheck`: `Input`, `TagInput`
  - `autocorrect`: `TagInput`, `Textarea`

### Changed

- **Event handlers**: `wa-` event handlers are now typed with the Web Awesome class the component dispatches, instead of `CustomEvent`, in React, Vue and Angular. Examples: `onHide?: (event: WaHideEvent) => void`, `'wa-hide': [event: WaHideEvent]` and `EventEmitter<WaHideEvent>`. Payloads are now typed on `event.detail`, including events Web Awesome's manifest leaves untyped. Examples: Dropdown `wa-select` gives `event.detail.item`, Pagination `wa-page-change` gives `event.detail.page`, and Accordion `wa-expand` gives `event.detail.item`. Runtime behaviour is unchanged. Run `kigumi update` to pick this up in installed components.
  - **Migration**: Web Awesome's event classes extend `Event`, not `CustomEvent`, so a handler annotated `(e: CustomEvent) => …` no longer type-checks. Remove the annotation and let the prop type infer it, or import the class from your installed package: `import type { WaHideEvent } from '@awesome.me/webawesome/dist/events/hide.js'` (Pro: `@awesome.me/webawesome-pro/dist/events/hide.js`).
  - **Migration**: FileInput's `onInput` / `@input` / `(inputEvent)` is now typed `Event` (see Fixed), so a handler annotated `(e: InputEvent) => …` no longer type-checks either. Annotate it `Event`, or leave it unannotated.

### Fixed

- **Input, Textarea, Combobox**: `autocorrect={false}` (`Input`, `Combobox`) and `spellcheck={false}` (`Textarea`, `Combobox`) now turn autocorrect and spell checking off. Web Awesome reads these two attributes by value (`"true"`/`"false"`, `"on"`/`"off"`), not by presence. Vue and Angular dropped a `false` value, so `spellcheck` stayed on. React wrote `autocorrect={false}` as `"false"`, which Web Awesome reads as on (React 18), and `autocorrect` as a bare attribute, which it reads as off (React 19). All three frameworks now write the keyword, and leave the attribute off only when the prop is unset. Run `kigumi update` to pick up the fix in installed components.
- **QrCode (Vue, JavaScript)**: `fill` and `background` no longer default to `black` and `white`. The defaults were always written to the element, so a CSS `color` or `background-color` on the QR code had no effect. They now default to empty, as in Web Awesome and the TypeScript Template.
- **FileInput**: `input` handlers are typed `Event`, not `InputEvent`, which is the type Web Awesome's manifest declares for this event (unlike Combobox, DateInput and NumberInput, whose `input` it declares `InputEvent`). The old type promised `inputType` and `data`, which the declared `Event` does not carry.
- **Video**: `play`, `pause`, `ended`, `timeupdate`, `volumechange` and `loadedmetadata` handlers are typed `Event`, not `CustomEvent`.
- **Angular**: form controls bound with reactive forms (`[formControl]`, `formControlName`) now show the control's initial value and initial disabled state. The Template looked its Web Awesome element up only after the first view check, but reactive forms write the initial state before it, so `new FormControl('a@b.c')` rendered an empty input. Every Angular Template now resolves the element at creation. Run `kigumi update` to pick up the fix in installed Angular components.
- **Angular**: `IntersectionObserver` compiles on current Angular again. Since 21.2.13 (and in recent 20.3 patches) Angular rejects every `on*` attribute binding as an event handler, so the Template's `[attr.once]` binding failed `ng build` with NG5002. The Template now writes `once` onto the Web Awesome element from `ngOnChanges`. Run `kigumi update` to pick up the fix if you installed it.
- **Angular**: `Rating` now updates `[(ngModel)]` and reactive forms when the user picks a value. Its ControlValueAccessor listened for `input`, which `wa-rating` never dispatches (it only fires `change`), so the form model never changed. Form controls now read their value on `input` where the component emits one and on `change` otherwise. Run `kigumi update` to pick up the fix in an installed `Rating`.
- **Unreadable `package.json`**: When `package.json` exists but cannot be read (for example a permissions error, or a directory at that path), commands including `kigumi init` and `kigumi upgrade` now say which file is the problem and how to fix it, and exit with code 4. Previously they printed "An unexpected error occurred" and asked you to report a Kigumi bug.
- **Invalid `package.json`**: `kigumi init` and `kigumi upgrade` now report a `package.json` that is not valid JSON (or not a JSON object, such as `null`) as "Invalid package.json at ..." with exit code 4, instead of "An unexpected error occurred". Other commands still fall back to token-based tier detection for such a file, as before.
- **Failed commands no longer leave the project half-changed**: `kigumi brand` and `kigumi theme install` check `package.json` before they write, so a run that fails on it leaves `kigumi.config.json` and your theme files as they were. `kigumi upgrade` saves the new version only after Web Awesome installed, so a failed install is retried on the next run instead of reported as "Already up to date". `kigumi theme install` downloads every theme file before writing any of them.
- **`kigumi diff`**: a broken `package.json` is now reported as such, instead of every component file being listed as missing.
- **Generated components**: installed components, and their `.kigumi/snapshots/` copies, now pass `@eslint/js` + typescript-eslint `recommended` with default options, the rule set a new create-vite React project lints with. A default create-vite React project reported 8 errors after `kigumi add --all`, in Spinner, CarouselItem and ColorPicker plus their snapshot copies. Rules from framework plugins on top (`eslint-plugin-react-hooks`, `eslint-plugin-vue`, angular-eslint) are not covered. Run `kigumi update` to pick up the fix in installed components.
- **ColorPicker**: `getHexString`'s `alpha` parameter is typed `number` in the React, Vue and Angular wrappers instead of `any`.
- **Spinner, CarouselItem**: `SpinnerProps` and `CarouselItemProps` are type aliases instead of empty interfaces, in React (`Omit<HTMLAttributes<HTMLElement>, 'dir'>`) and Vue (`object`). Both accept the same props objects as before, and still work with `interface MyProps extends SpinnerProps`.
- **Vue**: the wrappers no longer cast to `any`. `element` is typed as the Web Awesome element, so your type-checker checks calls to the exposed methods against it. Components without events no longer declare an empty `defineEmits`.
- **Tier detection**: Tier detection only ignores a `package.json` that is invalid (not valid JSON, or valid JSON that is not an object, such as `null`) and falls back to the Pro token for it. Other read failures, such as a permissions error or a directory at that path, are reported instead of being treated as "no package installed".
- **`kigumi upgrade` (pnpm)**: Web Awesome is pinned to the exact version again when `package.json` already listed it with a range. pnpm keeps an existing `^` or `~` even with `--save-exact`, so a project on `^3.6.0` ended up on `^3.13.0` and could drift to a Web Awesome release Kigumi was not built for. If the install fails, `package.json` is left as it was.
- **`kigumi update`**: a component brought up to date now records the current Kigumi version in `kigumi.config.json`, so `kigumi diff` shows the version it was updated to instead of the one it was first added with. A component left with conflicts, or skipped because it has no snapshot, keeps its old version.
- **Vue**: multi-word boolean props such as `with-caret`, `with-clear` or `light-dismiss` now reach the Web Awesome element. Vue camelized them, so the first render wrote an attribute (`withcaret`) that Web Awesome never reads. Run `kigumi update` to pick up the fix in installed Vue components.
- **Vue**: a `false` value no longer turns a Web Awesome boolean on. Attributes passed through without a declared prop (for example `:with-hint="false"`), and the `v-model:open` / checked models, rendered as `attr="false"`, which Web Awesome treats as present.
- **Vue**: event listeners on the Web Awesome element are now removed on unmount. The cleanup ran after Vue had cleared the element ref, so it never removed anything.

### Deprecated

- **QrCode**: `fill` and `background` are marked deprecated in the React, Vue and Angular wrappers, as they already are in Web Awesome. Set the CSS `color` property on the QR code for the fill, and `background-color` for the background. Run `kigumi update` to see the props struck through in your editor.
- **RadarChart**: `stacked`, `grid`, `min` and `max` are deprecated. They never had an effect on a radar chart, and they will be removed in the next major. Configure the radial scale in the chart's JSON config (the `application/json` script inside the chart) instead: `options.scales.r.min`, `options.scales.r.max` and `options.scales.r.grid.display`. Radar charts cannot stack datasets. Run `kigumi update` to see the props struck through in your editor.
- **Icon**: `auto-width` is marked deprecated in the React, Vue and Angular wrappers, as it already is in Web Awesome. Use `canvas="auto"` instead.

## [1.1.0] - 2026-09-20

### Added

- **OtpInput, Pagination, TagInput**: Free wrappers for Web Awesome 3.13.0, with React/Vue/Angular templates, docs stories, and compose-skill coverage.

### Changed

- **Web Awesome**: Pin and VERSION_MAP entry now target 3.13.0. Carousel exposes `addSlide` / `removeSlide`. Pro `data-grid` remains unwrapped on purpose.

### Fixed

- **DropdownItem**: Expose Web Awesome 3.12 `href`, `target`, `rel`, and `download` so menu items can navigate as links.

## [1.0.4] - 2026-09-19

### Changed

- The `**Last Updated:**` footer in every AGENTS.md is now a bullet list instead
  of one long line. A single line made every pair of PRs touching the same
  AGENTS.md conflict on it, because git merges line by line and both sides
  rewrote the whole line. Each change is now its own bullet, so independent
  entries no longer collide. No content was lost: the 46 existing clauses were
  split verbatim and verified character-for-character against the originals.

- **Generators**: all three now call one emitter in `scripts/generator-utils.ts`, parameterised only by the selector block, which is the single genuine per-framework difference. Regenerates the 84 Angular CSS templates: comment-only changes, no CSS declarations affected.

### Fixed

- **Angular templates**: the CSS template emitter ignored a component's `docsUrl`. `generateCSSTemplate` existed three times, byte-identical in the React and Vue generators and a drifted third copy in the Angular one that hardcoded `https://webawesome.com/docs/components/<name>` instead of reading `docsUrl` from the metadata, so a component needing a non-standard documentation link was silently given the derived one. The Angular copy also omitted the "no custom properties defined" fallback and used a different comment format.

## [1.0.3] - 2026-09-19

### Added

- **Errors**: `InternalInvariantError` for conditions that are unreachable if the surrounding code is correct (these report as a Kigumi bug, not user error), plus `RegistrySourceInvalidError` and `RegistryFetchError` for the registry paths. `ValidationError` takes an optional message override and `CommunityComponentNotFoundError` a `kind`, so themes no longer report as "Component ... not found". All existing error messages are preserved.
- **Lint**: `kigumi/no-cross-command-import`. Commands are leaf nodes: shared code belongs in `src/utils/`, never in a sibling command's directory. Internal tooling only, no change to CLI behaviour.
- **Lint**: `kigumi/no-raw-throw`, scoped to `src/`. A raw `Error` reaches `handleError` as `UnknownError` and loses its semantic code, exit code and suggestions. Internal tooling only, no change to CLI behaviour.
- **Naming**: `toPascalCase`, `toCamelCase` and `stripWaPrefix` in `src/utils/naming.ts`, so the six scripts that hand-rolled the kebab-to-Pascal direction share one primitive. The per-framework handler-name adapters keep their distinct outputs, including Angular's `input` to `inputEvent` collision rule. No generated output changes.

### Changed

- **Internal**: moved `installDependencies` and `cleanupOldPackage` from `src/commands/init/installer.ts` to `src/utils/dependency-installer.ts`. Both `init` and `upgrade` install dependencies, but the code lived under `init/`, so `upgrade.ts` had to reach into another command's directory. That was the only cross-command import in the codebase. Internal refactor with no change to CLI behaviour.
- **Errors**: replaced all 32 raw `throw new Error(...)` in `src/` with typed error classes. Raw errors reached `handleError` as `UnknownError`: exit code 1 regardless of what failed, no semantic error code, and a generic "this is an unexpected error" suggestion instead of an actionable one.

### Fixed

- The changelog post-processor no longer strands a wrapped bullet body at four
  spaces. Changesets nests each entry one level deeper, so a continuation line
  written at two spaces arrives at four; the de-indent step only matched a
  non-whitespace character, so the bullet dropped to the margin while its
  continuation stayed behind. `prettier --check` rejected the result and failed
  CI on the 1.0.3 release PR. Continuation lines now land at markdown's
  list-continuation level.

- **CI**: run the workflow on every pull request, not only those targeting `main`. A stacked PR whose base is another PR's branch received no CI at all, so a stack could only be verified by merging it.
- **Cancellation**: cancelling an interactive component picker exited 1 instead of 0. It threw a raw `Error`, so the CLI reported a failure status to any calling script. It now throws `UserCancelledError` and exits 0, as cancelling always should.
- `release-readiness` can now reach a GO verdict. The gate required pending
  changesets and a version ahead of the last tag at the same time, but
  `pnpm run version` consumes the changesets to produce the bump, so no state
  in a normal release satisfied both. It now recognises the pre-bump and
  post-bump states as sound, and reports NO-GO only when there is genuinely
  nothing to release or the version is behind the tag (compared by semver
  precedence rather than string equality).
- The Pack Test smoke job no longer pre-creates `src/` or pins `--components-dir`,
  so `kigumi init` runs its own source-layout detection as a real user's project
  would. The job now asserts the type declaration was written and follows the
  layout `init` detected. Previously it satisfied a precondition production does
  not, and stayed green throughout the releases that shipped the root-layout
  ENOENT crash.

- **Naming**: PascalCase component names with consecutive capitals resolved to the wrong kebab-case key. Four call sites hand-rolled the PascalCase-to-kebab conversion and omitted the consecutive-capitals rule that `toKebabCase` already had, so a component named `QRCode` resolved to `qrcode` instead of `qr-code`, missing its CSS metadata entry and silently emitting a stylesheet with no CSS parts and a broken documentation URL. All four now call the shared `toKebabCase`.

## [1.0.2] - 2026-09-17

### Added

- An end-to-end regression test runs `init` across all four framework/layout combinations and asserts both the exit code and where the declaration landed. Exit codes alone are not enough: with the layout hardcoded but the directory created, `init` exits 0 and silently writes a stray `src/vite-env.d.ts` into a project that has no `src/`. 1745 unit tests and 31 integration tests passed while two of these four combinations crashed, because every existing test created the directory first and no fixture covered a root-layout project.
- The `init` section of the README now documents `--components-dir`, `--utils-dir`, `--styles-dir`, `--framework`, `--typescript`, `--no-install` and `--yes`, and explains that Kigumi follows the project's existing layout. Only `npx kigumi init` was shown before.

### Fixed

- `validate:cem-sync` no longer reports success for work it did not do. Its prop-value half compares every registry enum against the Custom Elements Manifest's attribute types, and it resolved that manifest through a probe that searched only `docs/node_modules` and only for the Pro package. When nothing was found it returned an empty map, the comparison read empty as nothing-to-compare, and the report printed "Prop-value drift: 0" above "CEM sync validation passed!". Two runs with and without the manifest on disk produced byte-identical output, both exit 0. The half exists because Web Awesome 3.6.0 widened a `size` enum unnoticed, and it had been silent on every CI run since. The two halves are now reported separately: component presence reads the committed component metadata and always runs, while prop-value drift states whether it was verified or not run, and only a run where both halves were verified prints an unqualified pass.
- The prop-value half now runs where a manifest actually exists. It sat in the token-free Quality Checks job, whose step comment claimed that installing docs dependencies there would add "no additional coverage"; that was false, because the half self-skipped in silence. It moved to the `freshness` job, which already installs the Pro package for Check A, so it costs no new install.
- `CEM components: 84` in the report came from the committed component metadata rather than from any manifest, so it printed 84 with no manifest on disk at all. It is now labelled `Metadata components`.
- `prebuild`'s metadata freshness check now says which of its four branches ran. It computed a reason and discarded it one line later, so "up to date with the manifest" and "no manifest on disk, nothing compared" were indistinguishable in a build log despite meaning opposite things. Exit codes are unchanged, so a build without docs dependencies still works.
- The second Custom Elements Manifest resolver is gone. `findCustomElementsJson`/`Sync` searched differently from `resolveCem`, and two search strategies is what produced the silently degraded skill-reference output in the previous release. All callers now share one resolver.
- `kigumi init` no longer crashes on React and Vue projects whose code lives beside `package.json` instead of under `src/`. Both frameworks aborted partway with `ENOENT: no such file or directory` on `src/vite-env.d.ts` (React) or `src/env.d.ts` (Vue), leaving `components/`, `lib/`, `styles/` and `kigumi.config.json` written but the type declarations missing, under an "unexpected error, please report this" message. Next.js was already correct and Angular was never affected, so this aligns the two broken paths with the behaviour Next.js already had: root layout writes the declaration to the project root, `src` layout writes it to `src/`.
- Two independent defects produced that crash. `file-generator.ts` threaded the detected layout into the Next.js branch but passed a hardcoded `'src'` to the Vite branch, discarding it; and `configureVueTypes` hardcoded `src/env.d.ts` and did not accept the layout at all. `configureVueTypes` now takes an optional `sourceLayout` argument, defaulting to `'src'` so existing callers are unaffected.
- The three declaration writers (`generateViteEnvDts`, `generateNextEnvDts`, `configureVueTypes`) now create the target directory before writing. All three wrote into a directory they never created; Next.js escaped the crash only because it honoured the layout, so the gap was latent there too. None of this is a breaking change for existing projects: these three functions are called only by `init`, never by `upgrade`, `update`, `add` or `doctor`, so a `src`-layout project gets exactly what it got before. One residual worth knowing: anyone who hit the crash and hand-wrote `src/vite-env.d.ts` will, on a later `init`, get a declaration in the project root and leave the hand-written one orphaned. No damage, just a stray file.
- Generator drift can no longer reach `main` with green CI. `validate:generated-fresh` Check A resolved its Custom Elements Manifest through a probe that searched only `docs/node_modules` and only for the Pro package, so it found nothing on every CI run and printed "freshness check passed!" directly beneath its own skip notice. A generator change that altered template output without regenerating templates passed all eleven validators and the full unit suite while the five path-filtered jobs skipped, because a `scripts/`-only changeset matched no filter. Check A now requires a manifest describing every registry component, reports an unverified run as unverified, and runs in its own ungated CI job.
- The skill-reference generator no longer degrades silently. It carried a second, divergent manifest finder that walked up to the main worktree via `git rev-parse --git-common-dir`; inside the freshness guard's temporary copy there is no `.git`, so it generated without enrichment and emitted 45% smaller API-surface files with every `Methods` and `Parts` line missing. It now shares `resolveCem`, refuses an incomplete manifest, and exits non-zero on failure instead of printing the error and reporting success.
- **`doctor` / `init`**: user-facing output (doctor's issue details, init's post-install summary) was silently discarded because it went through `output.log()`, which only emits when `DEBUG` is set. Those call sites now use `output.info()`, and the debug-only method has been renamed to `output.debug()` so this misuse can't recur silently.
- `isCancel` losing its type guard in the prompts wrapper, which let a clack cancel sentinel (`symbol`) flow past `if (p.isCancel(x)) throw ...` checks as an untyped `string | symbol`. Also bumps `@clack/prompts` to 1.8.0 and `zod` to 4.6.2.
- **validate:changes**: Removed `checkImportPaths`, a mixed free/pro import check that globbed `src/components/**`, a directory that never exists in this repo. It always matched zero files and could never report an error; mixed-import detection remains fully covered by `kigumi doctor` against real consumer trees.

## [1.0.1] - 2026-09-11

### Added

- Run all 15 validators on the weekly maintenance schedule, not only when a pull request touches a file. Drift caused by the outside world moving is now visible without anyone editing anything.
- Report external links in `README.md` and `NOTICE` weekly. Requests are sequential with a retry, so throttling is not mistaken for a dead page.
- Report weekly when Web Awesome or a tracked toolchain package publishes a version ahead of the pins. Upgrading stays a decision; nothing is changed automatically.
- Report weekly what a Web Awesome upgrade would actually involve. The check compares the published package's custom-elements manifest against the pinned one and names the components added or removed, the attributes removed or retyped on surviving components, and the six pin locations a bump has to update. It reads the free package, so it needs no Web Awesome token, and it never touches the pin.

All three reports open or update an issue and always exit successfully, so a third-party outage can never turn the repository red.

## [1.0.0] - 2026-09-10

### Added

A husky `commit-msg` hook that rejects AI attribution trailers
(`Co-Authored-By: Claude`, `Generated with ...`) before they enter the git
history. Prose mentioning Claude is deliberately still allowed, since the
history legitimately discusses Claude hooks and sessions.

Internal ESLint plugin scaffold (`tools/eslint-plugin-kigumi`) with a
RuleTester harness running in the existing unit-test lane. No lint rules are
enabled yet; this is the foundation the upcoming `class`-not-`className`,
listener-cleanup and typed-error rules build on.

`validate:fixture-exclusions` fails the build when `.prettierignore`,
`eslint.config.js` or `tsconfig.tests.json` stops excluding
`tests/fixtures/starter-snapshots`. Those files are recorded CLI output, so a
formatter rewriting them silently invalidates every snapshot diff.

`validate:no-secrets` fails the build when a tracked file contains a
provider-prefixed credential (Chromatic, npm, GitHub, Slack, AWS, OpenAI,
Anthropic, Stripe), an absolute home-directory path, or when a `.env` file is
tracked at all.

It matches on provider prefixes rather than entropy: an entropy scan flags
every hash and minified bundle, and a check that noisy gets switched off.
Placeholders like `your_token_here`, `/Users/you/...` and the existing test
fixtures are deliberately allowed so docs can keep showing the shape of a path
or token.

`validate:doc-links` fails the build when a relative markdown link points at a
path that does not exist.

A relative link is a claim that a file exists, and nothing verified those
claims. `.cursor/SKILLS.md` pointed at six skill files for six months after the
directory holding them was deleted, two skills sent readers to reference docs
that were never written, and three documents still pointed into
`docs/superpowers/`, removed when that workflow was retired.

External URLs, anchors, and links inside code blocks are deliberately not
checked: reaching the network makes the build flaky, and a link in a code
sample is syntax rather than a claim. `tests/fixtures/` is excluded, because a
fixture that links to a missing file is usually the point of the fixture.

`validate:gha-permissions` fails the build when a workflow job that runs
`actions/checkout` declares its own `permissions:` block without a readable
`contents:` scope. Job-level permissions replace the workflow-level ones rather
than merging, so a missing `contents: read` silently breaks checkout.

The Claude PreToolUse hook now denies file edits and commits while the session
is on the default branch, pointing at the worktree workflow CLAUDE.md requires.
Reads are unaffected, and `KIGUMI_ALLOW_MAIN=1` overrides it for the release
flow, which legitimately commits on `main`.

### Changed

First stable release. Kigumi's CLI surface, its `kigumi.config.json` format and
the shape of the components it generates are now covered by semantic versioning:
a breaking change to any of them requires a major bump.

Nothing in this release breaks an existing project. 1.0.0 signals maturity, not
a rewrite. Commands, flags and config keep working as they did in the 0.27 line,
and the version reflects that the surface is settled enough to promise that.

Projects pinned to a 0.x `kigumiVersion` keep working against the 1.x CLI. You
will see a one-time warning suggesting `kigumi upgrade`, which pins the project
forward; nothing is required of you before then.

Point `.changeset/config.json`'s `$schema` at `@changesets/config@4.0.0`, which
is what `@changesets/cli@3.0.2` now resolves. The URL is an editor hint only, so
nothing was broken, but a stale pointer sends editors to the wrong schema.

The repository moved to the `kigumi-ui` organisation.

`package.json`'s `repository` and `bugs` fields, and the repository URL the CLI
prints in its error messages, now point at
`https://github.com/kigumi-ui/kigumi-cli`. The npm package name is unchanged.

Retire the superpowers state-file workflow in favour of the mattpocock-skills
engineering flow. `release-readiness` no longer parses `INITIATIVES.md` or the
test-infra cluster table: those meta-checks were pinned to `v0.20.0`, six minor
versions behind the current release, so they could not fail for a real reason.
The gate suite, changeset count and version-vs-tag comparison are unchanged, and
the report now lands in `.claude/reports/` instead of the repository tree.

The interaction-test lane's story list now lives in one module
(`docs/.storybook-test/interaction-stories.ts`) that both
`.storybook-test/main.ts` and `vitest.storybook.config.ts` derive from, instead
of being typed out by hand in both. `validate:story-lanes` additionally checks
that list against the stories actually tagged `interaction`.

### Fixed

The release changelog no longer collapses multi-line entries into a single
paragraph.

`post-changeset-version.ts` dropped every blank line while bucketing changeset
bodies into categories. Any entry longer than one paragraph came out glued
together, separate entries ran into each other, and a fenced code block lost the
blank line markdown requires on each side. The 1.0.0 release PR failed
`format:check` on exactly that.

Blank lines inside an entry are now preserved and collapsed to one. A blank line
between two single-line bullets is still dropped, so ordinary bullet lists stay
tight rather than rendering with paragraph spacing. The generated output is
asserted against prettier's own markdown formatter in the unit lane, so this
class of failure can no longer reach a release PR.

Migrated the release workflow to `changesets/action` v2.

v2 renamed every input the workflow used (`version`, `publish`, `commit`,
`title`, `createGithubReleases`) and replaced the `GITHUB_TOKEN` env var with an
explicit `github-token` input. GitHub Actions ignores unknown `with:` keys
silently, so the v1-shaped call would not have failed CI. The next release would
have stopped opening the version PR and published unauthenticated.

v2 also dropped the action's own `.npmrc` handling, which is what consumed
`NPM_TOKEN`. Registry auth is now written explicitly before `changeset publish`,
into `$HOME` rather than the workspace so it cannot be swept into the release
commit, and it fails fast with an actionable message when the token is missing
or rejected.

The Storybook interaction lane no longer installs Playwright's system
dependencies, removing a hard dependency on Google's Debian mirror from CI.

`playwright install --with-deps` shells out to apt. When that mirror serves a
corrupted package index the job fails before running any test, which is what
repeatedly blocked the 1.0.0 release PR. Measured on a passing run, 24 of the 33
packages were already present on the runner; the 9 actually installed were fonts
with no bearing on a Latin-only, non-pixel-comparing test lane.

Native DOM events now get their real handler type in generated wrappers,
instead of `CustomEvent`.

Web Awesome's manifest gives each event a pascal-cased `eventName` (`blur`
becomes `BlurEvent`), which reads like a type but names no real DOM interface.
Each generator pattern-matched that string on its own, so they disagreed.
Handler types now come from the event's real DOM name through one shared table.

**React** — `change` is `Event`, `input` and `beforeinput` are `InputEvent`,
`load` and `error` are `Event`. `blur` and `focus` were already correct.

**Vue and Angular** — the same four corrections, plus `blur`, which was
`CustomEvent` and is now `FocusEvent`.

Web Awesome's own `wa-*` events are unchanged: they stay `CustomEvent`.

Your existing files are untouched; nothing changes until you regenerate a
component. When you do, a handler you had typed as `CustomEvent` will no longer
compile. Widening the parameter to the type listed above fixes it, and the new
type is the one the DOM actually delivers.

The Chromatic project token is no longer hardcoded in `docs/package.json`.

The `chromatic` script passed `--project-token=chpt_...` as a literal while the
CI workflow read the same credential from the `CHROMATIC_PROJECT_TOKEN`
repository secret. The workflow treated it as a secret and the local
convenience script did not. The script now relies on the environment variable
the Chromatic CLI already reads, and `docs/.env.example` documents it.

The husky hooks no longer carry an absolute path into the maintainer's home
directory. `post-commit` and `post-checkout` both pinned a `/Users/<name>/...`
interpreter path, which leaked a username to every clone and pointed at a
location that exists on no other machine. The path moves to an untracked
`.husky/.graphify-python`, read with `read` rather than the whitespace-stripping
used elsewhere, because stripping breaks any path containing a space.

Removed the dead `.cursor/SKILLS.md` index and the stale `docs/superpowers/`
references, including one in a `check:mocks` error message that sent developers
to a deleted design doc.

`kigumi init` no longer writes `baseUrl` into your `tsconfig.json`.

TypeScript deprecated `baseUrl` in 6.0 and removed it in 7.0, and
`typescript@latest` is now 7.x. Writing it meant a fresh project's very first
`tsc` run failed on a config Kigumi had generated:

```
error TS5102: Option 'baseUrl' has been removed. Please remove it from your
configuration.
```

The `@/*` path alias resolves relative to the tsconfig without it, so nothing
else changes. A `baseUrl` already present in your own tsconfig is left untouched.

`templates/AGENTS.md` claimed "a single set of 80 React templates" while the
real count was 84. `validate:agents` now checks component-count claims in that
file, which is the one AGENTS.md no validator previously opened.

`kigumi add` no longer refuses to run in projects created before 1.0.0.

The version check treats a differing major as fatal. Every 0.x project pins a
major of 0, so a 1.x CLI hard-failed in all of them with `VersionMismatchError`
before doing any work. Since 1.0.0 marked the surface stable rather than
changing it, that blocked every existing project for a release that broke
nothing.

A 0.x project on a 1.x CLI now warns and proceeds, pointing at
`kigumi upgrade` to pin the project forward. Later major jumps stay fatal.

### Removed

`scripts/state-files.ts`, `scripts/state-staleness.ts` and
`scripts/triage-finding.ts`, along with the `weekly-review` and `triage-finding`
skills; issue tracking moves to GitHub Issues.

`scripts/detemplate.ts`, a one-shot Handlebars migration tool whose own header
said it should be deleted once the migration shipped. No `.hbs` files remain and
handlebars is not a dependency.

`getProToken()` from `src/utils/tier.ts`, a pass-through wrapper around
`detectProToken()` with no callers outside its own tests.

`graphify-out/`, `docs/superpowers/` and `.claude/settings.local.json` are no
longer tracked. All three were already matched by `.gitignore` while remaining in
the index.

`templates/AGENTS.md` no longer ships in the npm tarball.

It is contributor documentation, not runtime input: every path it cites
(`../AGENTS.md`, `.claude/skills/`, `../../typecheck-shims/`) exists in the
repository and not in the package, so in a published install all of its links
dangle. The `files` array now names the three template directories explicitly
rather than all of `templates/`. A negation entry does not work here, because
pnpm ships the file anyway.

## [0.27.2] - 2026-08-23

### Fixed

- **Release flow**: `pnpm version` now bumps the sample `kigumi status --json` payload in `llms.txt` alongside `AGENTS.md`. It only ever synced `AGENTS.md`, so every release produced a release PR whose CI failed on `validate:generated-fresh` check E until someone hand-edited the file. Only the CLI's own version is rewritten; the nested Web Awesome version keeps tracking Web Awesome.
- **validate:generated-fresh**: The Web Awesome half of check E was inert. It read the pin from `pkg.dependencies`, but Web Awesome sits in `devDependencies`, so the version it compared against was always the empty string and its guard could never be true. It now reads both blocks and catches a drifting Web Awesome version in `llms.txt`.

## [0.27.1] - 2026-08-23

### Added

- **validate:wa-pins**: A new check that holds every location naming a Web Awesome version to the same exact version, and enforces the upgrade-path invariant that the newest `VERSION_MAP` entry matches `DEFAULT_WEBAWESOME_VERSION`. That invariant was previously unenforced: `kigumi upgrade` installs whatever the newest map entry names, so bumping Web Awesome without adding an entry made upgrade hand users an older Web Awesome than the CLI ships, with nothing failing. The check also rejects range syntax, since a Kigumi release targets one specific Web Awesome version and must never auto-float. It runs in `validate:all`, in CI as its own step, in the release-readiness gates, and in the stop hook whenever a file naming a version changes.

### Changed

- **validate:parity**: Angular is now checked alongside React and Vue. It had been excluded since the script was written, so Angular metadata was never verified in either direction; it turned out to be complete. Orphan counts are now tracked per framework rather than collapsing everything that is not React into a Vue tally.
- **registry**: The four `files.vue` paths that used a nested `components/<Name>/<Name>.vue` shape now use the flat `components/<Name>.vue` form their React and Angular siblings already used.
- **validate:changes**: The anti-pattern matcher moved into a pure, exported `scanAntiPatterns()` function covered by table tests, so a rule that stops matching fails a test instead of reporting success. The script now also carries an import guard, which is what makes it testable at all, and scans `.tsx` alongside `.ts`.

### Fixed

- **Agent skill references**: The generated `*-api-surface.md` files documented Web Awesome CSS part and attribute names incorrectly. They were run through Prettier, which reads `_` as emphasis syntax and rewrote the identifiers it found: `eyedropper-button__base` was stored as `eyedropper-button**base`, and `target="_blank"` as `target="\_blank"`. Agents copy these names verbatim into user code, so the reference was actively misleading. The files are now compared and committed as the generator emits them, and are excluded from Prettier so nothing re-mangles them.
- **validate:generated-fresh**: Check A could not pass on a checkout with a Web Awesome Pro CEM, because it compared Prettier-rewritten markdown against raw generator output. It now passes, and catches a re-introduced mangling.
- **CI**: Five validators now gate pull requests. `validate:changes`, `validate:stories`, `validate:parity`, `validate:agents` and `validate:cem-sync` ran only via `pnpm validate:all` or inside a local Claude session, so a human-authored PR bypassed them entirely. Each is now its own named step in the quality job, so a failure points at the check that failed.
- **tests/AGENTS.md**: Restored the missing `theme-install-local-source.test.ts` entry. Its absence made `validate:agents` fail on a clean tree, which is why the check could not be wired into CI before now.
- **llms.txt**: The sample `kigumi status --json` payload claimed version 0.26.0 against a 0.27.0 package.
- **validate:parity**: The check can now fail. Both finding types were hardcoded to `warning` while the pass/fail predicate only looked for `error`, so the script reported success no matter what it found, including the 57 real gaps it had been listing for months. Missing `files` entries and orphaned template directories are now errors.
- **registry**: Backfilled the 57 missing `files.vue` entries, so every component declares the frameworks it actually ships templates for. Each path was verified against the template file on disk.
- **validate:changes**: The script's header no longer advertises a `--fix` flag it never implemented, and its check list now matches what actually runs.

### Removed

- **validate:changes**: Dropped the `class`/`className` anti-pattern. Its regex required the `<wa-` tag to appear after the attribute, so it matched nothing for months; catching the real case (multi-line JSX) needs an AST rule rather than a line regex.
- **validate:changes**: Dropped `checkTierLogic()`, an empty function that still ran on every invocation and still appeared in the script's documented check list, reading as coverage that did not exist.

## [0.27.0] - 2026-08-18

### Added

- **New Web Awesome Pro components: Video, VideoPlaylist, DatePicker, DateInput.** Video (`wa-video`) is a video player with `none`/`standard`/`full` control presets, poster, captions, timeline thumbnails, and playback methods (`play`, `pause`, `seek`, `setVolume`, `requestFullscreen`, and more). VideoPlaylist (`wa-video-playlist`) groups `<Video>` elements into a playlist with `next()`/`previous()`/`goTo()` navigation and a `wa-video-change` event. DatePicker (`wa-date-picker`) is an inline calendar for single or range date selection with min/max, disabled dates, week numbers, and locale support. DateInput (`wa-date-input`) is a form-associated segmented date field with an optional popup calendar, validation, and clear button. All four are Pro-tier and require a Web Awesome Pro license.

### Changed

- **Web Awesome Pro documentation text is no longer bundled.** Pro is commercial software whose license does not permit passing its assets to people without a license, so the descriptions extracted from it are gone from the component metadata and type-check shims. Names, types and signatures stay, and the generated wrappers still compile identically. Pro licensees see the real descriptions from the package itself. Free-tier components keep their full documentation, and the attribution the Web Awesome license asks for now ships in `NOTICE`.

### Fixed

- **`diff` and `update` no longer skip community components silently.** Components installed from a community registry have no built-in template to compare against, so both commands dropped them from the scan and then reported "all components are up to date". They are now listed explicitly, with the registry they came from and what to do about them.
- **`llms.txt` reports the current versions.** The sample `kigumi status --json` payload still quoted kigumi 0.13.0 and Web Awesome 3.3.1, four minor releases behind. Corrected, and the version claims are now checked against `package.json` by `validate:generated-fresh` so they cannot drift again.
- **Registry cache keys now include the branch.** Two branches of the same registry repository shared one cache directory, so fetching from `owner/repo` and from `owner/repo/tree/staging` would overwrite each other's cached files. Each branch now caches independently.
- **Cached registry files now expire.** The one-hour cache lifetime was only checked on a code path the CLI does not use, so a component file downloaded from a community registry was served from disk indefinitely and `kigumi add --from` kept installing a stale copy. Cached files older than the lifetime are refetched.
- **`theme install` accepts local registry paths.** `kigumi theme install <name> --from ../sibling-repo` failed with "Only GitHub URLs are supported" even though `kigumi add --from ../sibling-repo` has always accepted local paths. Theme installs now use the same source parser as component installs, so relative paths, absolute paths, and `~` paths all work.

### Removed

- **Removed the inert `--no-types` flag from `kigumi add`.** The flag was accepted but never read: TypeScript output has always been controlled by the `typescript` field in `kigumi.config.json`, which `kigumi init` sets from your project. Passing `--no-types` silently did nothing, so it is gone rather than left as a promise the CLI does not keep.

## [0.26.0] - 2026-07-02

### Added

- **New Web Awesome 3.10.0 component: RandomContent.** A Free-tier display helper that randomly selects and shows one or more of its child elements, with `items`, `mode` (`random` / `unique` / `sequence`), `autoplay`, `autoplay-interval`, and `animation` (`fade` variants) props, a `wa-content-change` event, and an imperative `randomize()` method. Ships React, Vue, and Angular wrappers plus a docs-site wrapper and Storybook story. Note: Web Awesome currently marks the component as experimental, so its upstream API may still change; the exact version pin keeps installs stable.
- **Icon gains a `canvas` prop** (`fixed` / `auto` / `square` / `roomy`) for controlling how the icon is sized within its canvas, and Font Awesome 7.3.0 support with new Pro icon families (mosaic, pixel, vellum, slab-duo, slab-press-duo) and additional animation custom properties.

### Changed

- **Web Awesome upgraded from 3.9.0 to 3.10.0.** A non-breaking minor for existing components. The dependency stays exact-pinned for both the free `@awesome.me/webawesome` and Pro `@awesome.me/webawesome-pro` packages, and `kigumi doctor` now flags `3.9.0` projects as upgradable.
- **Icon `auto-width` is deprecated** upstream in favor of `canvas="auto"`. The prop keeps working, but the wrappers now mark it `@deprecated`; migrate to `canvas="auto"`.

## [0.25.0] - 2026-07-01

### Added

- **New Web Awesome 3.9.0 component: CheckboxGroup.** A Free-tier form control that labels and groups a set of checkboxes so they share hint text and validation, with `label`, `hint`, `orientation` (`horizontal` / `vertical`), `size`, `required`, and the SSR-only `with-label` / `with-hint` flags. Ships React, Vue, and Angular wrappers plus a docs-site wrapper and Storybook story.
- **Tree gains a `leaf-multiple` selection mode.** `<Tree selection="leaf-multiple">` lets multiple leaf nodes be selected while parent nodes only expand and collapse.

### Changed

- **Web Awesome upgraded from 3.8.0 to 3.9.0.** A non-breaking minor for existing components. The dependency stays exact-pinned for both the free `@awesome.me/webawesome` and Pro `@awesome.me/webawesome-pro` packages, and `kigumi doctor` now flags `3.8.0` projects as upgradable.
- **Transition tokens synced onto component defaults.** Following Web Awesome 3.9.0, the `--show-duration` / `--hide-duration` / `--easing` CSS custom properties on AccordionItem and TimeInput now default to the shared transition tokens (`var(--wa-transition-normal)`, `var(--wa-transition-fast)`, `var(--wa-transition-easing)`) instead of hard-coded literals, so they respond to theme-level transition tokens.

### Removed

- **`--wa-accordion-divider-color` removed from AccordionItem** (Web Awesome 3.9.0 dropped it due to improper scope). The AccordionItem docs no longer list it; theme accordion dividers via surrounding surface tokens instead.

## [0.24.0] - 2026-07-01

### Added

- **Four new Web Awesome 3.8.0 components**: Accordion, AccordionItem, TimeInput, and KnownDate. All are Free tier and ship React, Vue, and Angular wrappers plus docs-site wrappers and Storybook stories.
  - **Accordion / AccordionItem** group related disclosure panels with `mode` (`single`, `single-collapsible`, `multiple`), `appearance`, `icon-placement`, and `heading-level` controls, and expose `expandAll()` / `collapseAll()`.
  - **TimeInput** is a form control for a time of day, with `with-clear`, `with-now`, `hour-format`, `step`, and a `min`/`max` range.
  - **KnownDate** is a form control for a calendar date the user already knows, with `locale` and a `min`/`max` range.
- **New text utility classes documented** on the Typography foundations page: case transforms (`wa-text-uppercase`, `wa-text-lowercase`, `wa-text-capitalize`), alignment (`wa-text-start`, `wa-text-center`, `wa-text-end`, `wa-text-justify`), wrapping (`wa-text-wrap`, `wa-text-nowrap`, `wa-text-balance`, `wa-text-pretty`), and the `wa-prose` long-form content utility.

### Changed

- **Web Awesome upgraded from 3.7.0 to 3.8.0.** A non-breaking minor for existing components (zero registry prop-value drift). The dependency stays exact-pinned for both the free `@awesome.me/webawesome` and Pro `@awesome.me/webawesome-pro` packages, and `kigumi doctor` now flags `3.7.0` projects as upgradable.
- **Transition tokens synced onto component defaults.** Following Web Awesome 3.8.0, the `--show-duration` / `--hide-duration` CSS custom properties on Combobox, Details, Dialog, Drawer, Popover, Popup, Select, ToastItem, and TreeItem now default to the shared transition tokens (`var(--wa-transition-normal)` or `var(--wa-transition-fast)`, per component) instead of hard-coded millisecond literals, so they respond to theme-level transition tokens.
- **Drawer `light-dismiss` now defaults to `false`** (Web Awesome 3.8.0). A drawer no longer closes on an outside click unless you opt in with `light-dismiss`.

### Note

- Web Awesome 3.8.0 also revises a few internal behaviors that need no Kigumi code change: the textarea disabled state now matches the input styling, and form controls submit empty strings instead of `null` for empty values.

## [0.23.0] - 2026-06-27

### Changed

- **Web Awesome**: Upgraded the pinned Web Awesome version from 3.6.0 to 3.7.0. Kigumi 0.23.0 now installs Web Awesome 3.7.0 for all frameworks (React, Vue, Angular, Next.js). No breaking changes for existing components; component metadata, skill references, and templates were regenerated against the 3.7.0 custom-elements manifest.

## [0.22.0] - 2026-06-25

### Added

- **XS/XL and short-form sizes for form controls.** The 18 form controls that expose a `size` prop (Button, Callout, Checkbox, ColorPicker, Combobox, Dropdown, FileInput, Input, NumberInput, Radio, RadioGroup, Rating, Select, Slider, Switch, Tag, Textarea, ToastItem) now accept `xs`, `s`, `m`, `l`, and `xl` in addition to `small`, `medium`, and `large`, mirroring Web Awesome 3.6.0. `medium` remains the default.
- **`onBeforeinput` event on NumberInput.** Forwards Web Awesome 3.6.0's new `beforeinput` event; it can be cancelled with `event.preventDefault()` to block the value change.
- **Enum prop-value drift detection in `validate:cem-sync`.** The gate now diffs each registry enum `prop.values` against the live `custom-elements.json` attribute type (which the generated metadata does not carry). Registry values Web Awesome no longer accepts fail the build; newly-added Web Awesome values not yet surfaced are reported as warnings — closing the gap that let the 3.6.0 size widening pass silently.

### Changed

- **`wa-dropdown-item` `variant` corrected to match Web Awesome.** The accepted values are now `default` and `danger` (default `default`); the previously advertised `neutral` was never accepted by Web Awesome and has been removed.
- **`wa-scroller` `orientation` corrected to match Web Awesome.** The accepted values are now `horizontal` and `vertical` (default `horizontal`); the previously advertised `both` was never accepted by Web Awesome and has been removed.
- **Web Awesome upgraded from 3.5.0 to 3.6.0.** A non-breaking minor: no components were added or removed. The dependency is exact-pinned (free `@awesome.me/webawesome` and Pro `@awesome.me/webawesome-pro`), and `kigumi doctor` now flags `3.5.0` projects as upgradable.

### Fixed

- **CEM resolution now honours the pinned Web Awesome version.** `scripts/find-cem.ts` (and the duplicate resolver in `scripts/generate-skill-references.ts`) selected the highest `@awesome.me/webawesome-pro` version present in the pnpm store rather than the version pinned in `docs/package.json`. A stale higher version left in the store could silently contaminate generated metadata. Resolution now matches the pinned version exactly and only falls back to highest-wins when no pin is resolvable.
- **The `validate:cem-sync` drift guard now enforces the two reconciled enums.** With `dropdown-item.variant` and `scroller.orientation` corrected, their entries were removed from `REGISTRY_VALUE_ALLOWLIST`, so any future regression on these values fails the build instead of being downgraded to a warning.

## [0.21.0] - 2026-06-21

### Added

- **`kigumi brand` and `kigumi palette` accept `--yes` (F-148).** They were the only mutating commands without the flag, so a scripted `kigumi brand red --yes` failed with "unknown option '--yes'" while `init` / `add` / `update` / `upgrade` accepted it. With no positional argument, `--yes` keeps the current value without prompting; an explicit argument still wins.
- **`kigumi list` badges Pro components on Pro tier (F-149).** Every component previously rendered identically on Pro tier, so a Pro user could not tell which ones require Pro. Pro components now carry a `[Pro]` badge. Free tier is unchanged (dimmed `(Pro)` prefix), and Free components are never badged.

## [0.20.0] - 2026-06-19

### Added

- **`pnpm generate:react` / `pnpm generate:vue` / `pnpm generate:angular` / `pnpm generate:templates`** package.json scripts, mirroring the existing `generate:metadata` / `generate:skill-refs` pattern. Run after editing a generator script or `src/utils/component-metadata.ts` to regenerate the `templates/<framework>/**` tree.
- **Snapshot-pinned unit tests** for `scripts/generate-{react,vue,angular}-templates.ts` and `scripts/post-changeset-version.ts` (34 tests, 18 external snapshots), bringing all four scripts into the unit-only coverage gate at ≥70% per file (F-125, original cluster P phase 4 scope).
- ### Added
- **Cross-framework conversion**: New `--cross-framework` flag on `kigumi add` lets a project consume components from a community registry that targets a different framework. Source-framework files are staged into `.kigumi/foreign/<slug>/` (with `_meta.json` recording source/target framework and registry provenance) for an agent-driven conversion.
- **Local filesystem registries**: `kigumi registry connect` and `kigumi add --from` now accept absolute or relative filesystem paths in addition to GitHub URLs, via a new `RegistrySource` discriminated union (`GitHubRegistrySource | LocalRegistrySource`). Local sources skip the `~/.kigumi/cache` layer.
- **kigumi-cross-framework skill**: New end-user skill at `.claude/skills/kigumi-cross-framework/` that translates Kigumi components between React, Vue, and Angular. Reads `_meta.json`, loads the matching `kigumi-{target}` skill plus any relevant `kigumi-compose-*` skill via the Skill tool, applies state/effect/event/control-flow mappings, and writes the converted file. Published to `kigumi.style/.well-known/skills/`.
- **Foreign-files staging**: New `src/utils/foreign-files-staging.ts` helper writes the staged source files plus `_meta.json` and returns the canonical hand-off prompt. `.kigumi/foreign/` is seeded into the gitignore template.

### Changed

- **Angular: native event types now flow through `@Output()` declarations (F-139).** Wrappers previously emitted `EventEmitter<CustomEvent>` for every event because two latent bugs in `scripts/generate-angular-templates.ts` (`getEvents`/`getMethods` reading `e.type?.text` against a flat-string metadata shape, hidden by an OR-fallback) made every type fall back to `unknown`/`CustomEvent`. After the fix and a full template regeneration, native events emit their precise type, e.g. Button's `focusEvent` is now `EventEmitter<FocusEvent>`. WA-specific event types (`BlurEvent`, `WaInvalidEvent`, etc.) still fall back to `CustomEvent`; tracked as F-141 for a follow-up.
- **Angular: method parameters now have real types (F-139, F-140).** Wrappers previously declared every method parameter as `unknown` and cast the host element with `(p: unknown) => void`. After the fix they emit precise types from the CEM (e.g. `focus(options?: FocusOptions)`, `setCustomValidity(message?: string)`, `formStateRestoreCallback(state?: string | File | FormData | null, reason?: 'autocomplete' | 'restore')`). Bare-identifier non-builtin types (currently `ToastCreateOptions`) get a named `import type` from the WA module. A second latent bug in the cast-signature parser (naive `.split(':')` against types containing colons) was fixed by refactoring `MethodInfo` to carry structured `parameters: Array<{name, type}>`.
- **`kigumi registry connect`**: Framework mismatch is now downgraded from a hard error to a warning so consumers can connect a foreign-framework registry first and later use `--cross-framework` to fetch from it.
- **`FrameworkMismatchError`**: Now lists `--cross-framework` as a fourth resolution path in its suggestion bullets.
- ### Added
- **Next.js support — App Router and Pages Router, with or without `src/`.** `kigumi init` now detects any Next.js project (via `next` in `package.json` or a `next.config.*` file) and adapts the scaffold:
  - **Router-aware**: App Router projects get an `app/providers.tsx` (or `src/app/providers.tsx`) `KigumiProvider` client module so root layout can stay a Server Component. Pages Router projects get a clear post-install instruction for wiring `pages/_app.tsx` manually — Kigumi does not modify user-owned files.
  - **Pages Router CSS policy handled automatically**: Next's Pages Router forbids global CSS imports outside `pages/_app.tsx`. Kigumi detects this at generation time and (a) omits `import '@/styles/layers.css';` from `lib/kigumi.ts` and (b) strips the per-component `import './<Name>.css';` line from each generated wrapper. Users add `layers.css` + `theme.css` + `@/lib/kigumi` directly to `_app.tsx` per the post-install instructions.
  - **Layout-aware**: projects with `src/` get the traditional `src/components/ui` / `src/lib` / `src/styles` layout; projects without `src/` (e.g. `create-next-app` without `--src-dir`) get the parallel `components/ui` / `lib` / `styles` layout so the default `@/*` tsconfig alias resolves without edits.
  - **Generator flow**: skips `vite.config.ts` / `vite-env.d.ts` writes, emits a sibling `web-awesome.d.ts` without the `vite/client` reference, and falls back to `tsconfig.json` for path-alias configuration when `tsconfig.app.json` is absent.
- **`'use client'` directive injection.** Generated React components and `src/lib/kigumi.ts` are emitted with a leading `'use client';` directive when a Next.js project is detected. Non-Next React projects are unaffected.
- **`.kigumi/cache/` added to the generated `.gitignore`.** The registry cache is transient and should not be committed. `.kigumi/snapshots/` stays tracked because `kigumi update`'s three-way merge depends on it.
- **React templates now emit `suppressHydrationWarning` on the underlying `<wa-*>` element.** Lit-based Web Awesome components reflect default attributes (e.g., `appearance="outlined"`, `library="default"`) to the DOM during `connectedCallback`, causing React hydration mismatch warnings on Next.js / any SSR setup. `suppressHydrationWarning` is the documented React API for elements whose attributes mutate after hydration via a runtime — it suppresses only the host element (children are still hydration-checked), and it is a no-op in non-SSR contexts, so Vite-React SPAs see no change.
- **Next.js is treated as a React variant**, not a separate `framework` enum value. `config.framework` stays `'react'`; the Next-specific branches read `isNextProject(cwd)`, `detectNextRouter(cwd)`, and `detectSourceLayout(cwd)` at generation time, so the existing 74 React component templates are reused as-is for both routers and both layouts.
- ### Changed
- **Tree-shakeable WA component imports**: Generated wrappers now load their Web Awesome JS via a mount-triggered dynamic `import()` instead of a top-level side-effect import. Each component becomes its own async chunk, so bundlers (Webpack, Rollup, Vite, Turbopack) can drop unused components from route bundles. First visit to a route that uses a component pays one async fetch per new component; WA's `:not(:defined) { visibility: hidden }` covers the brief gap before registration. Applies to React (.tsx + .jsx), Vue (.vue TS + JS), and Angular wrappers. Run `kigumi update` to regenerate existing wrappers.
- **`kigumi doctor` advisory**: For React+TS projects, `doctor` now flags any remaining `src/types/web-awesome.d.ts` and tells the user to delete it. The file is never auto-removed so hand edits survive.
- **Troubleshooting doc**: "TypeScript errors on wa-\* elements" entry now points to `vite-env.d.ts` / `web-awesome.d.ts` and suggests running `kigumi doctor` to find stale legacy files.
- **Tier and Next-project context are now detected once per command and threaded through downstream helpers.** Previously `detectTier` / `detectTierSync` was called 19 times across 13 files (including redundant calls inside `handleExistingConfig` and both `buildConfigNonInteractive` / `buildConfigInteractive`), and `isNextProject` / `detectNextRouter` were called once per component inside `generateComponent` and `regenerateKigumiSetup`. The init command now resolves tier in `validateAndPrepare` and passes it via `InitContext.initialTier` to `handleExistingConfig`, the config builders, and the post-build `newTier` derivation. The add and update commands resolve tier plus `isNext` / `nextRouter` once at the command entry and forward them through `ComponentInstaller` / `processComponent` into `generateComponent`. `generateComponent` and `regenerateKigumiSetup` keep their internal detection as a fallback for callers without command context (tests, framework plugins). `config-builder.ts` also switched from `detectTierSync` to `await detectTier` to stop blocking the event loop in already-async code. Net effect: `kigumi init` drops from 4 `detectTier` calls to 1, and `kigumi update` / `kigumi add --all` collapse per-component next-context probes from O(N × 10) to O(10). (F-012, F-015, F-016, F-039)
- ### Removed
- **Vestigial schema surface (F-060/061/064).** Three dead fields/exports dropped from the public config schema. `webAwesome.cdnUrl` (no runtime reader, intended for an unshipped CDN-install mode) is gone. `validatePartialConfig` (zero callers in `src/`, duplicated `validateConfig`'s error formatting) is deleted with its 5-test describe block. `config.aliases` (a 3-key map persisted by `init` and preserved on update, but read at runtime in exactly one place that did string-match-and-fallback gymnastics on the same value) is removed; `resolveImportBase` now returns `toKigumiAlias(config.componentsDir)` directly — same behavior with one less knob to drift. Configs carrying any of these fields lose them silently (Zod strips unknown keys); follow-up F-067 will surface that loudly via `.strict()`.
- **`getConfig()` JSDoc and module header (F-063).** Removed the misleading "cached" descriptor — there is no caching anywhere in `src/utils/config.ts`; every call constructs a fresh cosmiconfig explorer. Wording now reflects the actual behavior: resolved configuration with defaults applied. F-033's one-call-per-command invariant makes runtime caching unnecessary.
- **`tierSchema` relocation (F-066).** Moved `tierSchema` and `type Tier` out of `src/schemas/config.ts` (which explicitly disclaims tier as a config field — "tier is NOT stored in config") and into `src/utils/tier.ts` next to `detectTier()` and `detectTierSync()`. Single source of truth: the Zod schema defines the type, runtime utilities live alongside it. Importers in `src/schemas/options.ts` updated; barrel re-export removed from `src/schemas/index.ts`.
- ### Changed
- **`pnpm build` no longer duplicates `templates/` into `dist/` (F-042).** The runtime always read templates from package root via `findPackageRoot`; the `dist/templates/` and `dist/llms.txt` copies emitted by `scripts/post-build.ts` were dead weight that bloated every install by ~5 MB. `scripts/post-build.ts` is removed and the `build` script is now plain `tsup`.
- **`tsup.config.ts` is now a single config with an entry map (F-043).** Replaces the previous two-config array whose order was load-bearing: only the first config had `clean: true`, so swapping the entries silently wiped the prior build. The new config emits `dist/index.js`, `dist/index.d.ts`, and `dist/bin.js` with the shebang preserved. tsup additionally emits content-hashed `chunk-*.js` / `install-*.js` helpers alongside the entries because both share imports; they ship together in the tarball (which still drops by ~5 MB net thanks to F-042).
- **Theme sub-commands route all user-facing output through `getOutput()`.** `theme list`, `theme show`, and `theme set` previously called `@clack/prompts` directly (`p.intro`, `p.note`, `p.outro`, `p.spinner`), bypassing the output abstraction used by other commands. (F-085)
- **Lazy `await import('../utils/tier.js')` calls converted to static imports** in `theme.ts`, `palette.ts`, `theme/list.ts`, and `theme/set.ts`. (F-086)
- ### Changed
- **`kigumi palette`, `brand`, `theme`, `theme install`, `theme set`, `registry connect`, `registry remove`, and `registry list` now load `kigumi.config.json` exactly once per invocation.** Each of these eight command entry points called `loadConfig()` and then `getConfig()`, but `getConfig()` internally calls `loadConfig()` — so every command ran two cosmiconfig searches for the same file. The redundant direct call has been removed across all eight; resolved config and pre-flight check behavior are unchanged. Internal cleanup with no user-visible change other than a marginally faster start. Mirrors the earlier `kigumi add` fix.
- ### Fixed
- **`getConfig()` now deep-merges nested config objects with defaults.** Previously a shallow spread (`{ ...DEFAULT_CONFIG, ...userConfig }`) caused partial `theme`, `webAwesome`, or `aliases` config in `kigumi.config.json` to silently lose default values. A user config with `{ theme: { selected: "awesome" } }` lost `palette` and `brandColor` defaults; a user config with partial `aliases` lost the other default entries. `getConfig()` now delegates to `mergeWithDefaults()`, which deep-merges these nested objects and additionally validates the result against the Zod schema -- surfacing invalid configs that previously passed silently. Unknown top-level properties not declared in the schema are now stripped from the resolved config.
- **`kigumi init` now preserves `installedComponents` on re-init.** `preservePersistentFields()` in `config-builder.ts` used `existingConfig.installedComponents?.length` to guard the copy, but `installedComponents` is a `Record<string, InstalledComponent>` per the schema, not an array -- so `.length` was always `undefined` and the field was silently dropped. Non-empty records are now correctly carried over, matching the existing `installedThemes` pattern.
- ### Fixed
- **Test infrastructure: e2e smoke-test tier isolation.** The Free-tier smoke test in `tests/e2e/smoke.test.ts` did not clear `WEBAWESOME_NPM_TOKEN` or `KIGUMI_SKIP_GLOBAL_NPMRC` for the `kigumi init` / `kigumi add` subprocesses, so a developer running the suite locally with a Pro token configured globally would see `kigumi init` resolve to `@awesome.me/webawesome-pro` and the `dependencies['@awesome.me/webawesome']` assertion fail. CI runners have neither the token nor a global npmrc, so the failure was local-only. Adds a `FREE_TIER_ENV` constant (mirrors the integration-test helper) and threads it through every `kigumi` execa call in the file, including the Idempotency block.
- Fix React fallback test template to query the `<wa-*>` element by tag name and assert on `.className`, matching the canonical pattern from dedicated `.test.tsx.hbs` templates. Previously the fallback emitted `container.querySelector('.custom-class')` with `.toBeInTheDocument()`, which would pass incidentally even if the class landed on a wrapper element. Affects only new components installed without a dedicated test template; all 74 shipped components have dedicated templates and are unaffected.
- ### Fixed
- **Free-tier projects can no longer select Pro palettes.** `TIER_RESTRICTIONS.palettes.free` incorrectly listed all 9 palettes, so `kigumi palette elegant` (or any of the other Pro palettes) on a free-tier project would write the palette to `kigumi.config.json` even though the Pro CSS was never loaded, so the runtime silently fell back to the default palette and the config was a lie. Free projects now see only `default`, `bright`, and `shoelace`, matching the Web Awesome free tier. Existing free-tier configs with a Pro palette value are silently reset to `default` on the next `kigumi init --force` via the pre-existing fallback path. (F-013)
- **`PALETTE_OPTIONS` carries `pro: true` markers and a new `getPaletteOptionsForTier(tier)` helper**, matching the existing `THEME_OPTIONS` / `getThemeOptionsForTier(tier)` pattern. Internal utility; no surface change for generated projects.
- ### Fixed
- **Next.js Pages Router + Webpack: WA theme CSS variables now apply at `:root` (F-038).** Pages Router's CSS pipeline (`next-css-loader` + `postcss-import`) drops the whole `@import … layer(…)` line when it inlines the chain, so the theme stylesheet (`default.css`) never entered the bundle. `--wa-color-brand-*`, `--wa-font-family-*`, and palette role tokens ended up empty at `:root`; components rendered with fallback appearance even though they upgraded correctly. `layers.css` now emits plain `@import` statements on Pages Router, which Webpack accepts. The `@layer base, theme;` declaration still emits so any named-layer authoring the user adds keeps `base < theme` order; the WA imports themselves land as unlayered styles, which outrank named layers via cascade semantics. App Router (Turbopack) and Vite are unchanged, they preserve the qualifier. The 0.20 "Known limitation" callout and manual `_app.tsx` workaround in the Upgrading guide are removed.
- ### Fixed
- **CSS scaffolds now include parts and custom-properties for 64 of 74 components** (previously only 7). `scripts/css-metadata.ts` is now derived from Web Awesome's `custom-elements.json` on every `pnpm generate:metadata` instead of being hand-maintained, so generated `.css` files for React, Vue, and Angular ship with the accurate `::part()` and `--wa-*` reference block as comments. (F-041)
- **Stale Shoelace-era part names are fixed.** The hand-maintained entries referenced pre-WA-3.x part names (e.g. Button `prefix`/`suffix`) and leaked global theme tokens (`--wa-spacing-*`) into per-component scaffolds. Both are replaced by the authoritative CEM data (`start`/`end` for Button; no global tokens). (F-041)
- **Angular CSS scaffolds now contain their parts and custom-properties.** The Angular generator's lookup used the PascalCase `component.name` against the kebab-case `CSS_METADATA` map, silently dropping the comment block from every `*.component.css` file. The Angular generator now also emits the custom-properties section (with `(default: ...)` suffix where CEM declares one), matching the React and Vue output. (F-053)
- **`validateCSSMetadataCoverage` removed from `scripts/validate-registry.ts`.** The warning was there to surface hand-maintained gaps; with CEM-derived data, "missing from map" now means "no CSS styling surface" (utility components like `wa-animation`, `wa-format-*`, `wa-*-observer`) and is expected. The validator is silent where it used to emit 67 warnings.
- **`pnpm generate:metadata` formats its output through prettier.** `JSON.stringify` emits raw double-quoted output, so the script's previous write path drifted against the committed prettier-formatted files on every re-run. Regeneration is now idempotent.
- Fix React 19 ref-typing errors in all 75 React templates by switching to a callback-ref pattern with WaXxx class type imports. Pro shim hardened from unknown stubs to accurate class declarations with method signatures (combobox, toast, file-input, number-input). Side-effect corrections: removed private show/requestClose methods from Dialog/Drawer ref interface (use the open attribute instead) and static getMarked/updateAll from Markdown ref interface. (F-072)
- Generated React TypeScript test stubs now emit three `it` blocks per component (renders / className passthrough / required-attribute reflection) with realistic placeholder values, matching the quality of the hand-maintained `.test.jsx` variants.
- ### Fixed
- **Multi-word components (e.g. `ButtonGroup`, `TreeItem`, `ColorPicker`) are now correctly resolved by `kigumi diff` and `kigumi update`.** The `resolveComponents` scan branch used `name.toLowerCase()` to build registry keys, which produced `buttongroup` instead of `button-group` and silently skipped ~25 of 74 components — `diff` and `update` would simply not see them. The explicit-name branch normalised user input with a naive `charAt(0).toUpperCase()`, turning `button-group` into `Button-group` and breaking the downstream snapshot/config lookups. Both branches now go through a new `normalizeComponentName(input)` helper in `src/utils/registry.ts` that returns the registry's canonical `component.name` (so casing is always taken from the registry, never reconstructed from the kebab form), or `null` for unknown inputs. The two `processComponent` / `diffComponent` lookups use `toKebabCase` to defend against PascalCase inputs as well. (F-018)
- **Angular test-template lookup now uses kebab-case filenames on every filesystem.** `generateComponentTestContent` looked for `ButtonGroup.component.spec.ts.hbs` while the real template files are `button-group.component.spec.ts.hbs`. On case-insensitive macOS the lookup coincidentally succeeded; on case-sensitive Linux CI it fell through to the inline fallback generator, producing different tests per OS. The lookup now mirrors the Angular-aware branch already used for component and CSS template lookups. (F-025)
- ### Fixed
- **`post-changeset-version.ts` now bumps the AGENTS.md version marker in lockstep with `package.json` (F-145).** The post-`changeset version` processor reformatted CHANGELOG.md but left the `**Version**:` line in AGENTS.md pointing at the previous release. `validate-agents` requires that marker to equal `package.json`, so `validate:all` failed on every version bump until someone edited AGENTS.md by hand. The processor now rewrites the marker to the freshly-bumped version in the same step, keeping the release gate green without manual intervention. (F-145)
- ### Added
- **`kigumi add` warns when a component's registered dependencies are not installed.** Adding `select` without `option`, `carousel` without `carousel-item`, etc. used to render a visually broken component with no signal at install time. The installer now walks `component.dependencies` before the install loop and emits a single warning per requested component listing any missing deps, along with the exact `kigumi add …` command to fix them. The warning is informational only — the install proceeds and the dependencies are never auto-added, matching the CLI's "explicit user action" philosophy. Suppressed on re-runs where the parent is already installed. (F-020)
- **`pnpm validate:registry` now flags components without a `CSS_METADATA` entry in `scripts/css-metadata.ts`.** Missing entries cause the build-time template generators to emit `.css.hbs` templates without parts / custom-property comments. The check emits warnings (not errors) so adding a new component upstream does not block validation — the gap simply becomes visible. (F-023)
- **Registry data model cleaned up.** `ComponentDefinition` no longer carries optional `events?/slots?/methods?` fields — those lived only in `src/utils/registry/types.ts` as dead decoration and were never read at runtime. Events, slots, and methods are produced by `scripts/parse-custom-elements.ts` into `src/utils/component-metadata.ts` and consumed there by the build-time template generators. `validate:cem-sync` now only checks key coverage between the registry and CEM instead of chasing 130+ false-positive drift warnings against the partial registry fields. (F-019)
- ### Fixed
- **Error messages now reference the current env var and config file names.** The `TokenRequiredError`, `TierRestrictionError`, `ProComponentRequiredError`, `ProThemeRequiredError`, and `AuthenticationError` (Web Awesome branch) suggestion steps previously referenced the old env var `WA_TOKEN`; they now use `WEBAWESOME_NPM_TOKEN`. The same classes, along with `ConfigNotFoundError`, `ConfigFieldMissingError`, `ConfigFieldInvalidError`, the `kigumi theme set` spinner, and the docs-site troubleshooting page, previously referenced the old config filename `kigumi-components.json`; they now use `kigumi.config.json`. `TokenRequiredError.context.checked` now lists all three detection sources in priority order (`process.env.WEBAWESOME_NPM_TOKEN` → `~/.npmrc` → `.env`) to match `src/utils/token.ts`. Users who copy token-setup steps from error output will set the correct env var and look for the correct config file. (F-008, F-034, F-035, F-036)
- ### Changed
- **Tightened registry validation (`scripts/validate-registry.ts`).** Two author-time checks that previously let invalid data slip through are now strict:
  - `validateTagName` now requires exact equality between the registry key (normalised to kebab-case) and the tag name without its `wa-` prefix. Previously a substring check allowed a key like `input` to silently pass against `wa-number-input`. (F-021)
  - A new `validateProps` pass inspects each entry in `component.props`: the `name` must be non-empty, the `type` must be one of `string | boolean | number`, `values` (when declared) must be an array, and a declared `default` must be one of the declared `values`. Previously only `Array.isArray(component.props)` was checked, so malformed prop definitions could reach the template layer. (F-022)
    Current registry data already conforms, so `pnpm validate:registry` continues to pass. The validator functions are now exported and `main()` is guarded so they can be unit-tested in isolation (mirrors `validate-cem-sync.ts` / `validate-parity.ts`).
- ### Fixed
- **Vue wrappers no longer forward `false` boolean props to the underlying `<wa-*>` element.** Vue's runtime boolean-prop coercion materialized absent optional `Boolean` props as `false`, which the previous `definedProps` filter (which dropped only `undefined`) let through. Because Web Awesome elements read attribute presence as truthy, `<Button variant="brand">` rendered as `<wa-button … pill="" disabled="false" loading="" with-caret="false">`, pill-shaped and with a stuck loading spinner. The filter now drops `undefined` and `false` before `v-bind`. Affects every Vue component with optional boolean props (Button, Input, Switch, Checkbox, Drawer, Dialog, etc.). No change to React or Angular templates. Existing Vue projects must run `kigumi update --force` after upgrading to regenerate their component wrappers with the corrected filter. (F-068)
- ### Changed
- **CSS component templates now carry the `.css` extension instead of `.css.hbs`.** All 222 CSS templates across `templates/{react,vue,angular}/` were static CSS with zero Handlebars expressions. The `.hbs` suffix misled contributors into thinking `{{name}}` etc. would work there, and forced the CLI to run every CSS file through the Handlebars compiler on every `kigumi add` invocation. Templates are now read verbatim via `fs.readFile`. The validator, template generators, and contributor docs have been updated to match. Authors adding new components should create `{Component}.css` (or `{kebab-name}.component.css` for Angular) alongside the `.hbs` files for the other artifacts. (F-031)

### Fixed

- Six commands (`upgrade`, `status`, `doctor`, `update`, `diff`, `theme show`) now produce `ConfigInvalidError` with formatted Zod issues instead of `TypeError` when the on-disk config is malformed.
- `kigumi add`, `kigumi theme set`, `kigumi palette`, `kigumi brand`, and the registry commands no longer regrow `utilsDir` / `stylesDir` / `webAwesome` keys a user has deliberately removed from their config.
- Running `kigumi add` from a monorepo workspace with no local config now fails with `Configuration file not found` (with a ready-to-run `kigumi init` suggestion) instead of silently mutating the repo-root config.
- **Changelog: commit hashes are stripped from indented bullets (F-142).** `scripts/post-changeset-version.ts`'s hash-stripping regex (`/^- [a-f0-9]{7}: /gm`) ran before the indent-unwrap step, so changesets that wrap entries inside `### Patch Changes` bullets (`  - abc1234: …`) kept their hashes through the rewrite. Reordered so hash-stripping runs after unwrapping; both un-indented and originally-indented entries are now cleaned.
- **`component-metadata.ts` is regenerated when stale (F-044).** The `prebuild` step previously only regenerated when the file was missing, so bumping `webawesome-pro` and running `pnpm build` without first running `pnpm generate:metadata` silently shipped wrappers missing the upgraded CEM's new props and events. The new `scripts/check-metadata-freshness.ts` compares mtimes between the CEM and the generated metadata; either staleness or absence triggers regen. `findCustomElementsJson` was lifted into `scripts/find-cem.ts` so the parser and the freshness check share a single implementation.
- **`pnpm audit --audit-level=critical` now blocks the maintenance workflow (F-049).** Previously ran with `continue-on-error: true`, so critical advisories produced a green checkmark. Trivy stays as defense-in-depth; pnpm audit catches transitive-dep advisories Trivy misses.
- ### Removed
- **Deleted dead `src/frameworks/` plugin system.** The `FrameworkPlugin` interface, `FrameworkRegistry` class, and per-framework plugin classes (`ReactPlugin`, `VuePlugin`, `AngularPlugin`, `SveltePlugin`) had no production callers. Real component generation runs through `commands/add/installer.ts` → `utils/template.ts`; real framework detection uses `utils/detect-framework.ts`. Removing the directory eliminates ~1,212 lines of unreachable code and collapses the three duplicated `findPackageRoot` helpers to the single copy in `utils/template.ts`. (F-024, F-028)
- **Dropped `'svelte'` from the `framework` enum** in `kigumi.config.json` schema and community registry schemas. Svelte has never had templates or a working code path; schema validation now rejects `framework: 'svelte'` with a clear "Must be one of: react, vue, angular" error instead of failing deeper in the install flow with a confusing file-not-found. (F-029)
- ### Added
- **Test infrastructure: react generator filename catcher (cluster V follow-up).** Adds `tests/unit/scripts/generate-react-templates-output.test.ts`, which mocks `writeFormatted` and asserts that `generateComponentTemplates` writes exactly `<Name>.tsx`, `<Name>.css`, and `<Name>.test.tsx` for each component (paths derived verbatim from `component.name`, no transformations). Exposed via a one-line `export` on `generateComponentTemplates` in `scripts/generate-react-templates.ts`. Closes the test-suite gap identified during the Cluster V bug-injection gate — generator-filename mutations now turn a unit test red instead of silently producing orphan files alongside stale committed templates.
- ### Added
- **Test infrastructure: bug-bash regression suite + bug-injection runbook (cluster V, PR-V2).** Adds `tests/unit/regression/` with 10 entries (65 tests) — each protecting a specific historical PR/F-ID and verified by reverting the original fix on a scratch branch. Headers cite the PR + the symptom + the fix SHA. Adds `scripts/bug-injection-gate.md`, the runbook for the one-time acceptance gate (5 deliberate bugs, full-suite kill check). The cluster V spec wrote the path as `tests/regression/`; execution placed it under `tests/unit/regression/` so the existing `pnpm test`/`check:mocks`/`tsconfig.tests.json`/`vitest related` machinery covers them automatically. `tests/AGENTS.md` documents the regression-suite contract and the mutation-testing workflow.
- ### Changed
- **Test infrastructure: mutation testing scaffold (cluster V, PR-V1).** Adds [StrykerJS](https://stryker-mutator.io/) with an 80% break threshold and a weekly `mutation.yml` workflow (Sundays 02:00 UTC + manual dispatch). Run locally with `pnpm test:mutation`. Mutation reports land at `reports/mutation/mutation.html` (gitignored); CI uploads them as a 30-day artifact. The mutate scope is `src/utils/tier.ts` only for the V1 baseline (verified at 89.13% kill rate). Two upstream blockers ruled out wider scopes: `@stryker-mutator/vitest-runner@9.6.1` + vitest 4.x hangs the dry run with `coverageAnalysis: 'perTest'`, and the workable fallback `coverageAnalysis: 'all'` is incompatible with `ignoreStatic`, so kigumi util modules with module-level data (registry tables, default-config constants) explode the runtime when scope widens beyond ~5 files. Subsequent V cluster work or follow-ups widen the mutate scope as covering tests land for additional files (per the V spec at line 246, which permits per-file/subdir splits). No user-visible CLI behaviour changes; the only runtime touch is `vitest.unit.config.ts` gaining an explicit `include: ['tests/unit/**/*.test.ts']` (matching the previously-existing line in `vitest.config.ts`) so Stryker's vitest-runner doesn't pick up template stub specs that import `.vue`.
- ### Changed
- **CI: `pnpm typecheck:templates` is now a Quality Checks gate.** Every PR runs three checks in order: `tsc` against `templates/react/tsconfig.json`, then `vue-tsc` against `templates/vue/tsconfig.json`, then `tsc` against `templates/angular/tsconfig.json`, catching template-level type errors at PR time instead of at user-install time. No change to generated component output.
- ### Changed
- **`kigumi add` now loads `kigumi.config.json` exactly once per invocation.** The previous flow called `loadConfig()` and then `getConfig()`, but `getConfig()` internally calls `loadConfig()` — so the command ran two cosmiconfig searches for the same file. The redundant direct call has been removed; the resolved config and all pre-flight check behavior are unchanged. Internal cleanup with no user-visible change other than a marginally faster start for the `add` command.
- ### Changed
- **`kigumi add` now writes `src/components/index.ts` with alphabetically sorted exports.** Previously, new barrel exports were appended in installation order, which made the file harder to scan as more components were added. The order of the exports in an existing index file is now normalized on every `add`. No behavioral change to the generated component code itself; only the order of lines in the barrel file is affected.
- ### Fixed
- **`kigumi theme list` and `kigumi theme show` are now wired into the router.** Both commands previously produced Commander's "unknown command" error because their `Command` exports were never `.addCommand()`'d on the parent `themeCommand`. (F-077)
- **Errors from `kigumi theme set` now route through the structured output layer.** The catch block previously called `handleError(error)` without passing `output`, falling back to raw `console.error`. (F-078)

### Removed

- **`ConfigValidCheck` (F-056).** Always returned `passed: true` whenever a config object was attached — pure decoration, validating nothing. With `getConfig` now throwing `ConfigInvalidError` directly, the check class, its registration in nine commands, and its describe block in `tests/unit/config-checks.test.ts` are gone.
- **Dead `updateKigumiImports()`**: `kigumi add` no longer calls `updateKigumiImports()` on the installer — the method looked for a `// Import Web Awesome components` marker that hasn't been emitted into `kigumi.ts` by the generator in many releases, so it was a silent no-op. Components register themselves on mount now.
- ### Removed
- **Hand-rolled `src/types/web-awesome.d.ts`**: `kigumi add` no longer writes a second, hand-rolled TypeScript declaration file for `wa-*` elements. The file produced by `kigumi init` — `src/vite-env.d.ts` for Vite projects, `src/web-awesome.d.ts` for Next.js — imports `CustomElements` and `CustomCssProperties` directly from the Web Awesome package and already covers every `wa-*` tag with full prop, event, ref, and `CSSProperties` typing. The old file was a strict subset of those types and caused TypeScript to merge two incompatible `IntrinsicElements` shapes when both existed.
- **Dead `updateViteEnvTypes()`**: `kigumi add` no longer invokes the regex-based inserter on `src/vite-env.d.ts`. The function guarded on a legacy `auto-managed` comment that the modern `init`-generated file never contains, so it already bailed out silently on every real project.
- **Orphan `templates/react/vite-env.d.ts.hbs`**: Template was never rendered — `init` writes the file from a string literal. Deleted.
- **`handlebars` removed from `dependencies`.** No longer needed at runtime or build time. CLI install footprint drops by the Handlebars runtime (~80 KB).
- ### Fixed
- **`detectPreviousTier` now matches `detectTier` on `devDependencies`.** The init command's tier-migration detection previously only scanned `packageJson.dependencies`, so projects that installed `@awesome.me/webawesome-pro` in `devDependencies` (e.g. component libraries building against Pro) were classified as previously Free and skipped tier migration entirely. Both dependency fields are now merged before the lookup, matching `detectTier`'s contract. (F-014)
- **Dead `quoteProp` Handlebars helper and unused `TemplateContext.kebabName` / `TemplateContext.props` fields** in `src/utils/template.ts`. None of the 222 `.hbs` templates ever referenced these; `buildTemplateContext` populated `props` for every render with no consumer. (F-026)
- **`src/utils/css-metadata.ts`** (moved to `scripts/css-metadata.ts`). Its `CSS_METADATA` table was consumed only by the three build-time generator scripts (`generate-{angular,react,vue}-templates.ts`), while the runtime exports (`generateCSSTemplate`, `getCSSMetadata`) were reached only as a fallback for components without a `.css.hbs` template, a path unreachable in practice because every supported component has one. The data moves next to its build-time consumers; the fallback is replaced with a `throw` so a missing CSS template after adding a new component fails loudly instead of silently emitting a placeholder. (F-027)
- ### Changed
- **`kigumi add` now detects tier exactly once per invocation.** The `add` flow previously called `detectTier()`/`detectTierSync()` three times -- once in `addFromBuiltinRegistry()`, again in `generateComponent()`, and a third time in `ComponentInstaller.updateKigumiImports()`. Each call re-read `package.json` and the token fallback chain (`~/.npmrc`, project `.env`) from disk. Tier cannot change mid-command, so the detected value is now resolved once in the command entry point and threaded through `ComponentInstaller` and `generateComponent()` as a parameter. `generateComponent()` keeps its legacy detection as a fallback for callers outside the add flow (update/diff, framework plugins) to remain backwards-compatible; the broader cleanup across all call sites is tracked separately. No user-visible change -- redundant I/O eliminated.
- ### Removed
- **Dead `src/schemas/tier.ts` module removed.** The file held a stale copy of tier-validation logic — `TIER_THEMES`, `AVAILABLE_PALETTES`, `AVAILABLE_BRAND_COLORS`, `PRO_COMPONENTS`, plus related Zod schemas and helpers — with invented theme/palette/component names that no longer (or never) matched the real Web Awesome registry. The module had zero runtime consumers; its only references were the re-export block in `src/schemas/index.ts` and its own test file `tests/unit/tier-schema.test.ts`, which validated the stale data and gave false confidence. Both are deleted, and the historical NOTE in `tests/unit/tier-consistency.test.ts` is trimmed to drop the "follow-up spec will remove it" pointer. Runtime tier logic continues to live in `src/utils/tier.ts` and registry-sourced `component.tier` fields. No public API change — the CLI package has no library exports. (F-010)
- ### Removed
- **Deleted unused `src/utils/token-manager.ts` module.** The module exported `loadTokenFromEnv`, `saveTokenToEnv`, `promptForToken`, and `isValidTokenFormat`, but had no runtime consumers; it was only referenced by its own test file. Its `.env` parser duplicated the canonical token detection in `src/utils/token.ts` and additionally matched the legacy `WA_TOKEN=` key, which the production detection chain (`detectProToken`) does not support. Removing the module eliminates the drift risk and the residual legacy alias. Token handling remains consolidated in `detectProToken` / `detectProTokenSync` (`$WEBAWESOME_NPM_TOKEN` → `~/.npmrc` → `.env` with `WEBAWESOME_NPM_TOKEN`). (F-011)

### Migration

- **Strict mode adoption may surface previously-silent typos.** If `kigumi status` (or any command) now reports `Unrecognized key(s): X`, that key was being dropped silently before; remove it (or fix the typo) to restore the prior behaviour. `kigumi upgrade` will not auto-fix these — by design.
- **Configs that explicitly omit `utilsDir` / `stylesDir` continue to work.** `mergeWithDefaults` still injects defaults from `DEFAULT_CONFIG` before strict validation runs, so on-disk configs only need framework, typescript, componentsDir, and theme to load successfully.
- **Pre-Cluster-B legacy keys are silently tolerated.** Configs initialised with kigumi <= 0.19.x carry `aliases` at the top level and may carry `webAwesome.cdnUrl`; both fields were removed in Cluster B and previously eaten by Zod's strip behaviour. With strict mode they would now fail validation. Instead, `mergeWithDefaults` strips `aliases` and `webAwesome.cdnUrl` before validation, so existing starter projects keep working without a manual edit. New typos still fail loudly.
- ### Breaking Changes
- **Angular and Vue: imperative methods removed from Dialog, Drawer, and Markdown wrappers (F-143).** WA 3.5.0+ marks `wa-dialog` / `wa-drawer` `show()`+`requestClose()` and `wa-markdown` `getMarked()`+`updateAll()` as `privacy: 'private'` in the CEM, so they are no longer exposed on the framework wrappers. All three framework wrappers (React/Angular/Vue) now converge on the WA-recommended attribute pattern. **Migration:** - **Angular:** replace `dialogComponent.show()` with `[open]="isOpen"` (and `requestClose()` with `[open]="false"`). Same for `wa-drawer`. For `wa-markdown`, replace `getMarked()` / `updateAll()` calls with re-binding the projected source content; `renderMarkdown()` remains public. - **Vue:** replace `dialogRef.value.show()` with `<Dialog v-model:open="isOpen">` (and `requestClose()` with `isOpen.value = false`). Same for `<Drawer>`. For `<Markdown>`, drop calls to `getMarked()` / `updateAll()`; `renderMarkdown()` remains exposed via `defineExpose`.
  The wrapper JSDoc carries an `@remarks` block pointing to the replacement API in every affected file.
  If your project has `src/types/web-awesome.d.ts` from an older Kigumi version, run `npx kigumi doctor` to confirm it is the obsolete one, then delete it. The official Web Awesome types in `src/vite-env.d.ts` (or `src/web-awesome.d.ts` for Next.js) cover every `wa-*` element.
- ### Changed
- **Templates are now real framework source files, not Handlebars templates.** Every `.tsx.hbs`, `.jsx.hbs`, `.vue.hbs`, `.test.tsx.hbs`, `.component.ts.hbs`, etc. has been renamed to its non-`.hbs` counterpart. Tier substitution moved from `Handlebars.compile()` to a single `String.replaceAll(/@awesome\.me\/webawesome(?!-pro)/g, packageName)` call inside `materializeTemplate()`. End-user output is byte-identical: `kigumi add`, `kigumi update`, and `kigumi init` produce the exact same files as before. The change is internal to the rendering pipeline and to the contributor-side tooling (`tsc` and `eslint` now cover `templates/**`, so authoring mistakes fail at PR time instead of on user machines).

## [Unreleased]

### Added

- **Cluster R: real-world starter e2e**: New `starters` CI matrix runs the post-`kigumi add` install path against the four pinned `kigumi-ui` starter repos (react, vue, angular, next) on every PR. Each lane installs the packed CLI tarball, runs `kigumi add` for the curated 9-component set, snapshot-diffs the emitted output against `tests/fixtures/starter-snapshots/`, then runs the starter's own `pnpm typecheck` and `pnpm build`.
- **Snapshot harness**: `tests/e2e/starter-snapshots.test.ts` walks `componentsDir + utilsDir + stylesDir` of a real starter and asserts every emitted file via vitest's `toMatchFileSnapshot`. Drift fails CI without an explicit `--update` commit.
- **Bulk-update helper**: `pnpm run update:starter-snapshots` regenerates fixtures across all four starters using tmp copies of each clone (skipping `node_modules` and `.git`); the user's local clones are never mutated.
- **Per-PR pack-test**: `pack-test` job in `ci.yml` (shipped in #140) packs the CLI tarball, installs it into a scratch directory, and asserts `kigumi init` + `kigumi add` produce the expected wrapper file. Catches packaging regressions before release.
- **Migration fixture suite**: `tests/fixtures/migration/{0.18.x,0.19.x}-config.json` plus `tests/integration/migration.test.ts` (shipped in #139) prove `kigumi upgrade --yes` keeps producing schema-valid configs as the schema evolves.

### Changed

- CI surface: `.github/workflows/ci.yml` gains a `starters` job (4-lane matrix, `fail-fast: false`) sequenced after `pack-test` and before `docs-typecheck`. The four matrix lanes resolve their starter SHA via `${{ vars[format('STARTER_{0}_REF', matrix.framework_upper)] }}` and clone the public `kigumi-ui` starter repos without authentication.
- `tsconfig.tests.json`: excludes `tests/fixtures/starter-snapshots/**` so `pnpm check:tests` does not type-check fixture files (they are starter output, not kigumi-cli source).

## [0.19.2] - 2026-04-11

### Fixed

- **Tier gating**: Pro components no longer leak to Free tier in `kigumi add` and `kigumi list`; `isComponentAvailable()` now reads `component.tier` from the registry directly instead of a hardcoded list that had drifted
- **`kigumi list`**: Pro components are dimmed with a `(Pro)` badge on Free tier; added `cwd` option and `tier` field to JSON output
- **`layers.css` migration**: New `surgicalRewriteLayersCss` helper rewrites only the `@import` lines during tier switch, preserving user customizations; `migration.ts` reads paths from config instead of hardcoded defaults
- **`kigumi doctor`**: Scans `config.stylesDir` for stale package references as a recovery path; fixed global regex `lastIndex` bug that silently skipped every other file in multi-file scans; fixed false-positive diagnostics when CSS comments mention the wrong package
- **Error codes**: `LayersCssRewriteError` now uses `MIGRATION_PARSE_ERROR` (405) instead of `FILE_WRITE_ERROR` (402)

## [0.19.1] - 2026-04-05

### Added

- **Angular skills**: `kigumi-angular` conversion skill with 11 evals, Angular reference patterns for all 4 compose skills (form, layout, overlay, data)
- **Skills publishing**: `scripts/publish-skills.mjs` extracts skill publishing to a standalone script with centralized whitelist; `evals/` directories excluded from published output
- **Angular on docs site**: AgentSkills page and skills README list `kigumi-angular`

### Fixed

- **Angular templates**: RadioGroup and Select `invalid` @Input/@Output collision renamed to `invalidEvent`; generator now detects @Input name collisions
- **Skill references**: Corrected `(waSelect)` to `(select)` event binding, replaced raw `<wa-divider>` with `<k-divider />`, fixed 9 bare boolean attributes across Angular reference files, removed invalid `closable`/`(close)` on Callout
- **AGENTS.md**: Synced all 4 files with codebase, added validation script, documented skills publishing pipeline

## [0.19.0] - 2026-04-04

### Added

- **Web Awesome 3.5.0**: Upgrade dependency from ^3.4.0 to ^3.5.0
- **Markdown**: New free component (experimental)
- **Page**: Moved from Pro to Free tier
- **Combobox**: New props allow-create, autocapitalize, autocorrect, enterkeyhint, inputmode, spellcheck and wa-create event
- **ColorPicker**: New placement prop
- **Textarea**: New with-count prop
- **Rating**: Now form-associated with name and required props
- **Angular**: Host attribute forwarding and AfterViewInit lifecycle for all 74 components

### Changed

- **Combobox**: Removed deprecated autocomplete prop (upstream breaking change)

### Fixed

- **Templates**: Resolved pre-existing type errors across React, Vue, and Angular via starter repo testing
- **Templates**: Angular prop sync and Markdown getMarked instance fix
- **Templates**: NumberInput Vue JS variant uses numeric fallback (val ?? 0) instead of string

## [0.18.3] - 2026-03-29

### Fixed

- **Installer**: Auto-retry npm install on ERESOLVE peer dependency conflicts

## [0.18.2] - 2026-03-27

### Fixed

- **upgrade**: Fix Web Awesome dependency not being bumped during `kigumi upgrade`. The installer now passes the target WA version from config to the package manager (e.g. `pnpm add @awesome.me/webawesome@^3.4.0`) instead of installing without a version specifier.
- **version-map**: Fix patch releases (e.g. 0.18.1) not resolving a version entry. `getVersionEntry()` now falls back to the highest entry `<=` the requested version, so patch releases inherit the WA version from their minor release.
- **installer**: Auto-retry with `--legacy-peer-deps` when npm fails with ERESOLVE peer-dependency conflicts during install.

## [0.18.1] - 2026-03-27

### Fixed

- **Dialog/Drawer templates**: Fix TS2352 compilation error with WA 3.4.0. The `show`/`requestClose` methods are now private in WA's type definitions; use `Omit` to strip conflicting keys before re-declaring them as public for imperative use.

## [0.18.0] - 2026-03-26

### Breaking Changes

- **Input**: `autocorrect` prop type changed from `'off' | 'on'` (string union) to `boolean`
- **Slider**: `required` prop removed (WA 3.4.0 dropped the attribute)

### Added

- **Web Awesome 3.4.0**: Upgrade internal WA dependency from ^3.3.1 to ^3.4.0
- **CLI update notification**: Show a notification when a newer CLI version is available on npm (cached 24h, skipped in CI and non-TTY)

### Fixed

- **React templates**: Add explicit `WaElement | null` type to ref callback parameter for strict-mode compatibility
- **version-map**: Fix kigumiVersion entry to match actual release version (was incorrectly set to 0.13.0)
- **lint-staged**: Scope eslint to `{src,tests,scripts}/**` so docs/ uses its own config
- **Chromatic CI**: Add `--stats-json` to Storybook build for TurboSnap compatibility

## [0.17.2] - 2026-03-25

### Fixed

- **React templates**: Use WaElement type import for React 19 ref compatibility. Templates now import the actual WA element type, use `useRef<WaElement | null>`, and pass a callback ref matching the WA JSX type signature
- **Vue templates**: Use WaElement type, remove all `as any` casts from `defineExpose` methods, and remove unused `defineEmits` from no-event components
- **Vue init**: Write Vue type references to `src/env.d.ts` instead of `compilerOptions.types` array in `tsconfig.app.json`. Includes `vite/client` reference for CSS module support

### Changed

- **Init options**: Remove unused `--tier` flag from CLI. Tier is detected from package.json dependencies and `.env` token

## [0.17.1] - 2026-03-19

### Fixed

- **Docs**: Replace Shoelace-era token names with correct Web Awesome API names in theme.css comments, README examples, and generated output (e.g. `--wa-color-brand-600` to `--wa-color-brand-60`, `--wa-font-family-sans` to `--wa-font-family-body`)
- **Init**: Fix output saying "Import Web Awesome" instead of "Import Kigumi"
- **Update**: Create snapshot for `no-snapshot-match` status so future three-way merges work correctly
- **Update**: Fix conflict status formatting (misplaced closing parenthesis)

## [0.17.0] - 2026-03-17

### Fixed

- **Init**: Preserve `installedComponents` when re-running `kigumi init`, preventing config from being wiped on re-initialization
- **Upgrade**: Auto-install components listed in config during `kigumi upgrade` if they are missing from the project

## [0.16.0] - 2026-03-16

### Added

- **`kigumi update` command**: Three-way merge update workflow that intelligently merges upstream template changes with your local component modifications
- **"New" badges**: Sidebar and Welcome page cards now display "New" badges for recently added components

### Changed

- **Welcome page**: Refreshed layout, enhanced card structure, and clearer content
- **Roadmap board**: Updated visual styling for improved consistency
- **Documentation**: Added monorepo setup guide, restructured sidebar navigation, expanded troubleshooting FAQs, and added roadmap page with kanban board

## [0.15.1] - 2026-03-15

### Added

- **Community Registries**: Add Community Registries section to documentation with link from Banner component
- **Component Grid images**: Update Storybook component grid with preview images for all components

### Changed

- **Storybook layout**: Change story canvas layout from centered to padded for improved presentation
- **Story organisation**: Refine story tags and exclude VueGuide from Storybook navigation

## [0.15.0] - 2026-03-13

### Added

- **v-model support**: Vue SFC templates now use `defineModel()` for two-way binding on form controls (`Input`, `Select`, `Checkbox`, `Switch`, `Slider`, etc.) and overlay open state (`Dialog`, `Drawer`, `Dropdown`)
- **Component-specific events**: Each Vue template forwards its Web Awesome events (e.g. `wa-input`, `wa-change`, `wa-show`, `wa-hide`) instead of only generic `wa-blur`/`wa-focus`
- **Named slots**: Vue templates expose all component slots (`header`, `footer`, `label`, `prefix`, `suffix`, etc.)
- **Vue project scaffolding**: `kigumi init` now configures Vite plugin and tsconfig paths for Vue projects
- **New docs**: Vue Guide page, Customize page, framework-aware code blocks in Getting Started

### Fixed

- **JSON parser**: Replaced regex-based `stripJSONComments` with a state-machine parser that no longer corrupts glob patterns like `src/**/*.ts` in tsconfig files

### Changed

- **Style stories**: All 6 Style category stories converted from `.stories.tsx` to MDX format

## [0.14.0] - 2026-03-12

### Breaking Changes

- **Node 18 deprecated**: Minimum supported Node.js version is now Node 20. CI no longer tests against Node 18
- **Setup file renamed**: Generated setup file renamed from `webawesome.ts` to `kigumi.ts`. Associated functions renamed (`regenerateWebAwesomeSetup` to `regenerateKigumiSetup`, `updateWebAwesomeImports` to `updateKigumiImports`). Update your import path from `@/lib/webawesome` to `@/lib/kigumi`

### Added

- **`--json` output**: `kigumi status` and `kigumi list` now accept a `--json` flag for CI/CD-friendly machine-readable output
- **`--verbose` global flag**: Enables debug logging and command timing ("Done in 1.2s" on stderr)
- **Storybook documentation**: New Style, Layout, and Design Tokens categories with comprehensive utility class and token reference docs
- **Pro/Experimental badges**: Storybook sidebar now shows Pro and Experimental badges for Web Awesome component stories
- **Chromatic visual regression**: CI now runs Chromatic snapshot tests on pull requests
- **Unit tests**: ~350 new tests across 20 test files covering brand, palette, theme, init, framework-detection, diff, upgrade, registry, and more
- **CI improvements**: 10 parallel jobs, dependency license check, npm pack dry-run, smoke test before publish

### Fixed

- **URLs**: Fix broken double-protocol URLs (`https://https://`) in add/validator, init/index, init/installer
- **Status**: Fix `--json` intro banner leaking into JSON output
- **Init**: Fix post-init next steps not showing (switched from `output.log()` to `output.info()`)
- **Error handling**: Fix 29 silent catch blocks across 19 files
- **Post-build**: Fix script referencing removed `skills/` directory
- **Config**: Fix `loadConfig` incorrectly awaited in status and theme/show commands

### Changed

- **Quality audit**: Consolidated `KigumiConfig` type, replaced unsafe `as Error` casts, added `ConfigInvalidError`, consolidated GitHub URLs into constants, escalated ESLint rules
- **Build system**: `tsup.config.ts` with source maps, `scripts/post-build.ts` replacing fragile shell commands
- **Templates**: Handlebars `precompile()` content validation added to template validation script
- **Coverage thresholds**: Raised to 68/57/77/68 (lines/branches/functions/statements)
- **Dependencies**: Bumped `@eslint/js`, `@types/node`, and various production/development dependencies. Updated pnpm from 10.28.2 to 10.29.3

## [0.13.0] - 2026-03-07

### Added

- **Version pinning**: Projects now track the Kigumi CLI version via `kigumiVersion` in `kigumi.config.json`
- **`kigumi upgrade` command**: Shows migration guide when project version differs from CLI version (breaking changes, WA version changes, affected components, recommended actions)
- **`kigumi diff` command**: Compares installed component files against current templates to see what changed before running `--force`
- **Version mismatch behavior**: Minor mismatch shows warning; major mismatch shows hard error with instructions to pin or upgrade
- **Provenance tracking**: Each installed component records its `kigumiVersion` in `installedComponents`

## [0.12.0] - 2026-03-07

### Added

- **Web Awesome 3.3.1**: Upgrade from 3.2.1 to 3.3.1
- **Chart component** (Pro): Bar, line, pie, doughnut, and other chart types
- **Toast component** (Pro): Non-blocking notification containers
- **ToastItem component** (Pro): Individual notification items
- **Data Display category**: New components added to Storybook overview grid

### Changed

- **Badge templates**: Updated with start/end slot documentation
- **Popup CSS template**: Added `--popup-border-width` custom property
- **QrCode**: Added CSS styling alternative documentation
- **Component metadata**: Regenerated (73 components from custom-elements.json)

### Fixed

- **Metadata generation**: Prefer newest Web Awesome version

## [0.11.0] - 2026-03-05

### Added

- **`kigumi registry connect <url>`**: Connect a community registry to your project
- **`kigumi registry list`**: List connected registries
- **`kigumi registry remove <name>`**: Remove a connected registry
- **`kigumi registry init`**: Scaffold a new community registry
- **`kigumi registry validate`**: Validate registry structure
- **`kigumi registry add-component`**: Add a component entry to registry.json
- **`kigumi registry add-theme`**: Add a theme entry to registry.json
- **`kigumi add --from <source>`**: Install components from a community registry (accepts URL or connected name)
- **`kigumi theme install --from <source>`**: Install themes from a community registry
- **Name-based registry lookup**: `--from` accepts saved registry names (e.g. `--from mischa-dev`) in addition to full URLs

### Fixed

- **Type declarations**: Now include `class?: string` on all `wa-*` elements
- **Community themes**: Correctly import from local `community-themes/` directory instead of Web Awesome package path

## [0.10.0] - 2026-02-28

### Added

- **Storybook integration**: Component stories and documentation
- **Type declarations**: Added for `wa-file-input`, `wa-number-input`, `wa-sparkline`
- **Registry props**: Added missing props for ColorPicker, Combobox, Dropdown, DropdownItem, IntersectionObserver, Popover, Radio, RadioGroup, Rating, Scroller, Select, TabGroup, Tooltip

### Changed

- **Templates**: Clean up Dialog and Drawer (remove duplicate jsx/tsx files), fix Divider layout, improve Button and ColorPicker CSS

## [0.9.2] - 2026-02-19

### Changed

- **React events**: Replace `wa-` events with native events

## [0.9.1] - 2026-02-18

### Changed

- **Dialog/Drawer**: Add data attributes for declarative usage, improve open/close handling, and update examples

## [0.9.0] - 2026-02-15

### Added

- **Kigumi Studio**: Theme editor on documentation site
- **Landing page**: New design with announcement banner
- **setup:npmrc script**: Token configuration for development

### Fixed

- **Pro token**: Fix Web Awesome Pro token URL in generated .env file

### Changed

- **Documentation**: Improved Getting Started and Troubleshooting with Pro token guidance

## [0.8.2] - 2026-02-10

### Added

- **CI**: Automatic GitHub release creation in workflow

### Fixed

- **Build**: Prevent unnecessary regeneration of metadata files
- **@clack/prompts**: Fix API compatibility after update

### Changed

- **Dependencies**: Update @clack/prompts to 1.0.0, commander to 14.0.3, execa to 9.6.1, GitHub Actions (checkout v6, codecov v5)

## [0.8.1] - 2026-02-10

### Fixed

- **Release process**: Fix release and clean up generated files from validation/transformation scripts

## [0.8.0] - 2026-02-10

### Breaking Changes

- **React events**: Event props renamed from `onWa*` to `on*` across 35 components (e.g. `onWaShow` to `onShow`, `onWaHide` to `onHide`)
- **Vue events**: Emitted events renamed from `wa-*` to simplified names across 35 components (e.g. `@wa-show` to `@show`)

### Added

- **Tooltip**: `for` property to target elements by ID
- **Validation**: `scripts/validate-components.ts` for registry validation
- **Migration**: `scripts/transform-event-names.ts` for automated event renaming

## [0.7.0] - 2026-02-09

### Added

- **Unit tests**: 75+ new tests for error handling and component commands
- **Validation scripts**: Automated checks for changes, registry, and templates
- **CI workflows**: Coverage reporting and security auditing

### Fixed

- **Validation scripts**: 3 critical bugs fixed

### Changed

- **Web Awesome**: Dependency updated to 3.2.1
- **Add command**: Improved TypeScript type narrowing

## [0.6.1] - 2026-02-09

### Fixed

- **CI build**: Prebuild script skips gracefully when docs dependencies are unavailable
- **README**: Corrected og-image URL

## [0.6.0] - 2026-02-09

### Added

- **Vue.js support**: Initialize a Kigumi project with Vue 3 (`npx kigumi init` and select Vue 3) and generate Vue-friendly component wrappers

## [0.5.0] - 2026-02-08

### Breaking Changes

- **Agent skill renamed**: `transform-webawesome-to-react` renamed to `kigumi-react` following `kigumi-{purpose}` convention

### Added

- **`kigumi-theme` skill**: Theme customization guidance (CSS variables, dark mode, design tokens)

## [0.4.4] - 2026-02-07

### Fixed

- **Vercel deployment**: Restore missing `__CLI_VERSION__` declaration in docs build
- **Vercel**: Fix `ERR_INVALID_THIS` errors during pnpm install
- **TypeScript**: Fix compilation errors for `__CLI_VERSION__`

### Changed

- **Docs**: Convert to pnpm lockfile for consistency with root project
- **Vercel**: Pin Node.js to 22, add `.vercelignore` for optimized uploads

## [0.4.3] - 2026-02-07

### Fixed

- **Installer**: Fix broken installer

## [0.4.2] - 2026-02-07

### Changed

- **npm package**: Add README.md and update homepage to kigumi.style

## [0.4.1] - 2026-02-07

### Changed

- **README**: Improved documentation

## [0.4.0] - 2026-02-07

### Added

- **Pro token detection**: Fallback chain from `$WEBAWESOME_NPM_TOKEN` env var to `~/.npmrc` to `.env` file
- **CSS Cascade Layers**: New `layers.css` provides predictable CSS specificity control via `@layer` rules
- **`--no-install` flag**: Skip dependency installation during init
- **File preservation**: Re-running `kigumi init` preserves customized `theme.css` and `layers.css`
- **CI test matrix**: Node 18/20/22 x npm/pnpm/yarn
- **Integration tests**: Added for init command

### Changed

- **Error messages**: Better guidance when Pro token is missing
- **CLI output**: Clearer setup instructions for Pro tier
- **README**: Streamlined with simplified Pro setup guide

## [0.3.0] - 2026-01-29

### Added

- **Page component** (Pro): React templates with imperative methods support, CSS template with all 17 CSS parts documented

## [0.2.2] - 2026-01-29

### Changed

- **CLI output**: Hide debug messages behind `DEBUG` env variable, simplify dependency installation output, consistent capitalization for themes/palettes/brand colors, improved post-install instructions

## [0.2.1] - 2026-01-29

### Changed

- **README**: Simplified, removed unnecessary sections
