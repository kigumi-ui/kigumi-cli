---
name: generate-component-wrapper
description: >
  Generate React, Vue and Angular wrapper templates for Web Awesome
  components from documentation. Use when the user wants to add a new Web Awesome
  component to the CLI templates, create component wrappers, generate
  from webawesome.com/docs, or scaffold a new wa-* wrapper.
user-invocable: true
allowed-tools: Read, Glob, Bash, WebFetch
---

# Generate Component Wrapper

This skill guides you through generating React, Vue and Angular wrapper templates for Web Awesome components by analyzing their documentation.

## When to Use

Use this skill when the user:

- Asks to add a new Web Awesome component (e.g., "add button-group to the CLI")
- Wants to generate templates from Web Awesome docs
- Provides a webawesome.com/docs/components/\* URL
- Mentions creating a wrapper for a wa-\* component

## Quick Start Workflow

```
1. [ ] Fetch and analyze Web Awesome documentation
2. [ ] Extract component metadata (props, events, methods, slots)
3. [ ] Detect component complexity (simple vs complex)
4. [ ] Generate registry entry
5. [ ] Generate the templates for React, Vue and Angular, write the React `.jsx`
6. [ ] Validate templates
```

The generators write the templates: `pnpm generate:metadata && pnpm generate:templates` emits the files for all three frameworks from the registry entry and the metadata, except React's `.jsx`: write that one by hand to match the generated `.tsx`. A generated file that needs something else gets it through its generator (`scripts/generate-{react,vue,angular}-templates.ts`), because `validate:generated-fresh` rejects a hand edit. Steps 5 and 6 describe what the output must look like.

## Step 1: Fetch Documentation

Use WebFetch to get the component documentation:

```
https://webawesome.com/docs/components/{componentName}
```

## Step 2: Extract Metadata

Parse the HTML to extract structured data. Web Awesome docs follow a consistent structure:

### Component Name & Tag

- **H1 heading**: Component display name (e.g., "Button Group")
- **Code tag under H1**: Web component tag (e.g., `<wa-button-group>`)
- **First paragraph**: Component description

### Props (Attributes & Properties table)

| Column                             | Extract                                |
| ---------------------------------- | -------------------------------------- |
| Name (both attribute and property) | `name` field                           |
| Type info                          | Parse to `type`, `values[]`, `default` |
| Description                        | `description` field                    |

**Type parsing examples:**

- `'horizontal' | 'vertical'` → `type: 'string', values: ['horizontal', 'vertical']`
- `boolean` → `type: 'boolean'`
- `number` → `type: 'number'`

### Events table

| Name      | Description       |
| --------- | ----------------- |
| `wa-show` | "Emitted when..." |

### Methods table

| Name     | Description    | Arguments              |
| -------- | -------------- | ---------------------- |
| `show()` | "Shows the..." | `options: ShowOptions` |

### Slots table

| Name        | Description      |
| ----------- | ---------------- |
| `(default)` | "Main content"   |
| `footer`    | "Footer content" |

### CSS Parts table

| Name     | Description  | CSS selector     |
| -------- | ------------ | ---------------- |
| `button` | "The button" | `::part(button)` |

### Dependencies

Look for "Dependencies" section listing sub-components like `<wa-button>`, `<wa-icon>`.

### Import Path

In "Importing" section, npm tab shows:

```typescript
import '@awesome.me/webawesome/dist/components/button-group/button-group.js';
```

## Step 3: Detect Complexity

**Simple component** if:

- No custom events (only standard: blur, focus, input, change)
- No custom methods (only standard: focus, blur, select)
- No state props needing sync (open, checked, value)

**Complex component** if:

- Has wa-\* events (e.g., wa-show, wa-hide)
- Has imperative methods (e.g., show(), hide(), requestClose())
- Has state props requiring synchronization

**Examples:**

- Simple: Button, Input, Card, Badge, Icon, Button Group
- Complex: Dialog, Drawer, Dropdown, Popover, Color Picker

## Step 4: Generate Registry Entry

Add to `src/utils/registry.ts` in the LOCAL_REGISTRY object:

```typescript
'button-group': {
  name: 'ButtonGroup',
  tagName: 'wa-button-group',
  category: inferCategory(metadata),
  description: 'Button groups organize related buttons',
  dependencies: [],
  files: {
    react: [
      'components/ButtonGroup.tsx',
      'types/button-group.d.ts',
    ],
  },
  props: [
    {
      name: 'label',
      type: 'string',
      default: "''",
      description: 'Accessible label for screen readers',
    },
  ],
  importPath: '@awesome.me/webawesome/dist/components/button-group/button-group.js',
  tier: 'free',
},
```

