# Kigumi Angular API Surface

> Auto-generated from registry + custom-elements.json + Angular templates.
> Angular events use (outputName) syntax. Collision suffixes: blur->blurEvent, focus->focusEvent, show->showEvent, input->inputEvent.
> Prop flags `required` and `deprecated` mark the prop itself, not a value; e.g. `min(number, deprecated)` means `min` accepts a number and is deprecated. `deprecated values medium->m` names a value that still works but is on its way out, with the one to use instead; never write it in new code.
> `javascript-only` marks a prop with no HTML attribute: bind it from code, as a function or object, never write it as a string attribute.
> Parts Web Awesome deprecates are left out.

## Transformation Rules

| HTML | Angular |
|------|--------|
| `<wa-button>` | `<k-button>` |
| `<wa-tab>` in a `<wa-tab-group>` | `<wa-tab>`, with `TabComponent` imported (a direct child keeps its `wa-*` tag; its selector below says so) |
| `class="..."` | `class="..."` (no change) |
| `variant="primary"` | `[variant]="'brand'"` |
| `disabled` | `[disabled]="true"` |
| `style="--wa-x: y"` | `style="--wa-x: y"` (no change) |
| `slot="header"` | `slot="header"` (preserved) |
| Event: `wa-hide` | `(hide)="handler()"` |
| Event: `blur` | `(blurEvent)="handler()"` (collision suffix) |
| Form value | `[(ngModel)]="value"` (requires FormsModule) |

---

## Button
Actions | free | Buttons represent actions that are available to the user
wa-button -> <Button> (selector: k-button)

**Props:** variant(neutral|brand|success|warning|danger=neutral), appearance(accent|filled-outlined|filled|outlined|plain=accent), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), pill(boolean=false), disabled(boolean=false), loading(boolean=false), with-caret(boolean=false), href(string), target(_blank|_self|_parent|_top), download(string), rel(string), type(button|submit|reset=button), name(string), value(string), formaction(string), formenctype(string), formmethod(string), formnovalidate(boolean=false), formtarget(string), title(string), custom-error(string)
**Outputs:** (blurEvent), (focusEvent), (invalid)
**Slots:** default, start, end
**Methods:** click(), focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** button, start, label, end, caret, spinner

## ButtonGroup
Actions | free | Groups related buttons into organized sections, supporting both horizontal and vertical layouts
wa-button-group -> <ButtonGroup> (selector: k-button-group)

**Props:** label(string=''), orientation(horizontal|vertical=horizontal)
**Slots:** default
**Parts:** button-group
**Requires:** Button

## Input
Form Controls | free | Inputs collect data from the user
wa-input -> <Input> (selector: k-input)

**Props:** type(text|email|password|number|date|tel|url|search=text), label(string), hint(string), placeholder(string), value(string), appearance(filled|filled-outlined|outlined=outlined), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), pill(boolean=false), disabled(boolean=false), with-clear(boolean=false), password-toggle(boolean=false), password-visible(boolean=false), readonly(boolean=false), required(boolean=false), name(string), pattern(string), minlength(number), maxlength(number), min(string), max(string), step(string), without-spin-buttons(boolean=false), autocomplete(string), autocapitalize(off|none|on|sentences|words|characters), autocorrect(boolean), autofocus(boolean=false), inputmode(none|text|decimal|numeric|tel|search|email|url), enterkeyhint(enter|done|go|next|previous|search|send), title(string), spellcheck(boolean), custom-error(string)
**Outputs:** (inputEvent), (change), (blurEvent), (focusEvent), (clear), (invalid)
**Slots:** label, start, end, clear-icon, show-password-icon, hide-password-icon, hint
**Methods:** focus(), blur(), select(), setSelectionRange(), setRangeText(), showPicker(), stepUp(), stepDown()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control-label, hint, input-wrapper, input, start, clear-button, password-toggle-button, end
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## Card
Organization | free | Cards can be used to group related subjects in a container
wa-card -> <Card> (selector: k-card)

**Props:** appearance(outlined|filled-outlined|plain|filled|accent=outlined), orientation(vertical|horizontal=vertical), with-header(boolean=false), with-footer(boolean=false), with-media(boolean=false)
**Slots:** default, header, footer, media, actions, header-actions, footer-actions
**Parts:** media, header, body, footer, actions
**CSS:** --spacing(var(--wa-space-l))

## Dialog
Overlays | free | Dialogs display important prompts and information
wa-dialog -> <Dialog> (selector: k-dialog)

**Props:** open(boolean=false), label(string='', required), without-header(boolean=false), light-dismiss(boolean=false)
**Outputs:** (show), (afterShow), (hide), (afterHide)
**Slots:** default, label, header-actions, footer
**Parts:** dialog, header, header-actions, title, close-button, close-button__button, body, footer
**CSS:** --spacing, --width, --backdrop-color(var(--wa-color-overlay-modal)), --backdrop-filter(none), --show-duration(var(--wa-transition-normal)), --hide-duration(var(--wa-transition-normal))

## AnimatedImage
Display | free | A component for displaying animated GIFs and WEBPs that play and pause on interaction
wa-animated-image -> <AnimatedImage> (selector: k-animated-image)

**Props:** src(string, required), alt(string, required), play(boolean=false)
**Outputs:** (load), (error)
**Slots:** play-icon, pause-icon
**Parts:** control-box
**CSS:** --control-box-size, --icon-size
**Requires:** Icon

## Animation
Display | free | Animate elements declaratively with nearly 100 baked-in presets, or roll your own with custom keyframes
wa-animation -> <Animation> (selector: k-animation)

**Props:** name(string=none), play(boolean=false), delay(number=0), direction(normal|reverse|alternate|alternate-reverse=normal), duration(number=1000), easing(string=linear), end-delay(number=0), fill(auto|backwards|both|forwards|none=auto), iterations(number=Infinity), iteration-start(number=0), playback-rate(number=1), keyframes(array, javascript-only)
**Outputs:** (cancelEvent), (finishEvent), (start)
**Slots:** default
**Methods:** cancel(), finish()

## Avatar
Display | free | Avatars are used to represent a person or object
wa-avatar -> <Avatar> (selector: k-avatar)

**Props:** image(string=''), label(string='', required), initials(string=''), loading(eager|lazy=eager), shape(circle|square|rounded=circle)
**Outputs:** (error)
**Slots:** icon
**Parts:** icon, initials, image
**CSS:** --size
**Requires:** Icon

## Badge
Display | free | Badges are used to draw attention and display statuses or counts
wa-badge -> <Badge> (selector: k-badge)

**Props:** variant(brand|neutral|success|warning|danger=brand), appearance(accent|filled|outlined|filled-outlined=accent), pill(boolean=false), attention(none|pulse|bounce=none)
**Slots:** default, start, end
**Parts:** badge, start, end
**CSS:** --pulse-color

## Breadcrumb
Navigation | free | Breadcrumbs provide a group of links so users can easily navigate a website hierarchy
wa-breadcrumb -> <Breadcrumb> (selector: k-breadcrumb)

**Props:** label(string='')
**Slots:** default, separator
**Parts:** breadcrumb
**Requires:** Icon

## BreadcrumbItem
Navigation | free | Breadcrumb Items are used inside breadcrumbs to represent different links
wa-breadcrumb-item -> <BreadcrumbItem> (selector: wa-breadcrumb-item inside k-breadcrumb; k-breadcrumb-item is deprecated)

**Props:** href(string), target(_blank|_parent|_self|_top), rel(string=noreferrer noopener)
**Slots:** default, start, end, separator
**Parts:** label, start, end, separator

## Pagination
Navigation | free | Pagination splits long lists of content into pages, letting users navigate between them
wa-pagination -> <Pagination> (selector: k-pagination)

**Props:** total(number=0), page-size(number=10), page(number=1), sibling-count(number=2), boundary-count(number=1), without-nav(boolean=false), with-edges(boolean=false), with-summary(boolean=false), format(standard|compact=standard), href-template(string=''), hide-single-page(boolean=false), label(string=''), appearance(outlined|filled|plain=outlined), disabled(boolean=false)
**Outputs:** (beforePageChange), (pageChange)
**Slots:** previous-icon, next-icon, first-icon, last-icon
**Parts:** pagination, button, previous-button, next-button, first-button, last-button, pages, page, page-current, ellipsis, summary, label
**Requires:** Icon

## Icon
Display | free | Icons are symbols that can be used to represent various options within an application
wa-icon -> <Icon> (selector: k-icon)

**Props:** name(string), library(string=default), src(string), label(string=''), family(string), variant(string), canvas(fixed|auto|square|roomy), auto-width(boolean=false, deprecated), swap-opacity(boolean=false), rotate(number), flip(horizontal|vertical|both), animation(string)
**Outputs:** (load), (error)
**Parts:** svg, use
**CSS:** --animation-delay(0), --animation-direction(normal), --animation-duration(1s), --animation-iteration-count(infinite), --animation-timing, --beat-fade-opacity, --beat-fade-scale, --beat-scale, --bounce-height, --bounce-jump-scale-x, --bounce-jump-scale-y, --bounce-land-scale-x, --bounce-land-scale-y, --bounce-rebound, --bounce-start-scale-x, --bounce-start-scale-y, --fade-opacity, --flip-angle, --flip-x, --flip-y, --flip-z, --flip-anticipation-scale, --flip-overshoot, --bounce-anticipation, --buzz-distance, --wag-angle, --swing-angle, --jello-scale-x, --jello-scale-y, --float-height, --float-drift, --float-tilt, --float-squash-x, --float-squash-y, --float-stretch-x, --float-stretch-y, --primary-color(currentColor), --primary-opacity(1), --secondary-color(currentColor), --secondary-opacity(0.4)

