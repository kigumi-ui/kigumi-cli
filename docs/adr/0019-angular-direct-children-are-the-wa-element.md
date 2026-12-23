# In Angular, a direct child is the `wa-*` element itself

Angular keeps a component's own tag in the page, so `<k-tab>` puts a host
element between `<wa-tab-group>` and `<wa-tab>`. Some Web Awesome parents
recognise only their direct children and treat such a container as empty.
React and Vue Templates render the `wa-*` element with nothing around it and
are not affected.

The Angular Templates of direct children therefore match the Web Awesome tag:
`<wa-tab panel="a">` inside `<k-tab-group>`, with `TabComponent` imported as
before. Everything else keeps its `k-` tag. The rule applies to Accordion
Item, Breadcrumb Item, Carousel Item, Dropdown Item, Step, Tab, Tab Panel,
Timeline Item, Toast Item, Tree Item, and to Video inside a Video Playlist.

`<k-tab>` and the other old child tags keep working as they do today, known
faults included, and are deprecated until the next major. `<k-video>` stays
for a Video on its own.

## Considered Options

**An extra attribute, `<wa-tab kTab>`** (rejected): shows that Kigumi is
involved, but is one more thing to forget, and Web Awesome examples no longer
carry over as they are.

**Keep `<k-tab>` and replace it with its inner element at runtime**
(rejected): the children were recognised at first, but a list no longer
followed its data when it was reordered.

**All Angular Templates on their `wa-*` element** (deferred): would probably
also fix `class` (#125) and `id` (#272) staying on the `k-*` tag, but every
Angular project would have to rewrite its markup. A candidate for the next
major.

**Wait for Web Awesome to search deeper** (rejected): no date, and Tab Group
and Dropdown are broken until then.

## Consequences

One component serves both tags. Its own template contains the Web Awesome tag
it matches, so its selector has to exclude that inner element
(`wa-tab:not([data-kigumi])`), or it would match itself.

On the `wa-*` tag Angular calls a `(focus)` or `(blur)` handler for the DOM
event and for an `@Output()` of the same name. The component must not emit
native events there, or handlers run twice.

A forgotten import is a compile error (NG8001), except in a component that
allows unknown tags with `CUSTOM_ELEMENTS_SCHEMA`.

The skills' rule against raw `wa-*` tags gets this one exception in Angular.