**Category inference:**

- Has "button" in name → 'Actions'
- Has "input", "select", "textarea" → 'Form Controls'
- Has "dialog", "drawer", "popover" → 'Overlays'
- Has "avatar", "badge", "icon" → 'Display'
- Default → 'Components'

## Step 5: Create React Templates

Create directory: `templates/react/{ComponentName}/`

### 5a. TypeScript Component (.tsx)

Templates are real `.tsx` files — no Handlebars layer. Write the literal component name and tag name directly; for the import path, write the canonical free-tier package (`@awesome.me/webawesome/dist/components/{slug}/{slug}.js`). The CLI rewrites it to the Pro package at `kigumi add` time when the project is on Pro.

**For simple components (e.g. Badge):**

```typescript
import { forwardRef, type HTMLAttributes } from 'react';
import clsx from 'clsx';
import './Badge.css';

let loadPromise: Promise<unknown> | null = null;
function ensureLoaded() {
  return (loadPromise ??= import('@awesome.me/webawesome/dist/components/badge/badge.js'));
}

export interface BadgeProps extends HTMLAttributes<HTMLElement> {
  // Generate from metadata.props
}

export const Badge = forwardRef<HTMLElement, BadgeProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <wa-badge ref={ref} class={clsx('Badge', className)} {...props}>
        {children}
      </wa-badge>
    );
  }
);

Badge.displayName = 'Badge';
```

**For complex components (with events/methods):** See `templates/react/Dialog/Dialog.tsx` as reference. Key additions: `useRef`, `useImperativeHandle`, `useEffect` for event listeners with cleanup.

### 5b. JavaScript Component (.jsx)

Same structure but with `import React from 'react'`, `React.forwardRef`, and JSDoc instead of TypeScript types.

### 5c. No Test File

Do not write a per-Template test: `pnpm validate:templates` rejects any file outside the Template set. The React, Vue and Angular function harnesses in `tests/unit/` prove every registry component's TypeScript Template from its metadata, and `validate:generated-fresh` Check C holds the `.jsx` / `.js.vue` to it, so a new component is covered once its registry entry and metadata exist.

### 5d. CSS File (.css)

Saved as `{Component}.css`. Include CSS Parts documentation as commented-out selectors.

## Step 6: Create Vue Templates

Create directory: `templates/vue/{ComponentName}/`

Vue templates follow a similar pattern. Reference the Vue template generator at `scripts/generate-vue-templates.ts` for the current approach.

### Vue Template Structure

- **TypeScript SFC** (`.vue`): `<script setup lang="ts">` with typed props via `defineProps`
- **JavaScript SFC** (`.js.vue`): `<script setup>` with runtime props
- **CSS file** (`.css`): Same as React

### Angular Template Structure

Create directory: `templates/angular/{ComponentName}/`, TypeScript only:

- **Component** (`{kebab-name}.component.ts`): standalone, selector `k-{kebab-name}` (a direct child also matches its `wa-*` tag), `CUSTOM_ELEMENTS_SCHEMA`, `@Input()` per prop, `@Output()` per event. Form controls implement `ControlValueAccessor`.
- **CSS file** (`{kebab-name}.component.css`): `:host { display: contents }`

`AGENTS.md` rules 8 to 11 cover selectors, event name collisions and form controls. The `k-*` host sits between a parent and its child: a Web Awesome parent that looks for `wa-*` among its direct or slotted children finds none. Check how a new parent component finds its items. If it needs direct children, add the child to `scripts/angular-direct-children.ts` (ADR 0019), with `oldTag: 'none'` for a new component, and to the pinned list in `tests/unit/angular-function-harness-registry.test.ts`.

## Step 7: Validate Templates

Check that generated templates:

- [ ] Use correct React import pattern (named for .tsx, default for .jsx)
- [ ] Use `class` on raw `<wa-*>` elements inside wrapper JSX (React < 19 custom element handling)
- [ ] Forward refs correctly
- [ ] Import Web Component JS file using the canonical free-tier path (`@awesome.me/webawesome/dist/components/{slug}/{slug}.js`); CLI rewrites to Pro at install time
- [ ] Event listeners have cleanup in useEffect
- [ ] No TypeScript errors (`pnpm typecheck:templates`; `pnpm test:e2e tests/e2e/consumer-tsc-react.test.ts`, and `-vue`, `-angular`, typecheck the `init` + `add --all` output)
- [ ] Function harnesses pass (`pnpm test`)
- [ ] Follow AGENTS.md patterns