## Carousel
Display | free | Displays an arbitrary number of content slides along a horizontal or vertical axis
wa-carousel -> <Carousel> (selector: k-carousel)

**Props:** autoplay(boolean=false), autoplay-interval(number=3000), loop(boolean=false), mouse-dragging(boolean=false), navigation(boolean=false), orientation(horizontal|vertical=horizontal), pagination(boolean=false), slides-per-move(number=1), slides-per-page(number=1)
**Outputs:** (slideChange)
**Slots:** default, next-icon, previous-icon
**Methods:** previous(), next(), addSlide(), removeSlide(), goToSlide()
**Parts:** carousel, scroll-container, pagination, pagination-item, pagination-item-active, navigation, navigation-button, navigation-button-previous, navigation-button-next
**CSS:** --aspect-ratio(16/9), --scroll-hint, --slide-gap(var(--wa-space-m))
**Requires:** CarouselItem

## CarouselItem
Display | free | Represents an individual slide within a carousel component
wa-carousel-item -> <CarouselItem> (selector: wa-carousel-item inside k-carousel; k-carousel-item is deprecated)

**Props:** none
**Slots:** default
**CSS:** --aspect-ratio

## Checkbox
Form Controls | free | Checkboxes allow the user to toggle an option on or off
wa-checkbox -> <Checkbox> (selector: k-checkbox)

**Props:** checked(boolean=false), disabled(boolean=false), hint(string=''), indeterminate(boolean=false), name(string), required(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), value(string), title(string), custom-error(string)
**Outputs:** (change), (blurEvent), (focusEvent), (inputEvent), (invalid)
**Slots:** default, hint
**Methods:** click(), focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** checkbox, control, checked-icon, indeterminate-icon, label, hint
**CSS:** --checked-icon-color, --checked-icon-scale
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** Icon

## CheckboxGroup
Form Controls | free | Checkbox groups label and group a set of checkboxes so they share hint text and validation
wa-checkbox-group -> <CheckboxGroup> (selector: k-checkbox-group)

**Props:** label(string=''), hint(string=''), orientation(horizontal|vertical=vertical), size(xs|s|m|l|xl, deprecated values small->s|medium->m|large->l), required(boolean=false), with-label(boolean=false), with-hint(boolean=false)
**Slots:** default, label, hint
**Parts:** form-control, form-control-label, form-control-input, hint
**CSS:** --gap(0.75em)

## ColorPicker
Form Controls | free | Color pickers allow the user to select a color
wa-color-picker -> <ColorPicker> (selector: k-color-picker)

**Props:** value(string), format(hex|rgb|hsl|hsv=hex), opacity(boolean=false), disabled(boolean=false), required(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), label(string=''), hint(string=''), name(string), open(boolean=false), placement(top|top-start|top-end|bottom|bottom-start|bottom-end|right|right-start|right-end|left|left-start|left-end=bottom-start), swatches(string=''), uppercase(boolean=false), without-format-toggle(boolean=false), inline(boolean=false, deprecated), custom-error(string)
**Outputs:** (change), (inputEvent), (showEvent), (afterShow), (hideEvent), (afterHide), (blurEvent), (focusEvent), (invalid)
**Slots:** label, hint
**Methods:** getHexString(), focus(), blur(), getFormattedValue(), show(), hide()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** color-picker, trigger, trigger-container, form-control, form-control-label, form-control-input, hint, swatches, swatch, grid, grid-handle, slider, slider-handle, hue-slider, hue-slider-handle, opacity-slider, opacity-slider-handle, preview, input, eyedropper-button, eyedropper-button__button, eyedropper-button__start, eyedropper-button__label, eyedropper-button__end, eyedropper-button__caret, format-button, format-button__button, format-button__start, format-button__label, format-button__end, format-button__caret
**CSS:** --grid-width, --grid-height, --grid-handle-size, --slider-height, --slider-handle-size
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** Button, Icon, Input, Popup

## Combobox
Form Controls | pro | A select the user can type into to narrow down the options
wa-combobox -> <Combobox> (selector: k-combobox)

**Props:** allow-custom-value(boolean=false), appearance(filled|outlined|filled-outlined=outlined), allow-create(boolean=false), autocapitalize(off|none|on|sentences|words|characters), autocorrect(boolean), disabled(boolean=false), enterkeyhint(enter|done|go|next|previous|search|send), hint(string=''), inputmode(none|text|decimal|numeric|tel|search|email|url), label(string=''), max-options-visible(number=3), multiple(boolean=false), name(string=''), open(boolean=false), pill(boolean=false), placeholder(string=''), placement(top|bottom=bottom), required(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), spellcheck(boolean), with-clear(boolean=false), value(string), custom-error(string), server(boolean=false), loading(boolean=false), filter-debounce(number=250), filter(function, javascript-only), dataSource(function, javascript-only)
**Outputs:** (inputEvent), (change), (focusEvent), (blurEvent), (clear), (showEvent), (afterShow), (hideEvent), (afterHide), (create), (invalid), (optionsRequest), (optionsError)
**Slots:** default, label, start, end, clear-icon, expand-icon, hint, loading, no-results, empty, error
**Methods:** reload(), show(), hide(), focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control, form-control-label, form-control-input, hint, combobox, start, end, combobox-input, listbox, tags, tag, tag__content, tag__remove-button, tag__remove-button__button, clear-button, expand-icon, spinner, status, loading, no-results, empty, error
**CSS:** --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast)), --tag-max-size(10ch)
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** Button, Icon, Option, Popup, Tag

## Comparison
Display | free | Compare visual differences between similar content with a sliding panel
wa-comparison -> <Comparison> (selector: k-comparison)

**Props:** position(number=50)
**Outputs:** (change)
**Slots:** before, after, handle
**Parts:** comparison, before, after, divider, handle
**CSS:** --divider-width, --handle-size
**Requires:** Icon

## Page
Layout | free | Pages offer an easy way to scaffold entire page layouts using minimal markup
wa-page -> <Page> (selector: k-page)

**Props:** disable-navigation-toggle(boolean=false), mobile-breakpoint(string=768px), navigation-placement(start|end=start), nav-open(boolean=false), view(mobile|desktop=desktop), disable-sticky(string), nonce(string)
**Slots:** default, banner, header, subheader, menu, navigation-header, navigation, navigation-footer, navigation-toggle, navigation-toggle-icon, main-header, main-footer, aside, skip-to-content, footer
**Methods:** showNavigation(), hideNavigation(), toggleNavigation()
**Deprecated methods, never write in new code:** visiblePixelsInViewport() (Work out the visible height from getBoundingClientRect() and window.innerHeight instead. Removed in the next major.)
**Parts:** page, banner, header, subheader, body, menu, navigation, navigation-desktop, navigation-header, navigation-footer, navigation-toggle, navigation-toggle-icon, drawer, main, main-header, main-content, main-footer, aside, skip-to-content, footer
**CSS:** --menu-width(auto), --main-width(1fr), --aside-width(auto), --banner-height(0px), --header-height(0px), --subheader-height(0px)

## CopyButton
Actions | free | Copies text data to the clipboard when clicked
wa-copy-button -> <CopyButton> (selector: k-copy-button)

**Props:** value(string=''), from(string=''), disabled(boolean=false), copy-label(string=''), success-label(string=''), error-label(string=''), feedback-duration(number=1000), tooltip(full|copy|none=full), tooltip-placement(top|right|bottom|left=top)
**Outputs:** (copy), (error)
**Slots:** default, copy-icon, success-icon, error-icon
**Parts:** button, copy-icon, success-icon, error-icon, feedback, copy-button
**Requires:** Icon, Tooltip

## Details
Organization | free | Shows a brief summary and expands to show additional content
wa-details -> <Details> (selector: k-details)

**Props:** open(boolean=false), summary(string), disabled(boolean=false), appearance(filled|outlined|filled-outlined|plain=outlined), icon-placement(start|end=end), name(string)
**Outputs:** (showEvent), (afterShow), (hideEvent), (afterHide)
**Slots:** default, summary, expand-icon, collapse-icon
**Methods:** show(), hide()
**Parts:** details, header, summary, icon, content
**CSS:** --spacing, --show-duration(var(--wa-transition-normal)), --hide-duration(var(--wa-transition-normal))
**Requires:** Icon

## Divider
Layout | free | Dividers are used to visually separate content
wa-divider -> <Divider> (selector: k-divider)

**Props:** orientation(horizontal|vertical=horizontal), label-placement(start|center|end=center)
**Slots:** default
**Parts:** label
**CSS:** --color, --width, --spacing, --label-spacing, --label-offset

## Drawer
Overlays | free | Drawers slide in from a container edge to expose additional options
wa-drawer -> <Drawer> (selector: k-drawer)

**Props:** open(boolean=false), label(string=''), placement(top|end|bottom|start=end), light-dismiss(boolean=false), without-header(boolean=false)
**Outputs:** (show), (afterShow), (hide), (afterHide)
**Slots:** default, label, header-actions, footer
**Parts:** dialog, header, header-actions, title, close-button, close-button__button, body, footer
**CSS:** --spacing, --size, --backdrop-color(var(--wa-color-overlay-modal)), --backdrop-filter(none), --show-duration(var(--wa-transition-normal)), --hide-duration(var(--wa-transition-normal))
**Requires:** Icon

## Dropdown
Overlays | free | Dropdowns expose additional content that pops up when the user interacts with a trigger
wa-dropdown -> <Dropdown> (selector: k-dropdown)

**Props:** open(boolean=false), placement(top|top-start|top-end|bottom|bottom-start|bottom-end|right|right-start|right-end|left|left-start|left-end=bottom-start), disabled(boolean=false, deprecated), stay-open-on-select(boolean=false, deprecated), distance(number=0), skidding(number=0), hoist(boolean=false, deprecated), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l)
**Outputs:** (show), (afterShow), (hide), (afterHide), (select)
**Slots:** default, trigger
**Parts:** menu
**CSS:** --show-duration, --hide-duration
**Requires:** Popup

## DropdownItem
Overlays | free | Dropdown items are used inside dropdowns to represent individual menu items
wa-dropdown-item -> <DropdownItem> (selector: wa-dropdown-item inside k-dropdown; k-dropdown-item is deprecated)

**Props:** type(normal|checkbox=normal), checked(boolean=false), value(string), disabled(boolean=false), loading(boolean=false, deprecated), variant(default|danger=default), href(string), target(_blank|_parent|_self|_top), rel(string), download(string)
**Outputs:** (blur), (focus)
**Slots:** default, icon, details, submenu
**Methods:** openSubmenu(), closeSubmenu()
**Parts:** checkmark, icon, label, details, submenu-icon, submenu
**Requires:** Icon

## FormatBytes
Formatting | free | Formats a number as a human-readable byte value
wa-format-bytes -> <FormatBytes> (selector: k-format-bytes)

**Props:** value(number=0), unit(byte|bit=byte), display(long|short|narrow=short), lang(string)

## FormatDate
Formatting | free | Formats a date/time using the Intl.DateTimeFormat API
wa-format-date -> <FormatDate> (selector: k-format-date)

**Props:** date(string), weekday(narrow|short|long), era(narrow|short|long), year(numeric|2-digit), month(numeric|2-digit|narrow|short|long), day(numeric|2-digit), hour(numeric|2-digit), minute(numeric|2-digit), second(numeric|2-digit), hour-format(auto|12|24=auto), time-zone-name(short|long), time-zone(string), lang(string)

## FormatNumber
Formatting | free | Formats a number using the Intl.NumberFormat API
wa-format-number -> <FormatNumber> (selector: k-format-number)

**Props:** value(number=0), type(currency|decimal|percent=decimal), currency(string=USD), currency-display(symbol|narrowSymbol|code|name=symbol), minimum-integer-digits(number), minimum-fraction-digits(number), maximum-fraction-digits(number), minimum-significant-digits(number), maximum-significant-digits(number), without-grouping(boolean=false), lang(string)

## Include
Utilities | free | Includes give you the power to embed external HTML files into the page
wa-include -> <Include> (selector: k-include)

**Props:** src(string), mode(cors|no-cors|same-origin=cors), allow-scripts(boolean=false), without-fragment(boolean=false)
**Outputs:** (load), (includeError)

## IntersectionObserver
Utilities | free | Observes changes in the intersection of a target element with an ancestor
wa-intersection-observer -> <IntersectionObserver> (selector: k-intersection-observer)

**Props:** disabled(boolean=false), once(boolean=false), threshold(string=0), root(string), root-margin(string=0px), intersect-class(string)
**Outputs:** (intersect)
**Slots:** default

## Markdown
Display | free | Renders markdown content in plain HTML
wa-markdown -> <Markdown> (selector: k-markdown)

**Props:** tab-size(number=4)
**Methods:** getMarked(), updateAll(), renderMarkdown()

## MutationObserver
Utilities | free | Observes changes to a target element and emits events when they occur
wa-mutation-observer -> <MutationObserver> (selector: k-mutation-observer)

**Props:** attr(string), attr-old-value(boolean=false), char-data(boolean=false), char-data-old-value(boolean=false), child-list(boolean=false), disabled(boolean=false), subtree(boolean=false, deprecated)
**Outputs:** (mutation)
**Slots:** default

## ResizeObserver
Utilities | free | Reports changes to the dimensions of an element
wa-resize-observer -> <ResizeObserver> (selector: k-resize-observer)

**Props:** disabled(boolean=false)
**Outputs:** (resize)
**Slots:** default

## Popover
Overlays | free | Popovers display additional content when users interact with a trigger element
wa-popover -> <Popover> (selector: k-popover)

**Props:** open(boolean=false), disabled(boolean=false, deprecated), placement(top|top-start|top-end|bottom|bottom-start|bottom-end|right|right-start|right-end|left|left-start|left-end=top), trigger(string=click, deprecated), distance(number=8), skidding(number=0), with-arrow(boolean=false, deprecated), without-arrow(boolean=false), for(string)
**Outputs:** (showEvent), (afterShow), (hideEvent), (afterHide)
**Slots:** default
**Methods:** show(), hide()
**Parts:** dialog, body, popup, popup__popup, popup__arrow
**CSS:** --arrow-size(0.375rem), --max-width(25rem), --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast))
**Requires:** Popup

## Popup
Overlays | free | Popup is a utility component for positioning elements relative to an anchor
wa-popup -> <Popup> (selector: k-popup)

**Props:** active(boolean=false), anchor(string), placement(top|top-start|top-end|bottom|bottom-start|bottom-end|right|right-start|right-end|left|left-start|left-end=top), strategy(absolute|fixed=absolute, deprecated), distance(number=0), skidding(number=0), arrow(boolean=false), arrow-placement(start|end|center|anchor=anchor), arrow-padding(number=10), boundary(viewport|scroll=viewport), flip(boolean=false), flip-fallback-placements(string), flip-fallback-strategy(best-fit|initial=best-fit), flip-padding(number=0), shift(boolean=false), shift-padding(number=0), auto-size(horizontal|vertical|both), sync(width|height|both), auto-size-padding(number=0), hover-bridge(boolean=false)
**Outputs:** (repositionEvent)
**Slots:** default, anchor
**Methods:** reposition()
**Parts:** arrow, popup, hover-bridge
**CSS:** --arrow-size(6px), --popup-border-width, --arrow-color(black), --auto-size-available-width, --auto-size-available-height, --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast))

## ProgressBar
Progress | free | Progress bars are used to show the completion of a task or operation
wa-progress-bar -> <ProgressBar> (selector: k-progress-bar)

**Props:** value(number=0), indeterminate(boolean=false), label(string='')
**Slots:** default
**Parts:** progress-bar, indicator, label
**CSS:** --track-height(1rem), --track-color(var(--wa-color-neutral-fill-normal)), --indicator-color(var(--wa-color-brand-fill-loud))

## ProgressRing
Progress | free | Progress rings are used to show the completion of a task in a circular format
wa-progress-ring -> <ProgressRing> (selector: k-progress-ring)

**Props:** value(number=0), label(string='')
**Slots:** default
**Parts:** progress-ring, label, track, indicator
**CSS:** --size, --track-width, --track-color, --indicator-width, --indicator-color, --indicator-transition-duration

## QrCode
Display | free | Generates QR codes for encoding text, URLs, or data
wa-qr-code -> <QrCode> (selector: k-qr-code)

**Props:** value(string=''), label(string=''), size(number=128), fill(string='', deprecated), background(string='', deprecated), radius(number=0), error-correction(L|M|Q|H=H), image(string), image-background(string), image-coverage(number)
**Parts:** qr-code

## RadioGroup
Form Controls | free | Radio groups are used to group multiple radios so only one can be selected
wa-radio-group -> <RadioGroup> (selector: k-radio-group)

**Props:** label(string=''), hint(string=''), name(string), value(string), size(xs|s|m|l|xl, deprecated values small->s|medium->m|large->l), required(boolean=false), orientation(horizontal|vertical=vertical), disabled(boolean=false), invalid(boolean=false, deprecated), help-text(string='', deprecated), custom-error(string)
**Outputs:** (inputEvent), (change), (invalidEvent)
**Slots:** default, label, hint
**Methods:** focus()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control, form-control-label, form-control-input, hint
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** ButtonGroup

## Radio
Form Controls | free | Radios allow the user to select a single option from a group
wa-radio -> <Radio> (selector: k-radio)

**Props:** value(string), disabled(boolean=false), size(xs|s|m|l|xl, deprecated values small->s|medium->m|large->l), appearance(default|button=default), name(string), custom-error(string)
**Outputs:** (blur), (focus)
**Slots:** default
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** control, checked-icon, label
**CSS:** --checked-icon-color, --checked-icon-scale
**Requires:** Icon