Starter fixtures are not part of this: do not add the component to the Starter set or regenerate `tests/fixtures/starter-snapshots/` (`docs/adr/0004`). A docs wrapper and story are a showcase, not proof the Template works.

## Template Generation Helpers

### Props Interface Generation

```typescript
// From metadata:
{ name: 'variant', type: 'string', values: ['neutral', 'brand'], default: 'neutral', description: 'Visual variant' }

// Generates:
/** Visual variant */
variant?: 'neutral' | 'brand';
```

### Event Handler Generation (Complex)

```typescript
// From event: { name: 'wa-show', eventType: 'WaShowEvent', eventTypeModule: 'show' }
// The type is resolved by scripts/event-types.ts into the metadata. Never
// type a handler CustomEvent: Web Awesome's classes extend Event.

// Imports:
import type { WaShowEvent } from '@awesome.me/webawesome/dist/events/show.js';

// Props interface:
onShow?: (event: WaShowEvent) => void;

// Component body (with cleanup):
useEffect(() => {
  const el = elementRef.current;
  if (!el) return;
  const handleShow = (e: Event) => onShow?.(e as WaShowEvent);
  el.addEventListener('wa-show', handleShow);
  return () => el.removeEventListener('wa-show', handleShow);
}, [onShow]);
```

### Method Ref Generation (Complex)

```typescript
// Ref interface:
export interface {{name}}Ref {
  show: () => void;
  hide: () => void;
  element: HTMLElement | null;
}

// Component:
useImperativeHandle(ref, () => ({
  show: () => elementRef.current?.show?.(),
  hide: () => elementRef.current?.hide?.(),
  element: elementRef.current,
}), []);
```

## Common Pitfalls

1. **Use `class` on raw `<wa-*>` elements in wrapper templates** -- React < 19 has inconsistent custom element attribute handling; `class` is more reliable on raw web component tags. Note: this applies only to the wrapper's internal JSX, NOT to the consumer-facing API (consumers use `className` via HTMLAttributes).
2. **Remove `wa-` prefix from event props** — `wa-show` → `onShow`
3. **Add cleanup to event listeners** — Return cleanup function from useEffect
4. **Check tier restrictions** — Pro-only components go in tier: 'pro'
5. **Import web component JS** — Required for registration
6. **Use the canonical free-tier package literal** — the CLI handles the Pro swap; never bake `webawesome-pro` into a template
7. **All three frameworks required** — React, Vue AND Angular templates for every component

## Additional Resources

- Reference existing templates: `templates/react/Button/` (simple), `templates/react/Dialog/` (complex)
- Template generators: `scripts/generate-{react,vue,angular}-templates.ts`
- Registry format: `src/utils/registry.ts`
- Template patterns: See AGENTS.md "Component Template Pattern" section

## Output Format

When complete, show:

```
✓ Extracted metadata
  - Props: X
  - Events: X
  - Methods: X
  - Complexity: simple/complex

✓ Updated registry: src/utils/registry.ts
  - Added 'component-name' entry

✓ Created React templates:
  - templates/react/ComponentName/ComponentName.tsx
  - templates/react/ComponentName/ComponentName.jsx
  - templates/react/ComponentName/ComponentName.css

✓ Created Vue templates:
  - templates/vue/ComponentName/ComponentName.vue
  - templates/vue/ComponentName/ComponentName.js.vue
  - templates/vue/ComponentName/ComponentName.css

✓ Created Angular templates:
  - templates/angular/ComponentName/component-name.component.ts
  - templates/angular/ComponentName/component-name.component.css

Next steps:
1. Build CLI: pnpm build
2. Template proof: pnpm typecheck:templates && pnpm test (function harnesses),
   then pnpm test:e2e tests/e2e/consumer-tsc-react.test.ts (and -vue, -angular)
3. Optional smoke: kigumi add component-name --framework=react (or vue, angular)
4. Docs showcase (hand-maintained, easy to miss, not Template proof — see the
   "Before Adding New Component" checklist in AGENTS.md):
   - docs/src/components/ui/ComponentName/ wrapper + index.ts export
   - docs/src/stories/ComponentName.stories.tsx (argTypes, ChromaticOnly,
     interaction-tagged Default with play if the component emits events)
   - Add the story's name to INTERACTION_STORIES in
     docs/.storybook-test/interaction-stories.ts (interaction-test lane)
   - StorybookComponentGrid.tsx entry + 920x600 dark PNG in
     docs/src/assets/components/
   - Relevant kigumi-compose-* skill tables; component counts in
     templates/AGENTS.md and kigumi-angular/SKILL.md
```