## RandomContent
Display | free | Randomly selects and displays one or more of its child elements
wa-random-content -> <RandomContent> (selector: k-random-content)

**Props:** items(number=1), mode(random|unique|sequence=unique), autoplay(boolean=false), autoplay-interval(number=3000), animation(none|fade|fade-up|fade-down|fade-left|fade-right=none)
**Outputs:** (contentChange)
**Slots:** default
**Methods:** randomize()
**CSS:** --animation-duration, --animation-easing, --animation-translate

## Rating
Form Controls | free | Ratings give users a way to quickly view and provide feedback
wa-rating -> <Rating> (selector: k-rating)

**Props:** label(string=''), value(number=0), default-value(number=0), max(number=5), precision(number=1), readonly(boolean=false), disabled(boolean=false), name(string), required(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), custom-error(string)
**Outputs:** (change), (hover), (invalid)
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** rating
**CSS:** --symbol-color, --symbol-color-active, --symbol-spacing
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** Icon

## RelativeTime
Formatting | free | Outputs a localized time phrase relative to the current date and time
wa-relative-time -> <RelativeTime> (selector: k-relative-time)

**Props:** date(string), format(long|short|narrow=long), numeric(always|auto=auto), sync(boolean=false), lang(string)

## Scroller
Layout | free | Adds a scrollable container with optional shadow indicators
wa-scroller -> <Scroller> (selector: k-scroller)

**Props:** orientation(horizontal|vertical=horizontal), with-scroll-indicator(boolean=false, deprecated), without-scrollbar(boolean=false), without-shadow(boolean=false)
**Slots:** default
**Parts:** content, start-shadow, end-shadow
**CSS:** --shadow-color(var(--wa-color-surface-default)), --shadow-size(2rem)

## Select
Form Controls | free | Selects allow you to choose items from a menu of predefined options
wa-select -> <Select> (selector: k-select)

**Props:** name(string=''), value(string), appearance(filled|outlined|filled-outlined=outlined), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), placeholder(string=''), multiple(boolean=false), max-options-visible(number=3), disabled(boolean=false), with-clear(boolean=false), open(boolean=false), hoist(boolean=false, deprecated), placement(top|bottom=bottom), pill(boolean=false), label(string=''), hint(string=''), required(boolean=false), invalid(boolean=false, deprecated), help-text(string='', deprecated), custom-error(string)
**Outputs:** (inputEvent), (change), (focusEvent), (blurEvent), (clear), (showEvent), (afterShow), (hideEvent), (afterHide), (invalidEvent)
**Slots:** default, label, start, end, clear-icon, expand-icon, hint
**Methods:** show(), hide(), focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control, form-control-label, form-control-input, hint, combobox, start, end, display-input, listbox, tags, tag, tag__content, tag__remove-button, tag__remove-button__button, clear-button, expand-icon
**CSS:** --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast)), --tag-max-size(10ch)
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** Icon, Option, Popup, Tag

## Option
Form Controls | free | Options define the selectable items within various form controls
wa-option -> <Option> (selector: k-option)

**Props:** value(string=''), disabled(boolean=false), selected(boolean=false), label(string)
**Slots:** default, start, end
**Parts:** checked-icon, label, start, end
**CSS:** --current-text-color
**Requires:** Icon

## Skeleton
Display | free | Skeletons are used to provide a visual representation of where content will eventually load
wa-skeleton -> <Skeleton> (selector: k-skeleton)

**Props:** effect(pulse|sheen|none=none)
**Parts:** indicator
**CSS:** --color, --sheen-color

## Slider
Form Controls | free | Sliders allow the user to select a value within a range
wa-slider -> <Slider> (selector: k-slider)

**Props:** name(string), value(number), label(string=''), hint(string=''), min(number=0), max(number=100), step(number=1), orientation(horizontal|vertical=horizontal), disabled(boolean=false), readonly(boolean=false), range(boolean=false), min-value(number), max-value(number), indicator-offset(number), with-markers(boolean=false), with-tooltip(boolean=false), tooltip-distance(number=8), tooltip-placement(top|right|bottom|left=top), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), autofocus(boolean=false), custom-error(string), valueFormatter(function, javascript-only)
**Outputs:** (change), (blurEvent), (focusEvent), (inputEvent), (invalid)
**Slots:** label, hint, reference
**Methods:** focus(), blur(), stepDown(), stepUp()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** label, hint, slider, track, indicator, markers, marker, references, thumb, thumb-min, thumb-max, tooltip, tooltip__tooltip, tooltip__body, tooltip__arrow
**CSS:** --track-size(0.75em), --marker-width(0.1875em), --marker-height(0.1875em), --thumb-width(1.25em), --thumb-height(1.25em)
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## Spinner
Progress | free | Spinners are used to show the progress of an indeterminate operation
wa-spinner -> <Spinner> (selector: k-spinner)

**Props:** none
**Parts:** spinner
**CSS:** --track-width, --track-color, --indicator-color, --speed

## SplitPanel
Layout | free | Split panels display two adjacent panels with a divider for resizing
wa-split-panel -> <SplitPanel> (selector: k-split-panel)

**Props:** position(number=50), position-in-pixels(number), orientation(horizontal|vertical=horizontal), primary(start|end), disabled(boolean=false), snap(string), snap-threshold(number=12)
**Outputs:** (reposition)
**Slots:** start, end, divider
**Parts:** start, end, panel, divider
**CSS:** --divider-width(4px), --divider-hit-area(12px), --min(0), --max(100%)
**Requires:** Icon

## Switch
Form Controls | free | Switches allow the user to toggle an option on or off
wa-switch -> <Switch> (selector: k-switch)

**Props:** name(string), value(string), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), disabled(boolean=false), checked(boolean=false), required(boolean=false), hint(string=''), title(string), custom-error(string)
**Outputs:** (change), (inputEvent), (blurEvent), (focusEvent), (invalid)
**Slots:** default, hint
**Methods:** click(), focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** switch, control, thumb, label, hint
**CSS:** --width, --height, --thumb-size
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## TabGroup
Navigation | free | Tab groups organize content into a container that shows one section at a time
wa-tab-group -> <TabGroup> (selector: k-tab-group)

**Props:** placement(top|bottom|start|end=top), activation(auto|manual=auto), without-scroll-controls(boolean=false), active(string)
**Outputs:** (tabShow), (tabHide)
**Slots:** default, nav
**Parts:** tab-group, nav, tabs, body, scroll-button, scroll-button-start, scroll-button-end, scroll-button__button
**CSS:** --indicator-color, --track-color, --track-width
**Requires:** Icon

## Tab
Navigation | free | Tabs are used inside tab groups to represent selectable tabs
wa-tab -> <Tab> (selector: wa-tab inside k-tab-group; k-tab is deprecated)

**Props:** panel(string), disabled(boolean=false)
**Slots:** default
**Parts:** tab
**Requires:** Icon

## TabPanel
Navigation | free | Tab panels are used inside tab groups to display content for each tab
wa-tab-panel -> <TabPanel> (selector: wa-tab-panel inside k-tab-group; k-tab-panel is deprecated)

**Props:** name(string=''), active(boolean=false)
**Slots:** default
**Parts:** tab-panel
**CSS:** --padding

## Stepper
Navigation | free | Steppers walk users through a multi-stage process and show where they are in it
wa-stepper -> <Stepper> (selector: k-stepper)

**Props:** active(string=''), orientation(horizontal|vertical|auto=horizontal), linear(boolean=false), clickable(boolean=false), label(string='')
**Outputs:** (beforeStepChange), (stepChange)
**Slots:** default
**Methods:** goTo(), next(), previous()
**Parts:** stepper, summary, steps
**CSS:** --gap(var(--wa-space-l)), --marker-size(2em), --connector-color(var(--wa-color-neutral-fill-normal)), --connector-color-active, --connector-width(var(--wa-border-width-m)), --connector-gap(0.35em)
**Requires:** Step

## Step
Navigation | free | Steps are the individual stages of a stepper, each with a label and a status
wa-step -> <Step> (selector: wa-step inside k-stepper; k-step is deprecated)

**Props:** name(string=''), completed(boolean=false), loading(boolean=false), disabled(boolean=false), variant(neutral|brand|success|warning|danger=brand), attention(none|pulse|bounce=none), active(boolean=false)
**Slots:** default, description, icon
**Parts:** step, connector, button, marker, spinner, content, label, status, description
**CSS:** --pulse-color

## Tag
Display | free | Tags are used as labels to organize things or indicate selections
wa-tag -> <Tag> (selector: k-tag)

**Props:** appearance(accent|filled|outlined|filled-outlined=filled-outlined), pill(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), variant(brand|neutral|success|warning|danger=neutral), with-remove(boolean=false)
**Outputs:** (remove)
**Slots:** default
**Parts:** content, remove-button, remove-button__button
**Requires:** Icon

## TagInput
Form Controls | free | Tag inputs collect a list of short values, such as keywords or labels, as removable tags
wa-tag-input -> <TagInput> (selector: k-tag-input)

**Props:** label(string=''), hint(string=''), value(string), placeholder(string=''), delimiter(string=,), max-tags(number), min-tags(number), allow-duplicates(boolean=false), with-clear(boolean=false), appearance(filled|outlined|filled-outlined=outlined), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), pill(boolean=false), required(boolean=false), readonly(boolean=false), disabled(boolean=false), name(string), autocomplete(string), autocapitalize(off|none|on|sentences|words|characters), enterkeyhint(enter|done|go|next|previous|search|send), inputmode(none|text|decimal|numeric|tel|search|email|url), autocorrect(boolean), spellcheck(boolean), custom-error(string)
**Outputs:** (inputEvent), (change), (blurEvent), (focusEvent), (create), (clear), (invalid)
**Slots:** label, start, end, clear-icon, hint
**Methods:** focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control-label, tag-input, start, tags, tag, tag__content, tag__remove-button, tag__remove-button__button, input, clear-button, end, hint
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)
**Requires:** Icon, Tag

## Textarea
Form Controls | free | Textareas collect multi-line text data from the user
wa-textarea -> <Textarea> (selector: k-textarea)

**Props:** name(string), value(string), appearance(filled|outlined|filled-outlined=outlined), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), label(string=''), hint(string=''), placeholder(string=''), rows(number=4), resize(none|vertical|horizontal|both|auto=vertical), disabled(boolean=false), readonly(boolean=false), required(boolean=false), minlength(number), maxlength(number), spellcheck(boolean), with-count(boolean=false), title(string), autocomplete(string), autocapitalize(off|none|on|sentences|words|characters), autofocus(boolean=false), enterkeyhint(enter|done|go|next|previous|search|send), inputmode(none|text|decimal|numeric|tel|search|email|url), autocorrect(boolean), custom-error(string)
**Outputs:** (blurEvent), (change), (focusEvent), (inputEvent), (invalid)
**Slots:** label, hint
**Methods:** focus(), blur(), select(), scrollPosition(), setSelectionRange(), setRangeText()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control-label, hint, textarea, textarea-wrapper, textarea-adjuster, count
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## Tooltip
Overlays | free | Tooltips display additional information based on a specific action
wa-tooltip -> <Tooltip> (selector: k-tooltip)

**Props:** placement(top|top-start|top-end|bottom|bottom-start|bottom-end|right|right-start|right-end|left|left-start|left-end=top), disabled(boolean=false), distance(number=8), open(boolean=false), skidding(number=0), trigger(string=hover focus), without-arrow(boolean=false), show-delay(number=150), hide-delay(number=0), for(string)
**Outputs:** (showEvent), (afterShow), (hideEvent), (afterHide)
**Slots:** default
**Methods:** show(), hide()
**Parts:** tooltip, tooltip__popup, tooltip__arrow, body
**CSS:** --max-width
**Requires:** Popup

## Tree
Navigation | free | Trees allow you to display a hierarchical list of selectable tree items
wa-tree -> <Tree> (selector: k-tree)

**Props:** selection(single|multiple|leaf|leaf-multiple=single)
**Outputs:** (selectionChange)
**Slots:** default, expand-icon, collapse-icon
**Parts:** tree
**CSS:** --indent-size(var(--wa-space-m)), --indent-guide-color(var(--wa-color-surface-border)), --indent-guide-offset(0), --indent-guide-style(solid), --indent-guide-width(0)

## TreeItem
Navigation | free | Tree items are used inside trees to represent hierarchical items
wa-tree-item -> <TreeItem> (selector: wa-tree-item inside k-tree; k-tree-item is deprecated)

**Props:** expanded(boolean=false), selected(boolean=false), disabled(boolean=false), lazy(boolean=false)
**Outputs:** (expand), (afterExpand), (collapse), (afterCollapse), (lazyChange), (lazyLoad)
**Slots:** default, expand-icon, collapse-icon
**Methods:** getChildrenItems()
**Parts:** tree-item, item, indentation, expand-button, spinner, spinner__spinner, label, children, checkbox, checkbox__checkbox, checkbox__control, checkbox__checked-icon, checkbox__indeterminate-icon, checkbox__label
**CSS:** --show-duration(var(--wa-transition-normal)), --hide-duration(var(--wa-transition-normal))
**Requires:** Icon, Checkbox, Spinner

## ZoomableFrame
Display | free | Zoomable frames display iframe content with zoom controls
wa-zoomable-frame -> <ZoomableFrame> (selector: k-zoomable-frame)

**Props:** src(string), srcdoc(string), zoom(number=1), zoom-levels(string=25% 50% 75% 100% 125% 150% 175% 200%), allowfullscreen(boolean=false), loading(eager|lazy=eager), without-controls(boolean=false), without-interaction(boolean=false), sandbox(string), referrerpolicy(string), allow(string), name(string), label(string='')
**Outputs:** (load), (error)
**Slots:** zoom-in-icon, zoom-out-icon
**Methods:** zoomIn(), zoomOut()
**Parts:** iframe, controls, zoom-in-button, zoom-out-button
**Requires:** ButtonGroup, Icon

## Callout
Display | free | Callouts are used to display important messages inline
wa-callout -> <Callout> (selector: k-callout)

**Props:** appearance(accent|filled|outlined|plain|filled-outlined), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), variant(brand|neutral|success|warning|danger=brand)
**Slots:** default, icon
**Parts:** icon, message

## FileInput
Form Controls | pro | A drop area to choose files from the device for a form
wa-file-input -> <FileInput> (selector: k-file-input)

**Props:** label(string), hint(string), accept(string), capture(user|environment), multiple(boolean=false), disabled(boolean=false), required(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), name(string), custom-error(string)
**Outputs:** (inputEvent), (change), (focusEvent), (blurEvent), (invalid)
**Slots:** label, hint, dropzone
**Methods:** focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control-label, hint, file-input, dropzone, dropzone-icon, dropzone-text, file-list, file, file-thumbnail, file-image, file-icon, file-details, file-name, file-size, remove-button, remove-button__button
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## NumberInput
Form Controls | free | Number inputs allow users to enter numeric values with optional step controls
wa-number-input -> <NumberInput> (selector: k-number-input)

**Props:** label(string), hint(string), value(number), min(number), max(number), step(number=1), disabled(boolean=false), required(boolean=false), placeholder(string), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), appearance(filled|outlined|filled-outlined=outlined), pill(boolean=false), without-steppers(boolean=false), title(string), name(string), readonly(boolean=false), autocomplete(string), autofocus(boolean=false), enterkeyhint(enter|done|go|next|previous|search|send), inputmode(numeric|decimal), custom-error(string)
**Outputs:** (inputEvent), (change), (blurEvent), (focusEvent), (beforeinput), (invalid)
**Slots:** label, start, end, increment-icon, decrement-icon, hint
**Methods:** focus(), blur(), select(), stepUp(), stepDown()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control-label, hint, number-input, input, start, end, stepper, stepper-increment, stepper-decrement
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## OtpInput
Form Controls | free | OTP inputs collect one-time passcodes, PINs, and other fixed-length codes, one character per segment
wa-otp-input -> <OtpInput> (selector: k-otp-input)

**Props:** label(string=''), hint(string=''), value(string), length(number=6), format(string=''), type(numeric|alpha|alphanumeric=numeric), case(preserve|upper|lower=preserve), appearance(outlined|filled|filled-outlined|contained=outlined), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), mask(boolean=false), with-mask(boolean=false), autocomplete(string=one-time-code), autosubmit(boolean=false), required(boolean=false), readonly(boolean=false), disabled(boolean=false), name(string), autofocus(boolean=false), custom-error(string)
**Outputs:** (inputEvent), (change), (focusEvent), (blurEvent), (complete), (clearEvent), (invalid)
**Slots:** label, hint
**Methods:** clear(), focus(), blur(), select()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** label, hint, segments, segment, segment-literal
**CSS:** --segment-size(2.5em), --segment-gap(var(--wa-space-xs)), --segment-border-radius(var(--wa-form-control-border-radius)), --mask-char('•')
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## Sparkline
Display | pro | Sparklines are small inline data visualizations for showing trends
wa-sparkline -> <Sparkline> (selector: k-sparkline)

**Props:** data(string), label(string), appearance(gradient|line|solid=solid), trend(positive|negative|neutral), curve(linear|natural|step=linear)
**Parts:** sparkline, line, fill
**CSS:** --fill-color, --line-color, --line-width

## Chart
Data Display | pro | Renders interactive data visualisations including bars, lines, pies, and more via Chart.js
wa-chart -> <Chart> (selector: k-chart)

**Props:** label(string), description(string), type(bar|line|pie|doughnut|polarArea|radar|scatter|bubble=bar), x-label(string), y-label(string), legend-position(top|right|bottom|left|start|end=top), stacked(boolean=false), index-axis(x|y=x), grid(x|y|both|none=both), min(number), max(number), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## BarChart
Data Display | pro | Displays categorical data as horizontal or vertical rectangular bars scaled to their values
wa-bar-chart -> <BarChart> (selector: k-bar-chart)

**Props:** label(string), description(string), orientation(vertical|horizontal=vertical), x-label(string), y-label(string), legend-position(top|right|bottom|left|start|end=top), stacked(boolean=false), index-axis(x|y=x), grid(x|y|both|none=both), min(number), max(number), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## LineChart
Data Display | pro | Connects sequential data points to reveal trends and patterns over a continuous axis
wa-line-chart -> <LineChart> (selector: k-line-chart)

**Props:** label(string), description(string), x-label(string), y-label(string), legend-position(top|right|bottom|left|start|end=top), stacked(boolean=false), index-axis(x|y=x), grid(x|y|both|none=both), min(number), max(number), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## BubbleChart
Data Display | pro | Plots three-dimensional data using position and circle size to encode a third variable
wa-bubble-chart -> <BubbleChart> (selector: k-bubble-chart)

**Props:** label(string), description(string), x-label(string), y-label(string), legend-position(top|right|bottom|left|start|end=top), stacked(boolean=false), index-axis(x|y=x), grid(x|y|both|none=both), min(number), max(number), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## DoughnutChart
Data Display | pro | Shows proportional segments in a ring shape with an open center for summary content
wa-doughnut-chart -> <DoughnutChart> (selector: k-doughnut-chart)

**Props:** label(string), description(string), legend-position(top|right|bottom|left|start|end=top), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## PieChart
Data Display | pro | Divides a circle into wedges that represent each category's share of the whole
wa-pie-chart -> <PieChart> (selector: k-pie-chart)

**Props:** label(string), description(string), legend-position(top|right|bottom|left|start|end=top), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## PolarAreaChart
Data Display | pro | Arranges segments of equal angle but varying radius around a central point
wa-polar-area-chart -> <PolarAreaChart> (selector: k-polar-area-chart)

**Props:** label(string), description(string), legend-position(top|right|bottom|left|start|end=top), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## RadarChart
Data Display | pro | Maps multiple variables onto radial axes to compare profiles at a glance
wa-radar-chart -> <RadarChart> (selector: k-radar-chart)

**Props:** label(string), description(string), legend-position(top|right|bottom|left|start|end=top), stacked(boolean=false, deprecated), grid(x|y|both|none=both, deprecated), min(number, deprecated), max(number, deprecated), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## ScatterChart
Data Display | pro | Positions individual data points by two numeric axes to expose correlations
wa-scatter-chart -> <ScatterChart> (selector: k-scatter-chart)

**Props:** label(string), description(string), x-label(string), y-label(string), legend-position(top|right|bottom|left|start|end=top), stacked(boolean=false), index-axis(x|y=x), grid(x|y|both|none=both), min(number), max(number), without-animation(boolean=false), without-legend(boolean=false), without-tooltip(boolean=false)
**Slots:** default
**CSS:** --fill-color-1(color-mix(in srgb, var(--wa-color-blue-60) 40%, transparent)), --fill-color-2(color-mix(in srgb, var(--wa-color-pink-60) 40%, transparent)), --fill-color-3(color-mix(in srgb, var(--wa-color-green-60) 40%, transparent)), --fill-color-4(color-mix(in srgb, var(--wa-color-yellow-60) 40%, transparent)), --fill-color-5(color-mix(in srgb, var(--wa-color-purple-60) 40%, transparent)), --fill-color-6(color-mix(in srgb, var(--wa-color-orange-60) 40%, transparent)), --border-color-1(var(--wa-color-blue-60)), --border-color-2(var(--wa-color-pink-60)), --border-color-3(var(--wa-color-green-60)), --border-color-4(var(--wa-color-yellow-60)), --border-color-5(var(--wa-color-purple-60)), --border-color-6(var(--wa-color-orange-60)), --grid-color(var(--wa-color-neutral-border-quiet)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-s)), --grid-border-width(var(--wa-border-width-s)), --line-border-width(var(--wa-border-width-m)), --point-radius(var(--wa-border-width-m))

## Toast
Feedback | free | Container that manages and stacks lightweight notification banners at a chosen screen edge
wa-toast -> <Toast> (selector: k-toast)

**Props:** placement(top-start|top-center|top-end|bottom-start|bottom-center|bottom-end=top-end)
**Slots:** default
**Methods:** create()
**Parts:** stack
**CSS:** --gap(var(--wa-space-s)), --width(28rem)
**Requires:** ToastItem

## ToastItem
Feedback | free | A single notification banner that can be stacked inside a Toast container
wa-toast-item -> <ToastItem> (selector: wa-toast-item inside k-toast; k-toast-item is deprecated)

**Props:** variant(brand|success|warning|danger|neutral=neutral), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), duration(number=5000)
**Outputs:** (show), (afterShow), (hideEvent), (afterHide)
**Slots:** default, icon
**Methods:** hide()
**Parts:** toast-item, accent, icon, content, close-button, progress-ring, progress-ring__progress-ring, progress-ring__label, progress-ring__track, progress-ring__indicator, close-icon, close-icon__svg
**CSS:** --accent-width, --padding, --show-duration(var(--wa-transition-normal)), --hide-duration(var(--wa-transition-normal))

## Accordion
Organization | free | Accordions group related disclosure panels and control how many can be open at once
wa-accordion -> <Accordion> (selector: k-accordion)

**Props:** mode(single|single-collapsible|multiple=multiple), icon-placement(start|end=end), heading-level(string=3), appearance(filled|outlined|filled-outlined|plain=outlined)
**Outputs:** (expand), (afterExpand), (collapse), (afterCollapse)
**Slots:** default
**Methods:** expandAll(), collapseAll()
**Requires:** AccordionItem

## AccordionItem
Organization | free | Accordion items are the individual disclosure panels placed inside an accordion
wa-accordion-item -> <AccordionItem> (selector: wa-accordion-item inside k-accordion; k-accordion-item is deprecated)

**Props:** label(string=''), expanded(boolean=false), disabled(boolean=false)
**Slots:** default, label, icon
**Methods:** expand(), collapse(), toggle(), focus()
**Parts:** accordion-item, heading, button, label, icon, panel, content
**CSS:** --spacing(var(--wa-space-m)), --show-duration(var(--wa-transition-normal)), --hide-duration(var(--wa-transition-normal)), --easing(var(--wa-transition-easing))

## TimeInput
Form Controls | free | Time inputs collect a time of day from the user
wa-time-input -> <TimeInput> (selector: k-time-input)

**Props:** name(string=''), value(string), disabled(boolean=false), required(boolean=false), readonly(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), appearance(filled|outlined|filled-outlined=outlined), pill(boolean=false), label(string=''), hint(string=''), with-clear(boolean=false), with-now(boolean=false), min(string=''), max(string=''), step(number=60), hour-format(auto|12|24=auto), open(boolean=false), placement(top|top-start|top-end|bottom|bottom-start|bottom-end=bottom-start), distance(number=0), autocomplete(string), custom-error(string)
**Outputs:** (inputEvent), (change), (focusEvent), (blurEvent), (clear), (showEvent), (afterShow), (hideEvent), (afterHide), (invalid)
**Slots:** label, hint, start, end, clear-icon, expand-icon, footer
**Methods:** focus(), blur(), show(), hide()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control, form-control-label, form-control-input, hint, time-input, input-wrapper, start, end, input, segment, segment-literal, clear-button, expand-button, expand-icon, popup, columns, column, column-item, column-item-selected, now-button
**CSS:** --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast)), --column-item-height(2.25em), --column-width(3em)

## KnownDate
Form Controls | free | Known dates collect a calendar date the user already knows, such as a birthday
wa-known-date -> <KnownDate> (selector: k-known-date)

**Props:** name(string=''), value(string), disabled(boolean=false), required(boolean=false), readonly(boolean=false), size(xs|s|m|l|xl=m, deprecated values small->s|medium->m|large->l), appearance(filled|outlined|filled-outlined=outlined), pill(boolean=false), label(string=''), hint(string=''), min(string=''), max(string=''), locale(string=''), autocomplete(string), custom-error(string)
**Outputs:** (inputEvent), (change), (blurEvent), (focusEvent), (invalid)
**Slots:** label, hint
**Methods:** focus(), blur()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control, form-control-label, form-control-input, hint, known-date, fieldset, legend, fields, field, field-day, field-month, field-year, field-label, field-input

## Lightbox
Media | free | Shows the images and videos of a gallery one at a time, full screen, with captions and zoom
wa-lightbox -> <Lightbox> (selector: k-lightbox)

**Props:** open(boolean=false), index(number=0), label(string=''), loop(boolean=false), with-thumbnails(boolean=false), without-navigation(boolean=false), without-counter(boolean=false), without-zoom(boolean=false)
**Outputs:** (show), (afterShow), (hide), (afterHide), (itemChange)
**Slots:** default, actions, close-icon, previous-icon, next-icon, zoom-in-icon, zoom-out-icon
**Methods:** next(), previous(), zoomIn(), zoomOut()
**Parts:** dialog, backdrop, scroll-container, slide, image, video, toolbar, counter, zoom-button, close-button, navigation-button, navigation-button-previous, navigation-button-next, caption, thumbnails, thumbnail, thumbnail-active
**CSS:** --backdrop-color(var(--wa-color-overlay-media)), --backdrop-filter(blur(1rem)), --media-border-radius(0px), --controls-color(var(--wa-color-neutral-95)), --controls-background(rgb(0 0 0 / 0.5)), --show-duration(var(--wa-transition-slow)), --hide-duration(var(--wa-transition-slow)), --spacing(clamp(var(--wa-space-m), 3vw, var(--wa-space-2xl))), --slide-gap(var(--wa-space-xl)), --thumbnail-size(3.5rem)
**Requires:** LightboxItem

## LightboxItem
Media | free | One image or video of a lightbox, wrapped around the thumbnail that opens it
wa-lightbox-item -> <LightboxItem> (selector: k-lightbox-item)

**Props:** type(image|video=image), src(string=''), srcset(string=''), sizes(string=''), alt(string=''), caption(string=''), thumbnail(string=''), width(number), height(number)
**Slots:** default, play-icon
**Methods:** focus()
**Parts:** trigger, play-button

## Timeline
Organization | free | Lists events in the order they happened, along a line
wa-timeline -> <Timeline> (selector: k-timeline)

**Props:** orientation(horizontal|vertical|auto=vertical), marker-placement(start|end|alternate=start), marker-alignment(start|center=start), label(string='')
**Slots:** default
**Parts:** timeline
**CSS:** --gap(var(--wa-space-l)), --marker-size(1em), --icon-marker-size(2em), --connector-color(var(--wa-color-neutral-fill-normal)), --connector-width(var(--wa-border-width-m)), --connector-gap(0.35em)
**Requires:** TimelineItem

## TimelineItem
Organization | free | One event of a timeline, with a marker, its content and an optional opposite side
wa-timeline-item -> <TimelineItem> (selector: wa-timeline-item inside k-timeline)

**Props:** variant(neutral|brand|success|warning|danger=neutral)
**Slots:** default, opposite, icon
**Parts:** timeline-item, marker, connector, content, opposite
**CSS:** --marker-size, --icon-marker-size, --connector-gap

## CodeHighlighter
Display | free | Shows a piece of code in color, with a button that copies it
wa-code-highlighter -> <CodeHighlighter> (selector: k-code-highlighter)

**Props:** code(string=''), language(string=''), label(string=''), without-copy(boolean=false), without-dedent(boolean=false), wrap(boolean=false)
**Outputs:** (load), (error)
**Slots:** default
**Parts:** pre, code, copy-button, copy-button__button, copy-button__copy-icon, copy-button__success-icon, copy-button__error-icon, copy-button__feedback
**CSS:** --comment-color(light-dark(var(--wa-color-gray-40), var(--wa-color-gray-60))), --keyword-color(light-dark(var(--wa-color-purple-40), var(--wa-color-purple-60))), --operator-color(light-dark(var(--wa-color-gray-30), var(--wa-color-gray-80))), --string-color(light-dark(var(--wa-color-green-40), var(--wa-color-green-60))), --constant-color(light-dark(var(--wa-color-orange-40), var(--wa-color-orange-60))), --function-color(light-dark(var(--wa-color-blue-40), var(--wa-color-blue-60))), --type-color(light-dark(var(--wa-color-blue-40), var(--wa-color-blue-60))), --variable-color(light-dark(var(--wa-color-blue-40), var(--wa-color-blue-60))), --property-color(light-dark(var(--wa-color-blue-40), var(--wa-color-blue-60))), --tag-color(light-dark(var(--wa-color-purple-40), var(--wa-color-purple-60))), --selector-color(light-dark(var(--wa-color-purple-40), var(--wa-color-purple-60))), --inserted-color(light-dark(var(--wa-color-green-40), var(--wa-color-green-60))), --deleted-color(light-dark(var(--wa-color-red-40), var(--wa-color-red-60)))

## Counter
Formatting | free | Shows the time left until a date, or the time since one, in units from years to seconds
wa-counter -> <Counter> (selector: k-counter)

**Props:** date(string|Date), duration(number), direction(down|up=down), label(string=''), largest-unit(years|months|days|hours|minutes|seconds=days), smallest-unit(years|months|days|hours|minutes|seconds=seconds), format(long|short|narrow=long), without-labels(boolean=false), delimiter(string=''), paused(boolean=false), valueFormatter(function, javascript-only)
**Outputs:** (finish)
**Slots:** years, months, days, hours, minutes, seconds, finished
**Parts:** unit, value, label, delimiter

## NumberTicker
Formatting | free | Runs a number up or down to its value once it scrolls into view
wa-number-ticker -> <NumberTicker> (selector: k-number-ticker)

**Props:** value(number=0), start-value(number=0), duration(number=2000), delay(number=0), easing(string=cubic-bezier(0.16, 1, 0.3, 1)), eager(boolean=false), type(currency|decimal|percent=decimal), without-grouping(boolean=false), currency(string=USD), currency-display(symbol|narrowSymbol|code|name=symbol), minimum-integer-digits(number), minimum-fraction-digits(number), maximum-fraction-digits(number), minimum-significant-digits(number), maximum-significant-digits(number), valueFormatter(function, javascript-only)
**Outputs:** (finish)
**Methods:** restart()

## Ambiance
Display | free | Reads the colors of an image inside it, so everything around the image can match it
wa-ambiance -> <Ambiance> (selector: k-ambiance)

**Props:** recolor(brand)
**Outputs:** (load), (error)
**Slots:** default
**CSS:** --ambiance-1(var(--wa-color-neutral-fill-quiet)), --ambiance-2(var(--wa-color-neutral-fill-quiet)), --ambiance-3(var(--wa-color-neutral-fill-quiet)), --ambiance-4(var(--wa-color-neutral-fill-quiet)), --ambiance-5(var(--wa-color-neutral-fill-quiet)), --ambiance-on-1(var(--wa-color-neutral-on-quiet)), --ambiance-on-2(var(--wa-color-neutral-on-quiet)), --ambiance-on-3(var(--wa-color-neutral-on-quiet)), --ambiance-on-4(var(--wa-color-neutral-on-quiet)), --ambiance-on-5(var(--wa-color-neutral-on-quiet)), --ambiance-accent(var(--wa-color-brand-fill-loud)), --ambiance-on-accent(var(--wa-color-brand-on-loud)), --ambiance-lightest(var(--wa-color-neutral-95)), --ambiance-on-lightest(var(--wa-color-neutral-05)), --ambiance-darkest(var(--wa-color-neutral-05)), --ambiance-on-darkest(var(--wa-color-neutral-95))

## Video
Media | pro | Displays a video player with customizable controls, captions, and thumbnails
wa-video -> <Video> (selector: k-video, or wa-video inside k-video-playlist)

**Props:** controls(none|standard|full=standard), src(string), poster(string), title(string), thumbnails(string), playing(boolean=false), muted(boolean=false), volume(number=1), autoplay(boolean=false), loop(boolean=false), autoplay-muted(boolean=false), autoplay-on-visible(boolean=false), preload(auto|metadata|none=metadata), icon-library(string=system)
**Outputs:** (timeupdate), (playEvent), (pauseEvent), (volumechange), (error), (ended), (loadedmetadata)
**Slots:** default, controls-start, controls-after-play, poster-icon, play-icon, pause-icon, volume-icon, mute-icon, fullscreen-icon, exit-fullscreen-icon
**Methods:** play(), pause(), togglePlay(), toggleMute(), seek(), setVolume(), setPlaybackRate(), requestFullscreen(), exitFullscreen(), getVideoElement(), getState()
**Parts:** video-wrapper, body, player, video, controls, controls-overlay, timeline, thumbnail, poster-overlay, poster-play-button, video-title-overlay, caption-overlay, caption, timeline-track, timeline-indicator, timeline-thumb
**CSS:** --controls-color(white), --controls-background(var(--wa-color-surface-default)), --poster-play-button-background(var(--wa-color-surface-default))
**Requires:** Dropdown, DropdownItem, Popover, Slider, Button, Icon

## RichTextEditor
Form Controls | pro | A text field with formatting, links, images and tables, for use in forms
wa-rich-text-editor -> <RichTextEditor> (selector: k-rich-text-editor)

**Props:** name(string), value(string), format(html|markdown=html), label(string=''), hint(string=''), placeholder(string=''), size(xs|s|m|l|xl=m), appearance(filled|outlined|filled-outlined=outlined), disabled(boolean=false), readonly(boolean=false), required(boolean=false), minlength(number), maxlength(number), with-count(boolean=false), toolbar(string=block | bold italic format-menu | link image table | lists | undo redo), toolbar-placement(top|bottom=top), icon-library(string=system), disabled-features(string=''), heading-levels(string=1 2 3), text-colors(string|array), highlight-colors(string|array), link-target(string=''), link-rel(string=''), without-smart-punctuation(boolean=false), without-markdown-shortcuts(boolean=false), without-autolink(boolean=false), autocapitalize(off|none|on|sentences|words|characters), autocorrect(boolean), enterkeyhint(enter|done|go|next|previous|search|send), spellcheck(boolean), inputmode(none|text|decimal|numeric|tel|search|email|url), custom-error(string), imageProvider(function, javascript-only), embedProvider(function, javascript-only), suggestions(array, javascript-only)
**Outputs:** (inputEvent), (selectionchange), (change), (focusEvent), (blurEvent), (invalid), (select), (suggestionsError)
**Slots:** default, label, hint, actions, table-actions
**Methods:** runCommand(), isActive(), insertHtml(), insertText(), deleteSelection(), selectAll(), undo(), redo(), getSelection(), focus(), blur()
**Parts:** form-control-label, hint, count, rich-text-editor, toolbar, toolbar-button, toolbar-divider, content, link-popover, image-popover, embed-popover, color-menu, table-picker, table-menu, suggestion-menu, suggestion-item, suggestion-item-active
**CSS:** --content-min-height(8em), --content-max-height(none), --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast)), --shadow-color(var(--wa-form-control-background-color)), --shadow-size(2em)
**Form:** ControlValueAccessor -- `[(ngModel)]="value"` (FormsModule) or `[formControl]="ctrl"` (ReactiveFormsModule)

## DataGrid
Data Display | pro | A table for many rows, with sorting, filters, selection, pages, groups and server data
wa-data-grid -> <DataGrid> (selector: k-data-grid)

**Props:** data(array, javascript-only), columns(array, javascript-only), row-key(string), label(string), selectable(|single|multiple|none=none), selectableRows(function, javascript-only), selectedKeys(array, javascript-only), sort(array, javascript-only), without-sort-removal(boolean=false), sort-desc-first(boolean=false), max-multi-sort(number=0), filters(array, javascript-only), filter-debounce(number=250), with-search(boolean=false), searchTerm(string, javascript-only), searchFn(function, javascript-only), paginate(boolean=false), page(number=0), page-size(number=20), pageSizeOptions(array, javascript-only), dataSource(function, javascript-only), server(boolean=false), total(number=-1), loading(boolean=false), group-by(string|array), child-rows(string|function), filter-from-leaf-rows(boolean=false), rowDetail(function, javascript-only), expandedKeys(array, javascript-only), rowClass(function, javascript-only), columnOrder(array, javascript-only), resizable(boolean=false), reorderable(boolean=false), pinnable(boolean=false), with-column-menu(boolean=false), with-columns-menu(boolean=false), striped(boolean=false), appearance(outlined|plain=outlined), size(xs|s|m|l|xl=m)
**Outputs:** (sortChange), (rowSelect), (pageChange), (filterChange), (rowExpand), (rowCollapse), (dataRequest), (dataError), (columnMove), (columnResize), (columnVisibilityChange), (columnPin), (cellClick), (cellContextmenu)
**Slots:** empty, no-results, loading
**Methods:** pinColumn(), getColumnPin(), focus(), handlePageChange(), handleSearchTermChange(), handleColumnsChange(), expandRow(), collapseRow(), expandAllRows(), collapseAllRows(), getVisibleRows(), getProcessedRows(), getColumnFacets(), reload(), toggleColumn(), autoSizeColumn(), autoSizeColumns(), sizeColumnsToFit(), scrollToIndex(), getDataAsCsv(), exportDataAsCsv(), copySelectedRows(), getState(), setState(), resetState(), resetColumns()
**Parts:** data-grid, toolbar, search, select-all-checkbox, columns-menu, table, header, header-cell, sort-indicator, sort-number, resize-handle, column-menu, column-menu-button, filter-button, filter-panel, pin-indicator, drag-ghost, body, empty, no-results, row, cell, expand-button, row-detail, loading-overlay, live-region, group-row, group-value, group-count, footer-row, footer-cell, footer, pager, pager-button, page, page-current, ellipsis, first-button, previous-button, next-button, last-button, page-size
**CSS:** --accent-color(var(--wa-color-brand-fill-loud)), --background-color(var(--wa-color-surface-default)), --text-color(var(--wa-color-text-normal)), --border-color(var(--wa-color-surface-border)), --border-width(var(--wa-border-width-s)), --border-radius(var(--wa-border-radius-m)), --max-height(30rem), --row-height(3.5rem), --header-row-height(var(--row-height)), --cell-padding(var(--wa-space-m)), --header-background(var(--wa-color-surface-lowered)), --header-text-color(var(--wa-color-text-normal)), --row-hover-background(var(--wa-color-neutral-fill-normal)), --stripe-background(var(--wa-color-neutral-fill-quiet)), --selected-background(var(--wa-color-brand-fill-quiet)), --focus-ring(var(--wa-focus-ring)), --transition-duration(var(--wa-transition-normal)), --indent-size(1.25em)

## VideoPlaylist
Media | pro | Several videos in one player, with a list to choose from
wa-video-playlist -> <VideoPlaylist> (selector: k-video-playlist)

**Props:** controls(none|standard|full=full), icon-library(string=system)
**Outputs:** (videoChange)
**Slots:** default
**Methods:** next(), previous(), goTo()
**Parts:** video-playlist, playlist, playlist-item, playlist-thumbnail, playlist-title, playlist-duration
**Requires:** Video, Icon

## DatePicker
Form Controls | pro | A calendar on the page to pick a day or a range from
wa-date-picker -> <DatePicker> (selector: k-date-picker)

**Props:** mode(single|range=single), value(string), min(string), max(string), today(string), focused-date(string), view(months|days|years=days), months(1|2=1), page-by(single|months=months), first-day-of-week(auto|sun|mon|tue|wed|thu|fri|sat=auto), with-outside-days(boolean=false), with-week-numbers(boolean=false), weekday-format(narrow|short|long=short), disabled(boolean=false), readonly(boolean=false), disabled-dates(string), disabled-days-of-week(string), disable-past(boolean=false), disable-future(boolean=false), min-range(number=0), max-range(number=0), size(xs|s|m|l|xl=m), locale(string), isDateDisabled(function, javascript-only), dayContent(function, javascript-only)
**Outputs:** (inputEvent), (change), (focusDay), (viewChange)
**Slots:** previous-icon, next-icon, header, footer, day-YYYY-MM-DD
**Methods:** focus(), goToDate(), goToToday(), clear()
**Parts:** date-picker, header, title, nav, previous, next, months, month, month-label, weekdays, weekday, weeknumbers, weeknumber, grid, day, day-today, day-outside, day-weekend, day-disabled, day-selected, day-range-start, day-range-end, day-range-inner, day-range-preview, day-label, day-placeholder, view-grid, view-row, view-cell, view-item, view-item-today, view-item-selected, view-item-disabled, footer
**Requires:** Icon

## DateInput
Form Controls | pro | A segmented date field with an optional popup calendar, for use in forms
wa-date-input -> <DateInput> (selector: k-date-input)

**Props:** name(string), value(string), mode(single|range=single), label(string), hint(string), size(xs|s|m|l|xl=m), appearance(filled|outlined|filled-outlined=outlined), pill(boolean=false), required(boolean=false), readonly(boolean=false), disabled(boolean=false), autocomplete(string), with-clear(boolean=false), min(string), max(string), today(string), first-day-of-week(auto|sun|mon|tue|wed|thu|fri|sat=auto), disabled-dates(string), disabled-days-of-week(string), disable-past(boolean=false), disable-future(boolean=false), min-range(number=0), max-range(number=0), months(1|2=1), page-by(months|single=months), with-outside-days(boolean=false), with-week-numbers(boolean=false), weekday-format(narrow|short|long=short), open(boolean=false), placement(top|top-start|top-end|bottom|bottom-start|bottom-end=bottom-start), distance(number=0), custom-error(string), isDateDisabled(function, javascript-only), dayContent(function, javascript-only)
**Outputs:** (inputEvent), (change), (focusEvent), (blurEvent), (clearEvent), (showEvent), (afterShow), (hideEvent), (afterHide), (invalid)
**Slots:** label, hint, start, end, clear-icon, expand-icon, footer, previous-icon, next-icon, day-YYYY-MM-DD
**Methods:** focus(), blur(), show(), hide(), clear()
**Deprecated methods, never write in new code:** formStateRestoreCallback() (The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.); resetValidity() (Call setCustomValidity('') instead, which does the same. Removed in the next major.)
**Parts:** form-control, form-control-label, form-control-input, hint, date-input, input-wrapper, start, end, input, segment, segment-literal, range-separator, clear-button, expand-button, expand-icon, popup, date-picker, date-picker__date-picker, date-picker__header, date-picker__title, date-picker__previous, date-picker__next, date-picker__months, date-picker__month, date-picker__month-label, date-picker__weekdays, date-picker__weekday, date-picker__weeknumbers, date-picker__weeknumber, date-picker__grid, date-picker__day, date-picker__day-today, date-picker__day-outside, date-picker__day-weekend, date-picker__day-disabled, date-picker__day-selected, date-picker__day-range-start, date-picker__day-range-end, date-picker__day-range-inner, date-picker__day-range-preview, date-picker__day-label, date-picker__day-placeholder, date-picker__view-grid, date-picker__view-row, date-picker__view-cell, date-picker__view-item, date-picker__view-item-today, date-picker__view-item-selected, date-picker__view-item-disabled, date-picker__footer
**CSS:** --show-duration(var(--wa-transition-fast)), --hide-duration(var(--wa-transition-fast))
**Requires:** DatePicker, Icon, Popup

