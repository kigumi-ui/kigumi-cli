/**
 * Component Registry
 *
 * PURPOSE: Handles fetching and managing component definitions.
 * Component definitions include metadata, props, CSS variables, and dependencies.
 *
 * EXPORTS:
 * - LOCAL_REGISTRY - Static registry of all available components
 * - getComponent() - Get a single component definition
 * - getAllComponents() - Get all component definitions
 * - getComponentNames() - Get list of component names
 * - hasComponent() - Check if component exists
 * - normalizeComponentName() - Canonicalize user input to the registry's PascalCase name
 *
 * NOTE: Type definitions moved to registry/types.ts for better modularity
 *
 * @see AGENTS.md for component template patterns
 * @see src/utils/registry/types.ts for type definitions
 */

import { WEB_AWESOME_FREE_PACKAGE } from '../constants.js';
import { toKebabCase } from './naming.js';
import type { MethodParameter } from './metadata-types.js';
import type {
  ComponentProp,
  ComponentDefinition,
  ComponentRegistry,
  DeprecatedMethod,
} from './registry/types.js';

export type { ComponentProp, ComponentDefinition, ComponentRegistry };

/**
 * The long `size` values Web Awesome 3.13 deprecated in favour of the short
 * ones, which its runtime warns about (issue #153). Kept as accepted values
 * until Kigumi's next major.
 */
const LONG_SIZES = { small: 's', medium: 'm', large: 'l' } as const;

const RESTORED_VALUE: MethodParameter = {
  name: 'state',
  type: 'string | File | FormData | null',
};
const RESTORE_MESSAGE =
  "The browser calls this itself when it restores a form; from your own code, set the control's props instead. Removed in the next major.";
const RESET_VALIDITY: DeprecatedMethod = {
  name: 'resetValidity',
  deprecated:
    "Call setCustomValidity('') instead, which does the same. Removed in the next major.",
};

/** Methods every form control still has but Web Awesome does not document. */
const FORM_CONTROL_METHODS: readonly DeprecatedMethod[] = [
  {
    name: 'formStateRestoreCallback',
    parameters: [
      RESTORED_VALUE,
      { name: 'reason', type: "'autocomplete' | 'restore'" },
    ],
    deprecated: RESTORE_MESSAGE,
  },
  RESET_VALIDITY,
];

/** The same on the date and time controls, whose callback takes no reason. */
const DATE_CONTROL_METHODS: readonly DeprecatedMethod[] = [
  {
    name: 'formStateRestoreCallback',
    parameters: [RESTORED_VALUE],
    deprecated: RESTORE_MESSAGE,
  },
  RESET_VALIDITY,
];

/**
 * Local registry - single source of truth for component definitions
 *
 * WHY: Static registry instead of remote fetch for reliability and offline support.
 * Component definitions match Web Awesome documentation.
 */
export const LOCAL_REGISTRY: ComponentRegistry = {
  button: {
    name: 'Button',
    tagName: 'wa-button',
    category: 'Actions',
    description: 'Buttons represent actions that are available to the user',
    dependencies: [],
    files: {
      react: ['components/Button.tsx', 'types/button.d.ts'],
      vue: ['components/Button.vue'],
      angular: ['components/Button/button.component.ts'],
    },
    props: [
      {
        name: 'variant',
        type: 'string',
        values: ['neutral', 'brand', 'success', 'warning', 'danger'],
        default: 'neutral',
        description: 'Semantic variant of the button',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['accent', 'filled-outlined', 'filled', 'outlined', 'plain'],
        default: 'accent',
        description: 'Visual appearance style',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Button size',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Gives the button rounded edges',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the button',
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Shows a loading indicator',
      },
      {
        name: 'with-caret',
        type: 'boolean',
        default: 'false',
        description: 'Adds a dropdown indicator caret',
        required: false,
      },
      {
        name: 'href',
        type: 'string',
        description: 'Makes the button work like a link',
        required: false,
      },
      {
        name: 'target',
        type: 'string',
        values: ['_blank', '_self', '_parent', '_top'],
        description: 'Link target (when href is set)',
        required: false,
      },
      {
        name: 'download',
        type: 'string',
        description: 'Download filename (when href is set)',
        required: false,
      },
      {
        name: 'rel',
        type: 'string',
        description: 'Link relationship (when href is set)',
        required: false,
      },
      {
        name: 'type',
        type: 'string',
        values: ['button', 'submit', 'reset'],
        default: 'button',
        description: "The button's type for form submission",
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the button for form submission',
        required: false,
      },
      {
        name: 'value',
        type: 'string',
        description: 'The value of the button for form submission',
        required: false,
      },
      {
        name: 'formaction',
        type: 'string',
        description: "Override the form's action attribute",
        required: false,
      },
      {
        name: 'formenctype',
        type: 'string',
        description: "Override the form's enctype attribute",
        required: false,
      },
      {
        name: 'formmethod',
        type: 'string',
        description: "Override the form's method attribute",
        required: false,
      },
      {
        name: 'formnovalidate',
        type: 'boolean',
        default: 'false',
        description: 'Bypass form validation when this button submits',
      },
      {
        name: 'formtarget',
        type: 'string',
        description: "Override the form's target attribute",
        required: false,
      },
      {
        name: 'title',
        type: 'string',
        description: 'Native tooltip text, shown on hover',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/button/button.js`,
    tier: 'free',
  },
  'button-group': {
    name: 'ButtonGroup',
    tagName: 'wa-button-group',
    category: 'Actions',
    description:
      'Groups related buttons into organized sections, supporting both horizontal and vertical layouts',
    dependencies: ['button'],
    files: {
      react: ['components/ButtonGroup.tsx', 'types/button-group.d.ts'],
      vue: ['components/ButtonGroup.vue'],
      angular: ['components/ButtonGroup/button-group.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          "A label to use for the button group. This won't be displayed on the screen, but it will be announced by assistive devices",
        required: false,
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'horizontal',
        description: "Controls the button group's layout direction",
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/button-group/button-group.js`,
    tier: 'free',
  },
  input: {
    name: 'Input',
    tagName: 'wa-input',
    category: 'Form Controls',
    description: 'Inputs collect data from the user',
    dependencies: [],
    files: {
      react: ['components/Input.tsx', 'types/input.d.ts'],
      vue: ['components/Input.vue'],
      angular: ['components/Input/input.component.ts'],
    },
    props: [
      {
        name: 'type',
        type: 'string',
        values: [
          'text',
          'email',
          'password',
          'number',
          'date',
          'tel',
          'url',
          'search',
        ],
        default: 'text',
        description: 'Input type',
      },
      {
        name: 'label',
        type: 'string',
        description: 'Accessible label for the input',
        required: false,
      },
      {
        name: 'hint',
        type: 'string',
        description: 'Descriptive hint text',
        required: false,
      },
      {
        name: 'placeholder',
        type: 'string',
        description: 'Placeholder text',
        required: false,
      },
      {
        name: 'value',
        type: 'string',
        description: 'Input value',
        required: false,
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'filled-outlined', 'outlined'],
        default: 'outlined',
        description: 'Visual appearance style',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Input size',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Gives the input rounded edges',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the input',
      },
      {
        name: 'with-clear',
        type: 'boolean',
        default: 'false',
        description: 'Adds a clear button when input has content',
        required: false,
      },
      {
        name: 'password-toggle',
        type: 'boolean',
        default: 'false',
        description: 'Adds a toggle button for password visibility',
        required: false,
      },
      {
        name: 'password-visible',
        type: 'boolean',
        default: 'false',
        description: 'Shows the password as plain text when set',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes the input readonly',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes the input required',
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the input for form submission',
        required: false,
      },
      {
        name: 'pattern',
        type: 'string',
        description: 'A regular expression pattern the value must match',
        required: false,
      },
      {
        name: 'minlength',
        type: 'number',
        description: 'Minimum string length',
        required: false,
      },
      {
        name: 'maxlength',
        type: 'number',
        description: 'Maximum string length',
        required: false,
      },
      {
        name: 'min',
        type: 'string',
        description: 'Minimum value for numeric and date types',
        required: false,
      },
      {
        name: 'max',
        type: 'string',
        description: 'Maximum value for numeric and date types',
        required: false,
      },
      {
        name: 'step',
        type: 'string',
        description: 'Step increment for numeric types',
        required: false,
      },
      {
        name: 'without-spin-buttons',
        type: 'boolean',
        default: 'false',
        description: "Hides the browser's built-in spin buttons",
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Hint for autocomplete behavior',
        required: false,
      },
      {
        name: 'autocapitalize',
        type: 'string',
        values: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
        description: 'Controls automatic capitalization',
        required: false,
      },
      {
        name: 'autocorrect',
        type: 'boolean',
        keywords: { true: 'on', false: 'off' },
        description:
          'Turns autocorrect on or off; the browser decides when unset',
      },
      {
        name: 'autofocus',
        type: 'boolean',
        default: 'false',
        description: 'Automatically focuses the input on page load',
      },
      {
        name: 'inputmode',
        type: 'string',
        values: [
          'none',
          'text',
          'decimal',
          'numeric',
          'tel',
          'search',
          'email',
          'url',
        ],
        description: 'Hint for virtual keyboard type',
        required: false,
      },
      {
        name: 'enterkeyhint',
        type: 'string',
        values: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
        description: 'Hint for Enter key label on virtual keyboards',
        required: false,
      },
      {
        name: 'title',
        type: 'string',
        description: 'Native tooltip text, shown on hover',
      },
      {
        name: 'spellcheck',
        type: 'boolean',
        keywords: { true: 'true', false: 'false' },
        description: 'Turns spell checking on or off; on when unset',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/input/input.js`,
    tier: 'free',
  },
  card: {
    name: 'Card',
    tagName: 'wa-card',
    category: 'Organization',
    description: 'Cards can be used to group related subjects in a container',
    dependencies: [],
    files: {
      react: ['components/Card.tsx', 'types/card.d.ts'],
      vue: ['components/Card.vue'],
      angular: ['components/Card/card.component.ts'],
    },
    props: [
      {
        name: 'appearance',
        type: 'string',
        values: ['outlined', 'filled-outlined', 'plain', 'filled', 'accent'],
        default: 'outlined',
        description: 'Visual appearance style',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['vertical', 'horizontal'],
        default: 'vertical',
        description: 'Card layout orientation',
      },
      {
        name: 'with-header',
        type: 'boolean',
        default: 'false',
        description: 'Adds header section (for SSR)',
        required: false,
      },
      {
        name: 'with-footer',
        type: 'boolean',
        default: 'false',
        description: 'Adds footer section (for SSR)',
        required: false,
      },
      {
        name: 'with-media',
        type: 'boolean',
        default: 'false',
        description: 'Adds media section (for SSR)',
        required: false,
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/card/card.js`,
    tier: 'free',
  },
  dialog: {
    name: 'Dialog',
    tagName: 'wa-dialog',
    category: 'Overlays',
    description: 'Dialogs display important prompts and information',
    dependencies: [],
    files: {
      react: ['components/Dialog.tsx', 'types/dialog.d.ts'],
      vue: ['components/Dialog.vue'],
      angular: ['components/Dialog/dialog.component.ts'],
    },
    props: [
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Indicates whether or not the dialog is open',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: "The dialog's label as displayed in the header",
        required: true,
      },
      {
        name: 'without-header',
        type: 'boolean',
        default: 'false',
        description: 'Disables the header and removes the default close button',
      },
      {
        name: 'light-dismiss',
        type: 'boolean',
        default: 'false',
        description:
          'When enabled, the dialog will be closed when the user clicks outside of it',
      },
    ],
    importPath: '@awesome.me/webawesome/dist/components/dialog/dialog.js',
    tier: 'free',
  },
  'animated-image': {
    name: 'AnimatedImage',
    tagName: 'wa-animated-image',
    category: 'Display',
    description:
      'A component for displaying animated GIFs and WEBPs that play and pause on interaction',
    dependencies: ['icon'],
    files: {
      react: ['components/AnimatedImage.tsx', 'types/animated-image.d.ts'],
      vue: ['components/AnimatedImage.vue'],
      angular: ['components/AnimatedImage/animated-image.component.ts'],
    },
    props: [
      {
        name: 'src',
        type: 'string',
        description: 'The path to the image to load',
        required: true,
      },
      {
        name: 'alt',
        type: 'string',
        description: 'A description of the image used by assistive devices',
        required: true,
      },
      {
        name: 'play',
        type: 'boolean',
        default: 'false',
        description:
          'Plays the animation. When this attribute is removed, the animation will pause',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/animated-image/animated-image.js`,
    tier: 'free',
  },
  animation: {
    name: 'Animation',
    tagName: 'wa-animation',
    category: 'Display',
    description:
      'Animate elements declaratively with nearly 100 baked-in presets, or roll your own with custom keyframes',
    dependencies: [],
    files: {
      react: ['components/Animation.tsx', 'types/animation.d.ts'],
      vue: ['components/Animation.vue'],
      angular: ['components/Animation/animation.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        default: 'none',
        description: 'The name of the built-in animation to use',
      },
      {
        name: 'play',
        type: 'boolean',
        default: 'false',
        description:
          'Plays the animation. When omitted, the animation will be paused',
      },
      {
        name: 'delay',
        type: 'number',
        default: '0',
        description:
          'The number of milliseconds to delay the start of the animation',
      },
      {
        name: 'direction',
        type: 'string',
        values: ['normal', 'reverse', 'alternate', 'alternate-reverse'],
        default: 'normal',
        description: 'Determines the direction of playback',
      },
      {
        name: 'duration',
        type: 'number',
        default: '1000',
        description:
          'The number of milliseconds each iteration takes to complete',
      },
      {
        name: 'easing',
        type: 'string',
        default: 'linear',
        description: 'The easing function to use',
      },
      {
        name: 'end-delay',
        type: 'number',
        default: '0',
        description:
          'The number of milliseconds to delay after the active period',
      },
      {
        name: 'fill',
        type: 'string',
        values: ['auto', 'backwards', 'both', 'forwards', 'none'],
        default: 'auto',
        description:
          'Sets how the animation applies styles before and after execution',
      },
      {
        name: 'iterations',
        type: 'number',
        default: 'Infinity',
        description: 'The number of iterations to run before completing',
      },
      {
        name: 'iteration-start',
        type: 'number',
        default: '0',
        description: 'The offset at which to start the animation',
      },
      {
        name: 'playback-rate',
        type: 'number',
        default: '1',
        description: "Sets the animation's playback rate",
      },
      {
        name: 'keyframes',
        type: 'array',
        javascriptOnly: true,
        description:
          'Your own keyframes, as the Web Animations API takes them; they replace the built-in animation. Pass the same array on every render: a new one restarts the animation',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/animation/animation.js`,
    tier: 'free',
  },
  avatar: {
    name: 'Avatar',
    tagName: 'wa-avatar',
    category: 'Display',
    description: 'Avatars are used to represent a person or object',
    dependencies: ['icon'],
    files: {
      react: ['components/Avatar.tsx', 'types/avatar.d.ts'],
      vue: ['components/Avatar.vue'],
      angular: ['components/Avatar/avatar.component.ts'],
    },
    props: [
      {
        name: 'image',
        type: 'string',
        default: "''",
        description: 'The image source to use for the avatar',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          'A label to use to describe the avatar to assistive devices',
        required: true,
      },
      {
        name: 'initials',
        type: 'string',
        default: "''",
        description: 'Initials to use as a fallback when no image is available',
      },
      {
        name: 'loading',
        type: 'string',
        values: ['eager', 'lazy'],
        default: 'eager',
        description: 'Indicates how the browser should load the image',
      },
      {
        name: 'shape',
        type: 'string',
        values: ['circle', 'square', 'rounded'],
        default: 'circle',
        description: 'The shape of the avatar',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/avatar/avatar.js`,
    tier: 'free',
  },
  badge: {
    name: 'Badge',
    tagName: 'wa-badge',
    category: 'Display',
    description:
      'Badges are used to draw attention and display statuses or counts',
    dependencies: [],
    files: {
      react: ['components/Badge.tsx', 'types/badge.d.ts'],
      vue: ['components/Badge.vue'],
      angular: ['components/Badge/badge.component.ts'],
    },
    props: [
      {
        name: 'variant',
        type: 'string',
        values: ['brand', 'neutral', 'success', 'warning', 'danger'],
        default: 'brand',
        description: "The badge's theme variant",
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['accent', 'filled', 'outlined', 'filled-outlined'],
        default: 'accent',
        description: "The badge's visual appearance",
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Draws a pill-style badge with rounded edges',
      },
      {
        name: 'attention',
        type: 'string',
        values: ['none', 'pulse', 'bounce'],
        default: 'none',
        description: 'Adds an animation to draw attention to the badge',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/badge/badge.js`,
    tier: 'free',
  },
  breadcrumb: {
    name: 'Breadcrumb',
    tagName: 'wa-breadcrumb',
    category: 'Navigation',
    description:
      'Breadcrumbs provide a group of links so users can easily navigate a website hierarchy',
    dependencies: ['icon'],
    files: {
      react: ['components/Breadcrumb.tsx', 'types/breadcrumb.d.ts'],
      vue: ['components/Breadcrumb.vue'],
      angular: ['components/Breadcrumb/breadcrumb.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          'The label to use for the breadcrumb control for assistive devices',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/breadcrumb/breadcrumb.js`,
    tier: 'free',
  },
  'breadcrumb-item': {
    name: 'BreadcrumbItem',
    tagName: 'wa-breadcrumb-item',
    category: 'Navigation',
    description:
      'Breadcrumb Items are used inside breadcrumbs to represent different links',
    dependencies: [],
    files: {
      react: ['components/BreadcrumbItem.tsx', 'types/breadcrumb-item.d.ts'],
      vue: ['components/BreadcrumbItem.vue'],
      angular: ['components/BreadcrumbItem/breadcrumb-item.component.ts'],
    },
    props: [
      {
        name: 'href',
        type: 'string',
        description: 'Optional URL to direct the user to when activated',
      },
      {
        name: 'target',
        type: 'string',
        values: ['_blank', '_parent', '_self', '_top'],
        description: 'Tells the browser where to open the link',
      },
      {
        name: 'rel',
        type: 'string',
        default: 'noreferrer noopener',
        description: 'The rel attribute to use on the link',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/breadcrumb-item/breadcrumb-item.js`,
    tier: 'free',
  },
  pagination: {
    name: 'Pagination',
    tagName: 'wa-pagination',
    category: 'Navigation',
    description:
      'Pagination splits long lists of content into pages, letting users navigate between them',
    dependencies: ['icon'],
    files: {
      react: ['components/Pagination.tsx', 'types/pagination.d.ts'],
      vue: ['components/Pagination.vue'],
      angular: ['components/Pagination/pagination.component.ts'],
    },
    props: [
      {
        name: 'total',
        type: 'number',
        default: '0',
        description: 'The total number of items to paginate',
      },
      {
        name: 'page-size',
        type: 'number',
        default: '10',
        description: 'The number of items shown per page',
      },
      {
        name: 'page',
        type: 'number',
        default: '1',
        description: 'The current page, starting at 1',
      },
      {
        name: 'sibling-count',
        type: 'number',
        default: '2',
        description:
          'The number of pages to show on each side of the current page',
      },
      {
        name: 'boundary-count',
        type: 'number',
        default: '1',
        description: 'The number of pages to always show at the start and end',
      },
      {
        name: 'without-nav',
        type: 'boolean',
        default: 'false',
        description: 'Hides the previous and next buttons',
      },
      {
        name: 'with-edges',
        type: 'boolean',
        default: 'false',
        description: 'Shows buttons that jump to the first and last pages',
      },
      {
        name: 'with-summary',
        type: 'boolean',
        default: 'false',
        description: 'Shows a summary of the items on the current page',
      },
      {
        name: 'format',
        type: 'string',
        values: ['standard', 'compact'],
        default: 'standard',
        description: 'The pagination layout',
      },
      {
        name: 'href-template',
        type: 'string',
        default: "''",
        description:
          'URL template with {page} placeholder to render page items as links',
      },
      {
        name: 'hide-single-page',
        type: 'boolean',
        default: 'false',
        description: 'Renders nothing when there is only one page',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible name announced by screen readers',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['outlined', 'filled', 'plain'],
        default: 'outlined',
        description: 'Visual appearance',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the pagination',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/pagination/pagination.js`,
    tier: 'free',
  },
  icon: {
    name: 'Icon',
    tagName: 'wa-icon',
    category: 'Display',
    description:
      'Icons are symbols that can be used to represent various options within an application',
    dependencies: [],
    files: {
      react: ['components/Icon.tsx', 'types/icon.d.ts'],
      vue: ['components/Icon.vue'],
      angular: ['components/Icon/icon.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        description: 'The name of the icon to draw',
      },
      {
        name: 'library',
        type: 'string',
        default: 'default',
        description: 'The name of a registered custom icon library',
      },
      {
        name: 'src',
        type: 'string',
        description: 'An external URL of an SVG file',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'An alternate description for assistive devices',
      },
      {
        name: 'family',
        type: 'string',
        description:
          'The family of icons (classic, brands, sharp, duotone, sharp-duotone)',
      },
      {
        name: 'variant',
        type: 'string',
        description: "The icon's variant (thin, light, regular, solid)",
      },
      {
        name: 'canvas',
        type: 'string',
        values: ['fixed', 'auto', 'square', 'roomy'],
        description: 'Controls how the icon is sized within its canvas',
        required: false,
      },
      {
        name: 'auto-width',
        type: 'boolean',
        default: 'false',
        description: 'Sets the width to match the cropped SVG viewBox',
        deprecated: 'Set canvas="auto" instead.',
      },
      {
        name: 'swap-opacity',
        type: 'boolean',
        default: 'false',
        description: 'Swaps the opacity of duotone icons',
      },
      {
        name: 'rotate',
        type: 'number',
        description: 'Rotate the icon by this many degrees',
        required: false,
      },
      {
        name: 'flip',
        type: 'string',
        values: ['horizontal', 'vertical', 'both'],
        description: 'Flip the icon horizontally, vertically, or both',
        required: false,
      },
      {
        name: 'animation',
        type: 'string',
        description: 'The name of a built-in animation to apply',
        required: false,
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/icon/icon.js`,
    tier: 'free',
  },
  carousel: {
    name: 'Carousel',
    tagName: 'wa-carousel',
    category: 'Display',
    description:
      'Displays an arbitrary number of content slides along a horizontal or vertical axis',
    dependencies: ['carousel-item'],
    files: {
      react: ['components/Carousel.tsx', 'types/carousel.d.ts'],
      vue: ['components/Carousel.vue'],
      angular: ['components/Carousel/carousel.component.ts'],
    },
    props: [
      {
        name: 'autoplay',
        type: 'boolean',
        default: 'false',
        description: "Automatically scrolls slides when user isn't interacting",
      },
      {
        name: 'autoplay-interval',
        type: 'number',
        default: '3000',
        description: 'Milliseconds between automatic scrolls',
      },
      {
        name: 'loop',
        type: 'boolean',
        default: 'false',
        description: 'Allows infinite navigation in same direction',
      },
      {
        name: 'mouse-dragging',
        type: 'boolean',
        default: 'false',
        description: 'Enables dragging slides with mouse',
      },
      {
        name: 'navigation',
        type: 'boolean',
        default: 'false',
        description: 'Shows previous/next buttons',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'horizontal',
        description: 'Carousel layout direction',
      },
      {
        name: 'pagination',
        type: 'boolean',
        default: 'false',
        description: 'Shows slide indicator dots',
      },
      {
        name: 'slides-per-move',
        type: 'number',
        default: '1',
        description: 'Number of slides to advance per scroll',
      },
      {
        name: 'slides-per-page',
        type: 'number',
        default: '1',
        description: 'Number of slides visible at once',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/carousel/carousel.js`,
    tier: 'free',
  },
  'carousel-item': {
    name: 'CarouselItem',
    tagName: 'wa-carousel-item',
    category: 'Display',
    description: 'Represents an individual slide within a carousel component',
    dependencies: [],
    files: {
      react: ['components/CarouselItem.tsx', 'types/carousel-item.d.ts'],
      vue: ['components/CarouselItem.vue'],
      angular: ['components/CarouselItem/carousel-item.component.ts'],
    },
    props: [],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/carousel-item/carousel-item.js`,
    tier: 'free',
  },
  checkbox: {
    name: 'Checkbox',
    tagName: 'wa-checkbox',
    category: 'Form Controls',
    description: 'Checkboxes allow the user to toggle an option on or off',
    dependencies: ['icon'],
    files: {
      react: ['components/Checkbox.tsx', 'types/checkbox.d.ts'],
      vue: ['components/Checkbox.vue'],
      angular: ['components/Checkbox/checkbox.component.ts'],
    },
    props: [
      {
        name: 'checked',
        type: 'boolean',
        default: 'false',
        description: 'Draws checkbox in checked state',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the checkbox',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Descriptive helper text',
      },
      {
        name: 'indeterminate',
        type: 'boolean',
        default: 'false',
        description: 'Mixed/parent selection state',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Form submission identifier',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes field mandatory',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Adjusts checkbox dimensions',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Form submission value',
      },
      {
        name: 'title',
        type: 'string',
        description: 'Native tooltip text, shown on hover',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/checkbox/checkbox.js`,
    tier: 'free',
  },
  'checkbox-group': {
    name: 'CheckboxGroup',
    tagName: 'wa-checkbox-group',
    category: 'Form Controls',
    description:
      'Checkbox groups label and group a set of checkboxes so they share hint text and validation',
    dependencies: [],
    files: {
      react: ['components/CheckboxGroup.tsx', 'types/checkbox-group.d.ts'],
      vue: ['components/CheckboxGroup.vue'],
      angular: ['components/CheckboxGroup/checkbox-group.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Group label',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text shown below the label',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'vertical',
        description: 'Layout direction of the grouped checkboxes',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        description: 'Size applied to all checkboxes in the group',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Requires at least one option to be selected',
      },
      {
        name: 'with-label',
        type: 'boolean',
        default: 'false',
        description:
          'Only required for SSR. Renders the label slot on the server',
      },
      {
        name: 'with-hint',
        type: 'boolean',
        default: 'false',
        description:
          'Only required for SSR. Renders the hint slot on the server',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/checkbox-group/checkbox-group.js`,
    tier: 'free',
  },
  'color-picker': {
    name: 'ColorPicker',
    tagName: 'wa-color-picker',
    category: 'Form Controls',
    description: 'Color pickers allow the user to select a color',
    dependencies: ['button', 'icon', 'input', 'popup'],
    files: {
      react: ['components/ColorPicker.tsx', 'types/color-picker.d.ts'],
      vue: ['components/ColorPicker.vue'],
      angular: ['components/ColorPicker/color-picker.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'string',
        description: 'The current color value',
      },
      {
        name: 'format',
        type: 'string',
        values: ['hex', 'rgb', 'hsl', 'hsv'],
        default: 'hex',
        description: 'Color format',
      },
      {
        name: 'opacity',
        type: 'boolean',
        default: 'false',
        description: 'Enables opacity slider',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the color picker',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes field mandatory',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Color picker size',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Label text',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Form field name',
      },
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether the panel is open',
      },
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'right',
          'right-start',
          'right-end',
          'left',
          'left-start',
          'left-end',
        ],
        default: 'bottom-start',
        description: 'Preferred placement of the color picker panel',
      },
      {
        name: 'swatches',
        type: 'string',
        default: "''",
        description: 'Predefined color swatches',
      },
      {
        name: 'uppercase',
        type: 'boolean',
        default: 'false',
        description: 'Displays hex values in uppercase',
      },
      {
        name: 'without-format-toggle',
        type: 'boolean',
        default: 'false',
        description: 'Hides the format toggle button',
      },
      {
        name: 'inline',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-color-picker does not declare it',
        deprecated:
          'The color picker has no inline mode, so remove this prop. Removed in the next major.',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/color-picker/color-picker.js`,
    tier: 'free',
  },
  combobox: {
    name: 'Combobox',
    tagName: 'wa-combobox',
    category: 'Form Controls',
    description: 'A select the user can type into to narrow down the options',
    dependencies: ['button', 'icon', 'option', 'popup', 'tag'],
    files: {
      react: ['components/Combobox.tsx', 'types/combobox.d.ts'],
      vue: ['components/Combobox.vue'],
      angular: ['components/Combobox/combobox.component.ts'],
    },
    props: [
      {
        name: 'allow-custom-value',
        type: 'boolean',
        default: 'false',
        description: 'Allows entering custom values',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'Visual appearance style',
      },
      {
        name: 'allow-create',
        type: 'boolean',
        default: 'false',
        description: 'Allows creating new options not in the list',
      },
      {
        name: 'autocapitalize',
        type: 'string',
        values: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
        description: 'Controls autocapitalization on supported devices',
      },
      {
        name: 'autocorrect',
        type: 'boolean',
        keywords: { true: 'on', false: 'off' },
        description:
          'Turns autocorrect on or off; the browser decides when unset',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the combobox',
      },
      {
        name: 'enterkeyhint',
        type: 'string',
        values: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
        description: "Customizes the keyboard's Enter key label",
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'inputmode',
        type: 'string',
        values: [
          'none',
          'text',
          'decimal',
          'numeric',
          'tel',
          'search',
          'email',
          'url',
        ],
        description: 'Controls virtual keyboard type',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Label text',
      },
      {
        name: 'max-options-visible',
        type: 'number',
        default: '3',
        description: 'Maximum visible options before scrolling',
      },
      {
        name: 'multiple',
        type: 'boolean',
        default: 'false',
        description: 'Allows multiple selections',
      },
      {
        name: 'name',
        type: 'string',
        default: "''",
        description: 'Form field name',
      },
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether the listbox is open',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Rounded edges style',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Placeholder text',
      },
      {
        name: 'placement',
        type: 'string',
        values: ['top', 'bottom'],
        default: 'bottom',
        description: 'Listbox placement',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes field mandatory',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Combobox size',
      },
      {
        name: 'spellcheck',
        type: 'boolean',
        keywords: { true: 'true', false: 'false' },
        description: 'Turns spell checking on or off; on when unset',
      },
      {
        name: 'with-clear',
        type: 'boolean',
        default: 'false',
        description: 'Shows clear button',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Current value of the combobox',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
      {
        name: 'server',
        type: 'boolean',
        default: 'false',
        description:
          'Turns off client-side filtering; swap the options yourself on options-request',
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description:
          'Whether an options request is pending; reset it once new options are in',
      },
      {
        name: 'filter-debounce',
        type: 'number',
        default: '250',
        description:
          'Milliseconds of typing pause before options are requested in server mode',
      },
      {
        name: 'filter',
        type: 'function',
        javascriptOnly: true,
        description:
          'Decides which options stay while the user types: gets an option and the typed text, returns true to keep it. Without it, options whose label contains the text stay. Not used in server mode',
      },
      {
        name: 'dataSource',
        type: 'function',
        javascriptOnly: true,
        description:
          'Loads the options for the typed text, such as from your API: gets { query, signal } and returns { value, label } objects, elements or trusted HTML, directly or as a promise. Pass the same function on every render: a new one loads again while the list is open',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/combobox/combobox.js`,
    tier: 'pro',
  },
  comparison: {
    name: 'Comparison',
    tagName: 'wa-comparison',
    category: 'Display',
    description:
      'Compare visual differences between similar content with a sliding panel',
    dependencies: ['icon'],
    files: {
      react: ['components/Comparison.tsx', 'types/comparison.d.ts'],
      vue: ['components/Comparison.vue'],
      angular: ['components/Comparison/comparison.component.ts'],
    },
    props: [
      {
        name: 'position',
        type: 'number',
        default: '50',
        description: 'Divider location as percentage (0-100)',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/comparison/comparison.js`,
    tier: 'free',
  },
  page: {
    name: 'Page',
    tagName: 'wa-page',
    category: 'Layout',
    description:
      'Pages offer an easy way to scaffold entire page layouts using minimal markup',
    dependencies: [],
    files: {
      react: ['components/Page.tsx', 'types/page.d.ts'],
      vue: ['components/Page.vue'],
      angular: ['components/Page/page.component.ts'],
    },
    props: [
      {
        name: 'disable-navigation-toggle',
        type: 'boolean',
        default: 'false',
        description:
          'Hide default hamburger button; auto-sets true if custom toggle element present',
        required: false,
      },
      {
        name: 'mobile-breakpoint',
        type: 'string',
        default: '768px',
        description:
          'Viewport width threshold for navigation collapse; accepts numbers (px) or CSS lengths',
      },
      {
        name: 'navigation-placement',
        type: 'string',
        values: ['start', 'end'],
        default: 'start',
        description: 'Navigation drawer position on mobile',
      },
      {
        name: 'nav-open',
        type: 'boolean',
        default: 'false',
        description: 'Mobile navigation drawer open state',
      },
      {
        name: 'view',
        type: 'string',
        values: ['mobile', 'desktop'],
        default: 'desktop',
        description: 'Current viewport classification relative to breakpoint',
      },
      {
        name: 'disable-sticky',
        type: 'string',
        description:
          'Regions that scroll with the page instead of sticking, separated by spaces: banner, header, subheader, menu, aside',
      },
      {
        name: 'nonce',
        type: 'string',
        description:
          'CSP nonce for the injected media-query style tag; falls back to window.litNonce',
      },
    ],
    deprecatedMethods: [
      {
        name: 'visiblePixelsInViewport',
        parameters: [{ name: 'element', type: 'HTMLElement | null' }],
        deprecated:
          'Work out the visible height from getBoundingClientRect() and window.innerHeight instead. Removed in the next major.',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/page/page.js`,
    tier: 'free',
  },
  'copy-button': {
    name: 'CopyButton',
    tagName: 'wa-copy-button',
    category: 'Actions',
    description: 'Copies text data to the clipboard when clicked',
    dependencies: ['icon', 'tooltip'],
    files: {
      react: ['components/CopyButton.tsx', 'types/copy-button.d.ts'],
      vue: ['components/CopyButton.vue'],
      angular: ['components/CopyButton/copy-button.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'string',
        default: "''",
        description: 'The text to copy',
      },
      {
        name: 'from',
        type: 'string',
        default: "''",
        description: 'Element selector to copy text from',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the button',
      },
      {
        name: 'copy-label',
        type: 'string',
        default: "''",
        description: 'Tooltip label for copy state',
      },
      {
        name: 'success-label',
        type: 'string',
        default: "''",
        description: 'Tooltip label for success state',
      },
      {
        name: 'error-label',
        type: 'string',
        default: "''",
        description: 'Tooltip label for error state',
      },
      {
        name: 'feedback-duration',
        type: 'number',
        default: '1000',
        description: 'Duration of feedback state in milliseconds',
      },
      {
        name: 'tooltip',
        type: 'string',
        values: ['full', 'copy', 'none'],
        default: 'full',
        description:
          'When the tooltip shows: full (on hover, focus and after copying), copy (only after copying) or none',
      },
      {
        name: 'tooltip-placement',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left'],
        default: 'top',
        description: 'Tooltip position',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/copy-button/copy-button.js`,
    tier: 'free',
  },
  details: {
    name: 'Details',
    tagName: 'wa-details',
    category: 'Organization',
    description: 'Shows a brief summary and expands to show additional content',
    dependencies: ['icon'],
    files: {
      react: ['components/Details.tsx', 'types/details.d.ts'],
      vue: ['components/Details.vue'],
      angular: ['components/Details/details.component.ts'],
    },
    props: [
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether the details are expanded',
      },
      {
        name: 'summary',
        type: 'string',
        description: 'Summary text shown in header',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the details',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined', 'plain'],
        default: 'outlined',
        description: 'Visual appearance style',
      },
      {
        name: 'icon-placement',
        type: 'string',
        values: ['start', 'end'],
        default: 'end',
        description: 'Position of the expand icon',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Name for accordion grouping',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/details/details.js`,
    tier: 'free',
  },
  divider: {
    name: 'Divider',
    tagName: 'wa-divider',
    category: 'Layout',
    description: 'Dividers are used to visually separate content',
    dependencies: [],
    files: {
      react: ['components/Divider.tsx', 'types/divider.d.ts'],
      vue: ['components/Divider.vue'],
      angular: ['components/Divider/divider.component.ts'],
    },
    props: [
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'horizontal',
        description: 'Divider orientation',
      },
      {
        name: 'label-placement',
        type: 'string',
        values: ['start', 'center', 'end'],
        default: 'center',
        description: 'Position of the slotted label along the line',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/divider/divider.js`,
    tier: 'free',
  },
  drawer: {
    name: 'Drawer',
    tagName: 'wa-drawer',
    category: 'Overlays',
    description:
      'Drawers slide in from a container edge to expose additional options',
    dependencies: ['icon'],
    files: {
      react: ['components/Drawer.tsx', 'types/drawer.d.ts'],
      vue: ['components/Drawer.vue'],
      angular: ['components/Drawer/drawer.component.ts'],
    },
    props: [
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Indicates whether the drawer is open',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: "The drawer's label as displayed in the header",
      },
      {
        name: 'placement',
        type: 'string',
        values: ['top', 'end', 'bottom', 'start'],
        default: 'end',
        description: 'The direction from which the drawer will open',
      },
      {
        name: 'light-dismiss',
        type: 'boolean',
        default: 'false',
        description: 'Closes the drawer when the user clicks outside of it',
      },
      {
        name: 'without-header',
        type: 'boolean',
        default: 'false',
        description: 'Removes the header',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/drawer/drawer.js`,
    tier: 'free',
  },
  dropdown: {
    name: 'Dropdown',
    tagName: 'wa-dropdown',
    category: 'Overlays',
    description:
      'Dropdowns expose additional content that pops up when the user interacts with a trigger',
    dependencies: ['popup'],
    files: {
      react: ['components/Dropdown.tsx', 'types/dropdown.d.ts'],
      vue: ['components/Dropdown.vue'],
      angular: ['components/Dropdown/dropdown.component.ts'],
    },
    props: [
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Indicates whether the dropdown is open',
      },
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'right',
          'right-start',
          'right-end',
          'left',
          'left-start',
          'left-end',
        ],
        default: 'bottom-start',
        description: 'Preferred placement of the dropdown panel',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-dropdown does not declare it',
        deprecated:
          'Disable the trigger button instead. Removed in the next major.',
      },
      {
        name: 'stay-open-on-select',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-dropdown does not declare it',
        deprecated:
          'Call preventDefault() on the select event to keep the dropdown open. Removed in the next major.',
      },
      {
        name: 'distance',
        type: 'number',
        default: '0',
        description: 'Distance from the panel to the trigger',
      },
      {
        name: 'skidding',
        type: 'number',
        default: '0',
        description: 'Offset along the trigger',
      },
      {
        name: 'hoist',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-dropdown does not declare it',
        deprecated:
          'The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major.',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Dropdown size',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/dropdown/dropdown.js`,
    tier: 'free',
  },
  'dropdown-item': {
    name: 'DropdownItem',
    tagName: 'wa-dropdown-item',
    category: 'Overlays',
    description:
      'Dropdown items are used inside dropdowns to represent individual menu items',
    dependencies: ['icon'],
    files: {
      react: ['components/DropdownItem.tsx', 'types/dropdown-item.d.ts'],
      vue: ['components/DropdownItem.vue'],
      angular: ['components/DropdownItem/dropdown-item.component.ts'],
    },
    props: [
      {
        name: 'type',
        type: 'string',
        values: ['normal', 'checkbox'],
        default: 'normal',
        description: 'The type of menu item',
      },
      {
        name: 'checked',
        type: 'boolean',
        default: 'false',
        description: 'Draws the item in a checked state (checkbox type)',
      },
      {
        name: 'value',
        type: 'string',
        description: 'A unique value for the menu item',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the menu item',
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-dropdown-item does not declare it',
        deprecated:
          'Dropdown items have no loading state, so remove this prop. Removed in the next major.',
      },
      {
        name: 'variant',
        type: 'string',
        values: ['default', 'danger'],
        default: 'default',
        description: 'The dropdown item variant',
      },
      {
        name: 'href',
        type: 'string',
        description: 'When set, selecting the item navigates to this URL',
      },
      {
        name: 'target',
        type: 'string',
        values: ['_blank', '_parent', '_self', '_top'],
        description:
          'Tells the browser where to open the link (when href is set)',
      },
      {
        name: 'rel',
        type: 'string',
        description:
          'The rel attribute on the underlying link (when href is set)',
      },
      {
        name: 'download',
        type: 'string',
        description: 'Download filename (when href is set)',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/dropdown-item/dropdown-item.js`,
    tier: 'free',
  },
  'format-bytes': {
    name: 'FormatBytes',
    tagName: 'wa-format-bytes',
    category: 'Formatting',
    description: 'Formats a number as a human-readable byte value',
    dependencies: [],
    files: {
      react: ['components/FormatBytes.tsx', 'types/format-bytes.d.ts'],
      vue: ['components/FormatBytes.vue'],
      angular: ['components/FormatBytes/format-bytes.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'number',
        default: '0',
        description: 'The number to format in bytes',
      },
      {
        name: 'unit',
        type: 'string',
        values: ['byte', 'bit'],
        default: 'byte',
        description: 'The unit to format the value in',
      },
      {
        name: 'display',
        type: 'string',
        values: ['long', 'short', 'narrow'],
        default: 'short',
        description: 'Determines how to display the result',
      },
      {
        name: 'lang',
        type: 'string',
        description: 'The locale to use when formatting',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/format-bytes/format-bytes.js`,
    tier: 'free',
  },
  'format-date': {
    name: 'FormatDate',
    tagName: 'wa-format-date',
    category: 'Formatting',
    description: 'Formats a date/time using the Intl.DateTimeFormat API',
    dependencies: [],
    files: {
      react: ['components/FormatDate.tsx', 'types/format-date.d.ts'],
      vue: ['components/FormatDate.vue'],
      angular: ['components/FormatDate/format-date.component.ts'],
    },
    props: [
      {
        name: 'date',
        type: 'string',
        description: 'The date/time to format',
      },
      {
        name: 'weekday',
        type: 'string',
        values: ['narrow', 'short', 'long'],
        description: 'How to display the weekday',
      },
      {
        name: 'era',
        type: 'string',
        values: ['narrow', 'short', 'long'],
        description: 'How to display the era',
      },
      {
        name: 'year',
        type: 'string',
        values: ['numeric', '2-digit'],
        description: 'How to display the year',
      },
      {
        name: 'month',
        type: 'string',
        values: ['numeric', '2-digit', 'narrow', 'short', 'long'],
        description: 'How to display the month',
      },
      {
        name: 'day',
        type: 'string',
        values: ['numeric', '2-digit'],
        description: 'How to display the day',
      },
      {
        name: 'hour',
        type: 'string',
        values: ['numeric', '2-digit'],
        description: 'How to display the hour',
      },
      {
        name: 'minute',
        type: 'string',
        values: ['numeric', '2-digit'],
        description: 'How to display the minute',
      },
      {
        name: 'second',
        type: 'string',
        values: ['numeric', '2-digit'],
        description: 'How to display the second',
      },
      {
        name: 'hour-format',
        type: 'string',
        values: ['auto', '12', '24'],
        default: 'auto',
        description: '12 or 24 hour format',
      },
      {
        name: 'time-zone-name',
        type: 'string',
        values: ['short', 'long'],
        description: 'How to display the time zone',
      },
      {
        name: 'time-zone',
        type: 'string',
        description: 'The time zone to use',
      },
      {
        name: 'lang',
        type: 'string',
        description: 'The locale to use when formatting',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/format-date/format-date.js`,
    tier: 'free',
  },
  'format-number': {
    name: 'FormatNumber',
    tagName: 'wa-format-number',
    category: 'Formatting',
    description: 'Formats a number using the Intl.NumberFormat API',
    dependencies: [],
    files: {
      react: ['components/FormatNumber.tsx', 'types/format-number.d.ts'],
      vue: ['components/FormatNumber.vue'],
      angular: ['components/FormatNumber/format-number.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'number',
        default: '0',
        description: 'The number to format',
      },
      {
        name: 'type',
        type: 'string',
        values: ['currency', 'decimal', 'percent'],
        default: 'decimal',
        description: 'The formatting style',
      },
      {
        name: 'currency',
        type: 'string',
        default: 'USD',
        description: 'The currency to use (ISO 4217)',
      },
      {
        name: 'currency-display',
        type: 'string',
        values: ['symbol', 'narrowSymbol', 'code', 'name'],
        default: 'symbol',
        description: 'How to display the currency',
      },
      {
        name: 'minimum-integer-digits',
        type: 'number',
        description: 'Minimum integer digits',
      },
      {
        name: 'minimum-fraction-digits',
        type: 'number',
        description: 'Minimum fraction digits',
      },
      {
        name: 'maximum-fraction-digits',
        type: 'number',
        description: 'Maximum fraction digits',
      },
      {
        name: 'minimum-significant-digits',
        type: 'number',
        description: 'Minimum significant digits',
      },
      {
        name: 'maximum-significant-digits',
        type: 'number',
        description: 'Maximum significant digits',
      },
      {
        name: 'without-grouping',
        type: 'boolean',
        default: 'false',
        description: 'Disables grouping separators',
      },
      {
        name: 'lang',
        type: 'string',
        description: 'The locale to use when formatting',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/format-number/format-number.js`,
    tier: 'free',
  },
  include: {
    name: 'Include',
    tagName: 'wa-include',
    category: 'Utilities',
    description:
      'Includes give you the power to embed external HTML files into the page',
    dependencies: [],
    files: {
      react: ['components/Include.tsx', 'types/include.d.ts'],
      vue: ['components/Include.vue'],
      angular: ['components/Include/include.component.ts'],
    },
    props: [
      {
        name: 'src',
        type: 'string',
        description: 'The location of the HTML file to include',
      },
      {
        name: 'mode',
        type: 'string',
        values: ['cors', 'no-cors', 'same-origin'],
        default: 'cors',
        description: 'The fetch mode',
      },
      {
        name: 'allow-scripts',
        type: 'boolean',
        default: 'false',
        description: 'Allows included scripts to be executed',
      },
      {
        name: 'without-fragment',
        type: 'boolean',
        default: 'false',
        description:
          'Loads the complete file even when src ends in a #hash; a src that is only a #hash is unaffected',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/include/include.js`,
    tier: 'free',
  },
  'intersection-observer': {
    name: 'IntersectionObserver',
    tagName: 'wa-intersection-observer',
    category: 'Utilities',
    description:
      'Observes changes in the intersection of a target element with an ancestor',
    dependencies: [],
    files: {
      react: [
        'components/IntersectionObserver.tsx',
        'types/intersection-observer.d.ts',
      ],
      vue: ['components/IntersectionObserver.vue'],
      angular: [
        'components/IntersectionObserver/intersection-observer.component.ts',
      ],
    },
    props: [
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the observer',
      },
      {
        name: 'once',
        type: 'boolean',
        default: 'false',
        description: 'Stops observing after first intersection',
      },
      {
        name: 'threshold',
        type: 'string',
        default: '0',
        description: 'Intersection thresholds',
      },
      {
        name: 'root',
        type: 'string',
        description:
          'ID of the element whose bounds count as the viewport; the browser viewport when unset',
      },
      {
        name: 'root-margin',
        type: 'string',
        default: '0px',
        description: 'Root element margin',
      },
      {
        name: 'intersect-class',
        type: 'string',
        description: 'CSS class to apply when intersecting',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/intersection-observer/intersection-observer.js`,
    tier: 'free',
  },
  markdown: {
    name: 'Markdown',
    tagName: 'wa-markdown',
    category: 'Display',
    description: 'Renders markdown content in plain HTML',
    dependencies: [],
    files: {
      react: ['components/Markdown.tsx', 'types/markdown.d.ts'],
      vue: ['components/Markdown.vue'],
      angular: ['components/Markdown/markdown.component.ts'],
    },
    props: [
      {
        name: 'tab-size',
        type: 'number',
        default: '4',
        description: 'Tab stop width for whitespace normalization',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/markdown/markdown.js`,
    tier: 'free',
  },
  'mutation-observer': {
    name: 'MutationObserver',
    tagName: 'wa-mutation-observer',
    category: 'Utilities',
    description:
      'Observes changes to a target element and emits events when they occur',
    dependencies: [],
    files: {
      react: [
        'components/MutationObserver.tsx',
        'types/mutation-observer.d.ts',
      ],
      vue: ['components/MutationObserver.vue'],
      angular: ['components/MutationObserver/mutation-observer.component.ts'],
    },
    props: [
      {
        name: 'attr',
        type: 'string',
        description: 'Space-separated list of attributes to observe',
      },
      {
        name: 'attr-old-value',
        type: 'boolean',
        default: 'false',
        description: 'Records previous attribute values',
      },
      {
        name: 'char-data',
        type: 'boolean',
        default: 'false',
        description: 'Observes character data changes',
      },
      {
        name: 'char-data-old-value',
        type: 'boolean',
        default: 'false',
        description: 'Records previous character data',
      },
      {
        name: 'child-list',
        type: 'boolean',
        default: 'false',
        description: 'Observes child node changes',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the observer',
      },
      {
        name: 'subtree',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-mutation-observer does not declare it',
        deprecated:
          'The observer always watches the whole subtree, so remove this prop. Removed in the next major.',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/mutation-observer/mutation-observer.js`,
    tier: 'free',
  },
  'resize-observer': {
    name: 'ResizeObserver',
    tagName: 'wa-resize-observer',
    category: 'Utilities',
    description: 'Reports changes to the dimensions of an element',
    dependencies: [],
    files: {
      react: ['components/ResizeObserver.tsx', 'types/resize-observer.d.ts'],
      vue: ['components/ResizeObserver.vue'],
      angular: ['components/ResizeObserver/resize-observer.component.ts'],
    },
    props: [
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the observer',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/resize-observer/resize-observer.js`,
    tier: 'free',
  },
  popover: {
    name: 'Popover',
    tagName: 'wa-popover',
    category: 'Overlays',
    description:
      'Popovers display additional content when users interact with a trigger element',
    dependencies: ['popup'],
    files: {
      react: ['components/Popover.tsx', 'types/popover.d.ts'],
      vue: ['components/Popover.vue'],
      angular: ['components/Popover/popover.component.ts'],
    },
    props: [
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Indicates whether the popover is open',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-popover does not declare it',
        deprecated:
          'Disable the element the for attribute names instead. Removed in the next major.',
      },
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'right',
          'right-start',
          'right-end',
          'left',
          'left-start',
          'left-end',
        ],
        default: 'top',
        description: 'Preferred placement',
      },
      {
        name: 'trigger',
        type: 'string',
        default: 'click',
        description: 'Has no effect: wa-popover does not declare it',
        deprecated:
          'The popover opens on a click on the element the for attribute names, and no prop changes that, so remove this one. Removed in the next major.',
      },
      {
        name: 'distance',
        type: 'number',
        default: '8',
        description: 'Distance from trigger',
      },
      {
        name: 'skidding',
        type: 'number',
        default: '0',
        description: 'Offset along trigger',
      },
      {
        name: 'with-arrow',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-popover does not declare it',
        deprecated:
          'The arrow shows by default; set without-arrow to hide it. Removed in the next major.',
      },
      {
        name: 'without-arrow',
        type: 'boolean',
        default: 'false',
        description: 'Hides the arrow',
      },
      {
        name: 'for',
        type: 'string',
        description: 'The ID of the element the popover is anchored to',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/popover/popover.js`,
    tier: 'free',
  },
  popup: {
    name: 'Popup',
    tagName: 'wa-popup',
    category: 'Overlays',
    description:
      'Popup is a utility component for positioning elements relative to an anchor',
    dependencies: [],
    files: {
      react: ['components/Popup.tsx', 'types/popup.d.ts'],
      vue: ['components/Popup.vue'],
      angular: ['components/Popup/popup.component.ts'],
    },
    props: [
      {
        name: 'active',
        type: 'boolean',
        default: 'false',
        description: 'Activates the positioning logic',
      },
      {
        name: 'anchor',
        type: 'string',
        description: 'Anchor element ID or reference',
      },
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'right',
          'right-start',
          'right-end',
          'left',
          'left-start',
          'left-end',
        ],
        default: 'top',
        description: 'Preferred placement',
      },
      {
        name: 'strategy',
        type: 'string',
        values: ['absolute', 'fixed'],
        default: 'absolute',
        description: 'Has no effect: wa-popup does not declare it',
        deprecated:
          'The popup renders in the top layer and picks its own positioning strategy, so remove this prop. Removed in the next major.',
      },
      {
        name: 'distance',
        type: 'number',
        default: '0',
        description: 'Distance from anchor',
      },
      {
        name: 'skidding',
        type: 'number',
        default: '0',
        description: 'Offset along anchor',
      },
      {
        name: 'arrow',
        type: 'boolean',
        default: 'false',
        description: 'Shows an arrow',
      },
      {
        name: 'arrow-placement',
        type: 'string',
        values: ['start', 'end', 'center', 'anchor'],
        default: 'anchor',
        description: 'Arrow position',
      },
      {
        name: 'arrow-padding',
        type: 'number',
        default: '10',
        description: 'Arrow edge padding',
      },
      {
        name: 'boundary',
        type: 'string',
        values: ['viewport', 'scroll'],
        default: 'viewport',
        description:
          "Area flip, shift and auto-size keep the popup inside: the viewport, or the anchor's scrolling ancestors",
      },
      {
        name: 'flip',
        type: 'boolean',
        default: 'false',
        description: 'Flips when constrained',
      },
      {
        name: 'flip-fallback-placements',
        type: 'string',
        description: 'Fallback placements',
      },
      {
        name: 'flip-fallback-strategy',
        type: 'string',
        values: ['best-fit', 'initial'],
        default: 'best-fit',
        description: 'Fallback strategy',
      },
      {
        name: 'flip-padding',
        type: 'number',
        default: '0',
        description: 'Flip boundary padding',
      },
      {
        name: 'shift',
        type: 'boolean',
        default: 'false',
        description: 'Shifts to stay visible',
      },
      {
        name: 'shift-padding',
        type: 'number',
        default: '0',
        description: 'Shift boundary padding',
      },
      {
        name: 'auto-size',
        type: 'string',
        values: ['horizontal', 'vertical', 'both'],
        description: 'Auto-resize behavior',
      },
      {
        name: 'sync',
        type: 'string',
        values: ['width', 'height', 'both'],
        description: 'Syncs dimensions with anchor',
      },
      {
        name: 'auto-size-padding',
        type: 'number',
        default: '0',
        description: 'Auto-size boundary padding',
      },
      {
        name: 'hover-bridge',
        type: 'boolean',
        default: 'false',
        description:
          'Covers the gap between anchor and popup with an invisible element, so the pointer can cross it without leaving either',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/popup/popup.js`,
    tier: 'free',
  },
  'progress-bar': {
    name: 'ProgressBar',
    tagName: 'wa-progress-bar',
    category: 'Progress',
    description:
      'Progress bars are used to show the completion of a task or operation',
    dependencies: [],
    files: {
      react: ['components/ProgressBar.tsx', 'types/progress-bar.d.ts'],
      vue: ['components/ProgressBar.vue'],
      angular: ['components/ProgressBar/progress-bar.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'number',
        default: '0',
        description: 'Current progress (0-100)',
      },
      {
        name: 'indeterminate',
        type: 'boolean',
        default: 'false',
        description: 'Shows indeterminate state',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible label',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/progress-bar/progress-bar.js`,
    tier: 'free',
  },
  'progress-ring': {
    name: 'ProgressRing',
    tagName: 'wa-progress-ring',
    category: 'Progress',
    description:
      'Progress rings are used to show the completion of a task in a circular format',
    dependencies: [],
    files: {
      react: ['components/ProgressRing.tsx', 'types/progress-ring.d.ts'],
      vue: ['components/ProgressRing.vue'],
      angular: ['components/ProgressRing/progress-ring.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'number',
        default: '0',
        description: 'Current progress (0-100)',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible label',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/progress-ring/progress-ring.js`,
    tier: 'free',
  },
  'qr-code': {
    name: 'QrCode',
    tagName: 'wa-qr-code',
    category: 'Display',
    description: 'Generates QR codes for encoding text, URLs, or data',
    dependencies: [],
    files: {
      react: ['components/QrCode.tsx', 'types/qr-code.d.ts'],
      vue: ['components/QrCode.vue'],
      angular: ['components/QrCode/qr-code.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'string',
        default: "''",
        description: 'The data to encode',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible label',
      },
      {
        name: 'size',
        type: 'number',
        default: '128',
        description: 'Size in pixels',
      },
      {
        name: 'fill',
        type: 'string',
        default: "''",
        description: 'Fill color',
        deprecated: 'Set the CSS color property on the QR code instead.',
      },
      {
        name: 'background',
        type: 'string',
        default: "''",
        description: 'Background color',
        deprecated:
          'Set the CSS background-color property on the QR code instead.',
      },
      {
        name: 'radius',
        type: 'number',
        default: '0',
        description: 'Corner radius',
      },
      {
        name: 'error-correction',
        type: 'string',
        values: ['L', 'M', 'Q', 'H'],
        default: 'H',
        description: 'Error correction level',
      },
      {
        name: 'image',
        type: 'string',
        description:
          'URL or data URI of an image, such as a logo, drawn in the centre of the code',
      },
      {
        name: 'image-background',
        type: 'string',
        description:
          'Colour filled behind the centre image, so the code does not show through a transparent one',
      },
      {
        name: 'image-coverage',
        type: 'number',
        description:
          "Share of the code's error-correction capacity the centre image may take, from 0 to 1 (0.5 when unset); higher values scan less reliably",
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/qr-code/qr-code.js`,
    tier: 'free',
  },
  'radio-group': {
    name: 'RadioGroup',
    tagName: 'wa-radio-group',
    category: 'Form Controls',
    description:
      'Radio groups are used to group multiple radios so only one can be selected',
    dependencies: ['button-group'],
    files: {
      react: ['components/RadioGroup.tsx', 'types/radio-group.d.ts'],
      vue: ['components/RadioGroup.vue'],
      angular: ['components/RadioGroup/radio-group.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Group label',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Form field name',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Selected value',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        description: 'Radio size',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes selection required',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'vertical',
        description: 'Layout direction',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the group',
      },
      {
        name: 'invalid',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-radio-group does not declare it',
        deprecated:
          'The invalid state follows required and custom-error; style it with the :state(user-invalid) selector. Removed in the next major.',
      },
      {
        name: 'help-text',
        type: 'string',
        default: "''",
        description: 'Has no effect: wa-radio-group does not declare it',
        deprecated: 'Use hint instead. Removed in the next major.',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/radio-group/radio-group.js`,
    tier: 'free',
  },
  radio: {
    name: 'Radio',
    tagName: 'wa-radio',
    category: 'Form Controls',
    description: 'Radios allow the user to select a single option from a group',
    dependencies: ['icon'],
    files: {
      react: ['components/Radio.tsx', 'types/radio.d.ts'],
      vue: ['components/Radio.vue'],
      angular: ['components/Radio/radio.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'string',
        description: 'The radio value',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the radio',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        description: 'Radio size',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['default', 'button'],
        default: 'default',
        description: 'Radio appearance style',
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the control, submitted with form data',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/radio/radio.js`,
    tier: 'free',
  },
  'random-content': {
    name: 'RandomContent',
    tagName: 'wa-random-content',
    category: 'Display',
    description:
      'Randomly selects and displays one or more of its child elements',
    dependencies: [],
    files: {
      react: ['components/RandomContent.tsx', 'types/random-content.d.ts'],
      vue: ['components/RandomContent.vue'],
      angular: ['components/RandomContent/random-content.component.ts'],
    },
    props: [
      {
        name: 'items',
        type: 'number',
        default: '1',
        description: 'The number of items to display at once',
      },
      {
        name: 'mode',
        type: 'string',
        values: ['random', 'unique', 'sequence'],
        default: 'unique',
        description: 'How items are picked on each randomization',
      },
      {
        name: 'autoplay',
        type: 'boolean',
        default: 'false',
        description:
          'Automatically randomizes the displayed items on an interval',
      },
      {
        name: 'autoplay-interval',
        type: 'number',
        default: '3000',
        description:
          'The number of milliseconds between randomizations when autoplay is enabled',
      },
      {
        name: 'animation',
        type: 'string',
        values: [
          'none',
          'fade',
          'fade-up',
          'fade-down',
          'fade-left',
          'fade-right',
        ],
        default: 'none',
        description: 'The animation to apply when displayed items change',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/random-content/random-content.js`,
    tier: 'free',
  },
  rating: {
    name: 'Rating',
    tagName: 'wa-rating',
    category: 'Form Controls',
    description:
      'Ratings give users a way to quickly view and provide feedback',
    dependencies: ['icon'],
    files: {
      react: ['components/Rating.tsx', 'types/rating.d.ts'],
      vue: ['components/Rating.vue'],
      angular: ['components/Rating/rating.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible label',
      },
      {
        name: 'value',
        type: 'number',
        default: '0',
        description: 'Current rating value',
      },
      {
        name: 'default-value',
        type: 'number',
        default: '0',
        description: 'Value the rating returns to when its form is reset',
      },
      {
        name: 'max',
        type: 'number',
        default: '5',
        description: 'Maximum rating value',
      },
      {
        name: 'precision',
        type: 'number',
        default: '1',
        description: 'Rating precision (e.g., 0.5)',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes the rating readonly',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the rating',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Form field name for submission',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes the rating required for form submission',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Rating size',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/rating/rating.js`,
    tier: 'free',
  },
  'relative-time': {
    name: 'RelativeTime',
    tagName: 'wa-relative-time',
    category: 'Formatting',
    description:
      'Outputs a localized time phrase relative to the current date and time',
    dependencies: [],
    files: {
      react: ['components/RelativeTime.tsx', 'types/relative-time.d.ts'],
      vue: ['components/RelativeTime.vue'],
      angular: ['components/RelativeTime/relative-time.component.ts'],
    },
    props: [
      {
        name: 'date',
        type: 'string',
        description: 'The date/time to calculate from',
      },
      {
        name: 'format',
        type: 'string',
        values: ['long', 'short', 'narrow'],
        default: 'long',
        description: 'The formatting style',
      },
      {
        name: 'numeric',
        type: 'string',
        values: ['always', 'auto'],
        default: 'auto',
        description: 'When to use numeric values',
      },
      {
        name: 'sync',
        type: 'boolean',
        default: 'false',
        description: 'Keeps time in sync',
      },
      {
        name: 'lang',
        type: 'string',
        description: 'The locale to use',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/relative-time/relative-time.js`,
    tier: 'free',
  },
  scroller: {
    name: 'Scroller',
    tagName: 'wa-scroller',
    category: 'Layout',
    description: 'Adds a scrollable container with optional shadow indicators',
    dependencies: [],
    files: {
      react: ['components/Scroller.tsx', 'types/scroller.d.ts'],
      vue: ['components/Scroller.vue'],
      angular: ['components/Scroller/scroller.component.ts'],
    },
    props: [
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'horizontal',
        description: 'Scroll direction',
      },
      {
        name: 'with-scroll-indicator',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-scroller does not declare it',
        deprecated:
          'The scroll shadows show by default; set without-shadow to hide them. Removed in the next major.',
      },
      {
        name: 'without-scrollbar',
        type: 'boolean',
        default: 'false',
        description: 'Hides the scrollbar',
      },
      {
        name: 'without-shadow',
        type: 'boolean',
        default: 'false',
        description: 'Hides shadow indicators',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/scroller/scroller.js`,
    tier: 'free',
  },
  select: {
    name: 'Select',
    tagName: 'wa-select',
    category: 'Form Controls',
    description:
      'Selects allow you to choose items from a menu of predefined options',
    dependencies: ['icon', 'option', 'popup', 'tag'],
    files: {
      react: ['components/Select.tsx', 'types/select.d.ts'],
      vue: ['components/Select.vue'],
      angular: ['components/Select/select.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        default: "''",
        description: 'Form field name',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Selected value(s)',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'Visual appearance',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Select size',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Placeholder text',
      },
      {
        name: 'multiple',
        type: 'boolean',
        default: 'false',
        description: 'Allows multiple selections',
      },
      {
        name: 'max-options-visible',
        type: 'number',
        default: '3',
        description: 'Max visible tags (multiple)',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the select',
      },
      {
        name: 'with-clear',
        type: 'boolean',
        default: 'false',
        description: 'Shows clear button',
      },
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether listbox is open',
      },
      {
        name: 'hoist',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-select does not declare it',
        deprecated:
          'The panel already renders in the top layer, where no ancestor can clip it, so remove this prop. Removed in the next major.',
      },
      {
        name: 'placement',
        type: 'string',
        values: ['top', 'bottom'],
        default: 'bottom',
        description: 'Listbox placement',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Rounded edges',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Label text',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes selection required',
      },
      {
        name: 'invalid',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect: wa-select does not declare it',
        deprecated:
          'The invalid state follows required and custom-error; style it with the :state(user-invalid) selector. Removed in the next major.',
      },
      {
        name: 'help-text',
        type: 'string',
        default: "''",
        description: 'Has no effect: wa-select does not declare it',
        deprecated: 'Use hint instead. Removed in the next major.',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/select/select.js`,
    tier: 'free',
  },
  option: {
    name: 'Option',
    tagName: 'wa-option',
    category: 'Form Controls',
    description:
      'Options define the selectable items within various form controls',
    dependencies: ['icon'],
    files: {
      react: ['components/Option.tsx', 'types/option.d.ts'],
      vue: ['components/Option.vue'],
      angular: ['components/Option/option.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'string',
        default: "''",
        description: 'The option value',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the option',
      },
      {
        name: 'selected',
        type: 'boolean',
        default: 'false',
        description: 'Draws the option in a selected state',
      },
      {
        name: 'label',
        type: 'string',
        description:
          "A custom label for the option (used by select's display input)",
        required: false,
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/option/option.js`,
    tier: 'free',
  },
  skeleton: {
    name: 'Skeleton',
    tagName: 'wa-skeleton',
    category: 'Display',
    description:
      'Skeletons are used to provide a visual representation of where content will eventually load',
    dependencies: [],
    files: {
      react: ['components/Skeleton.tsx', 'types/skeleton.d.ts'],
      vue: ['components/Skeleton.vue'],
      angular: ['components/Skeleton/skeleton.component.ts'],
    },
    props: [
      {
        name: 'effect',
        type: 'string',
        values: ['pulse', 'sheen', 'none'],
        default: 'none',
        description: 'Animation effect',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/skeleton/skeleton.js`,
    tier: 'free',
  },
  slider: {
    name: 'Slider',
    tagName: 'wa-slider',
    category: 'Form Controls',
    description: 'Sliders allow the user to select a value within a range',
    dependencies: [],
    files: {
      react: ['components/Slider.tsx', 'types/slider.d.ts'],
      vue: ['components/Slider.vue'],
      angular: ['components/Slider/slider.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        description: 'Form field name',
      },
      {
        name: 'value',
        type: 'number',
        description: 'Current value',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible label',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'min',
        type: 'number',
        default: '0',
        description: 'Minimum value',
      },
      {
        name: 'max',
        type: 'number',
        default: '100',
        description: 'Maximum value',
      },
      {
        name: 'step',
        type: 'number',
        default: '1',
        description: 'Step increment',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'horizontal',
        description: 'The orientation of the slider',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the slider',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes the slider readonly',
      },
      {
        name: 'range',
        type: 'boolean',
        default: 'false',
        description: 'Converts to a range slider with two thumbs',
      },
      {
        name: 'min-value',
        type: 'number',
        description:
          'Lower thumb of a `range` slider; a form reset returns it here, or to `min` when unset',
      },
      {
        name: 'max-value',
        type: 'number',
        description:
          'Upper thumb of a `range` slider; a form reset returns it here, or to `max` when unset',
      },
      {
        name: 'indicator-offset',
        type: 'number',
        description:
          'Value the filled part of the track starts from; `min` when unset',
      },
      {
        name: 'with-markers',
        type: 'boolean',
        default: 'false',
        description: 'Draws markers at each step',
      },
      {
        name: 'with-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Draws a tooltip above the thumb',
      },
      {
        name: 'tooltip-distance',
        type: 'number',
        default: '8',
        description: 'Gap in pixels between the thumb and its tooltip',
      },
      {
        name: 'tooltip-placement',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left'],
        default: 'top',
        description: 'Side of the thumb the tooltip appears on',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Slider size',
      },
      {
        name: 'autofocus',
        type: 'boolean',
        default: 'false',
        description: 'Automatically focuses the slider on page load',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
      {
        name: 'valueFormatter',
        type: 'function',
        javascriptOnly: true,
        description:
          'Turns a value into the text the tooltip shows and screen readers announce, such as "20 °C" for 20; without it, the value appears as a locale-formatted number',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/slider/slider.js`,
    tier: 'free',
  },
  spinner: {
    name: 'Spinner',
    tagName: 'wa-spinner',
    category: 'Progress',
    description:
      'Spinners are used to show the progress of an indeterminate operation',
    dependencies: [],
    files: {
      react: ['components/Spinner.tsx', 'types/spinner.d.ts'],
      vue: ['components/Spinner.vue'],
      angular: ['components/Spinner/spinner.component.ts'],
    },
    props: [],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/spinner/spinner.js`,
    tier: 'free',
  },
  'split-panel': {
    name: 'SplitPanel',
    tagName: 'wa-split-panel',
    category: 'Layout',
    description:
      'Split panels display two adjacent panels with a divider for resizing',
    dependencies: ['icon'],
    files: {
      react: ['components/SplitPanel.tsx', 'types/split-panel.d.ts'],
      vue: ['components/SplitPanel.vue'],
      angular: ['components/SplitPanel/split-panel.component.ts'],
    },
    props: [
      {
        name: 'position',
        type: 'number',
        default: '50',
        description: 'Divider position (%)',
      },
      {
        name: 'position-in-pixels',
        type: 'number',
        description: 'Divider position (px)',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical'],
        default: 'horizontal',
        description: 'Panel orientation',
      },
      {
        name: 'primary',
        type: 'string',
        values: ['start', 'end'],
        description: 'Primary panel',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables resizing',
      },
      {
        name: 'snap',
        type: 'string',
        description: 'Snap points',
      },
      {
        name: 'snap-threshold',
        type: 'number',
        default: '12',
        description: 'Snap threshold (px)',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/split-panel/split-panel.js`,
    tier: 'free',
  },
  switch: {
    name: 'Switch',
    tagName: 'wa-switch',
    category: 'Form Controls',
    description: 'Switches allow the user to toggle an option on or off',
    dependencies: [],
    files: {
      react: ['components/Switch.tsx', 'types/switch.d.ts'],
      vue: ['components/Switch.vue'],
      angular: ['components/Switch/switch.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        description: 'Form field name',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Form value when checked',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Switch size',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the switch',
      },
      {
        name: 'checked',
        type: 'boolean',
        default: 'false',
        description: 'Whether the switch is on',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes the switch required',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'title',
        type: 'string',
        description: 'Native tooltip text, shown on hover',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/switch/switch.js`,
    tier: 'free',
  },
  'tab-group': {
    name: 'TabGroup',
    tagName: 'wa-tab-group',
    category: 'Navigation',
    description:
      'Tab groups organize content into a container that shows one section at a time',
    dependencies: ['icon'],
    files: {
      react: ['components/TabGroup.tsx', 'types/tab-group.d.ts'],
      vue: ['components/TabGroup.vue'],
      angular: ['components/TabGroup/tab-group.component.ts'],
    },
    props: [
      {
        name: 'placement',
        type: 'string',
        values: ['top', 'bottom', 'start', 'end'],
        default: 'top',
        description: 'Tab position',
      },
      {
        name: 'activation',
        type: 'string',
        values: ['auto', 'manual'],
        default: 'auto',
        description: 'Panel activation method',
      },
      {
        name: 'without-scroll-controls',
        type: 'boolean',
        default: 'false',
        description: 'Disables scroll buttons',
      },
      {
        name: 'active',
        type: 'string',
        description: 'The name of the active tab',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tab-group/tab-group.js`,
    tier: 'free',
  },
  tab: {
    name: 'Tab',
    tagName: 'wa-tab',
    category: 'Navigation',
    description: 'Tabs are used inside tab groups to represent selectable tabs',
    dependencies: ['icon'],
    files: {
      react: ['components/Tab.tsx', 'types/tab.d.ts'],
      vue: ['components/Tab.vue'],
      angular: ['components/Tab/tab.component.ts'],
    },
    props: [
      {
        name: 'panel',
        type: 'string',
        description: 'Associated panel name',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the tab',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tab/tab.js`,
    tier: 'free',
  },
  'tab-panel': {
    name: 'TabPanel',
    tagName: 'wa-tab-panel',
    category: 'Navigation',
    description:
      'Tab panels are used inside tab groups to display content for each tab',
    dependencies: [],
    files: {
      react: ['components/TabPanel.tsx', 'types/tab-panel.d.ts'],
      vue: ['components/TabPanel.vue'],
      angular: ['components/TabPanel/tab-panel.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        default: "''",
        description: 'The panel name',
      },
      {
        name: 'active',
        type: 'boolean',
        default: 'false',
        description: 'Whether the panel is shown',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tab-panel/tab-panel.js`,
    tier: 'free',
  },
  stepper: {
    name: 'Stepper',
    tagName: 'wa-stepper',
    category: 'Navigation',
    description:
      'Steppers walk users through a multi-stage process and show where they are in it',
    dependencies: ['step'],
    files: {
      react: ['components/Stepper.tsx', 'types/stepper.d.ts'],
      vue: ['components/Stepper.vue'],
      angular: ['components/Stepper/stepper.component.ts'],
    },
    props: [
      {
        name: 'active',
        type: 'string',
        default: "''",
        description:
          'Name of the current step; the first step when unset or unmatched',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical', 'auto'],
        default: 'horizontal',
        description:
          'Layout direction; auto stacks the steps when they run out of room',
      },
      {
        name: 'linear',
        type: 'boolean',
        default: 'false',
        description: 'Steps can only be reached once the ones before are done',
      },
      {
        name: 'clickable',
        type: 'boolean',
        default: 'false',
        description: 'Lets users jump to a step by clicking or activating it',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible name for the stepper',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/stepper/stepper.js`,
    tier: 'free',
  },
  step: {
    name: 'Step',
    tagName: 'wa-step',
    category: 'Navigation',
    description:
      'Steps are the individual stages of a stepper, each with a label and a status',
    dependencies: [],
    files: {
      react: ['components/Step.tsx', 'types/step.d.ts'],
      vue: ['components/Step.vue'],
      angular: ['components/Step/step.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        default: "''",
        description:
          "The step's identifier; the stepper's active and its events use it",
      },
      {
        name: 'completed',
        type: 'boolean',
        default: 'false',
        description: 'Marks the step done and shows a checkmark',
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Shows a spinner in place of the step number',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Makes the step unreachable and non-interactive',
      },
      {
        name: 'variant',
        type: 'string',
        values: ['neutral', 'brand', 'success', 'warning', 'danger'],
        default: 'brand',
        description: 'Semantic color of the step marker',
      },
      {
        name: 'attention',
        type: 'string',
        values: ['none', 'pulse', 'bounce'],
        default: 'none',
        description: 'Animates the marker to draw attention to the step',
      },
      {
        name: 'active',
        type: 'boolean',
        default: 'false',
        description: 'Whether this is the current step; set by the stepper',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/step/step.js`,
    tier: 'free',
  },
  tag: {
    name: 'Tag',
    tagName: 'wa-tag',
    category: 'Display',
    description:
      'Tags are used as labels to organize things or indicate selections',
    dependencies: ['icon'],
    files: {
      react: ['components/Tag.tsx', 'types/tag.d.ts'],
      vue: ['components/Tag.vue'],
      angular: ['components/Tag/tag.component.ts'],
    },
    props: [
      {
        name: 'appearance',
        type: 'string',
        values: ['accent', 'filled', 'outlined', 'filled-outlined'],
        default: 'filled-outlined',
        description: 'Visual appearance',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Rounded edges',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Tag size',
      },
      {
        name: 'variant',
        type: 'string',
        values: ['brand', 'neutral', 'success', 'warning', 'danger'],
        default: 'neutral',
        description: 'Theme variant',
      },
      {
        name: 'with-remove',
        type: 'boolean',
        default: 'false',
        description: 'Shows remove button',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tag/tag.js`,
    tier: 'free',
  },
  'tag-input': {
    name: 'TagInput',
    tagName: 'wa-tag-input',
    category: 'Form Controls',
    description:
      'Tag inputs collect a list of short values, such as keywords or labels, as removable tags',
    dependencies: ['icon', 'tag'],
    files: {
      react: ['components/TagInput.tsx', 'types/tag-input.d.ts'],
      vue: ['components/TagInput.vue'],
      angular: ['components/TagInput/tag-input.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: "The tag input's label",
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: "The tag input's hint",
      },
      {
        name: 'value',
        type: 'string',
        description: 'Default value as a delimiter-separated string',
        required: false,
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Placeholder text shown in the text box',
      },
      {
        name: 'delimiter',
        type: 'string',
        default: ',',
        description: 'Characters that turn typed text into a tag',
      },
      {
        name: 'max-tags',
        type: 'number',
        description: 'The maximum number of tags that can be added',
        required: false,
      },
      {
        name: 'min-tags',
        type: 'number',
        description:
          'The minimum number of tags required for the control to be valid',
        required: false,
      },
      {
        name: 'allow-duplicates',
        type: 'boolean',
        default: 'false',
        description: 'Allows the same tag to be added more than once',
      },
      {
        name: 'with-clear',
        type: 'boolean',
        default: 'false',
        description: 'Adds a clear button that removes all tags',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'Visual appearance',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: "The tag input's size",
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Draws a pill-style tag input with rounded edges',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Requires at least one tag',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes the tag input readonly',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the form control',
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the input, submitted with form data',
        required: false,
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Hint for browser autofill',
      },
      {
        name: 'autocapitalize',
        type: 'string',
        values: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
        description: 'Controls automatic capitalization',
      },
      {
        name: 'enterkeyhint',
        type: 'string',
        values: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
        description: 'Hint for Enter key label on virtual keyboards',
      },
      {
        name: 'inputmode',
        type: 'string',
        values: [
          'none',
          'text',
          'decimal',
          'numeric',
          'tel',
          'search',
          'email',
          'url',
        ],
        description: 'Hint for virtual keyboard type',
      },
      {
        name: 'autocorrect',
        type: 'boolean',
        keywords: { true: 'on', false: 'off' },
        description:
          'Turns autocorrect on or off; the browser decides when unset',
      },
      {
        name: 'spellcheck',
        type: 'boolean',
        keywords: { true: 'true', false: 'false' },
        description: 'Turns spell checking on or off; on when unset',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tag-input/tag-input.js`,
    tier: 'free',
  },
  textarea: {
    name: 'Textarea',
    tagName: 'wa-textarea',
    category: 'Form Controls',
    description: 'Textareas collect multi-line text data from the user',
    dependencies: [],
    files: {
      react: ['components/Textarea.tsx', 'types/textarea.d.ts'],
      vue: ['components/Textarea.vue'],
      angular: ['components/Textarea/textarea.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        description: 'Form field name',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Current value',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'Visual appearance',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Textarea size',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Label text',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Placeholder text',
      },
      {
        name: 'rows',
        type: 'number',
        default: '4',
        description: 'Visible rows',
      },
      {
        name: 'resize',
        type: 'string',
        values: ['none', 'vertical', 'horizontal', 'both', 'auto'],
        default: 'vertical',
        description: 'Resize behavior',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the textarea',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes it readonly',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes it required',
      },
      {
        name: 'minlength',
        type: 'number',
        description: 'Minimum length',
      },
      {
        name: 'maxlength',
        type: 'number',
        description: 'Maximum length',
      },
      {
        name: 'spellcheck',
        type: 'boolean',
        keywords: { true: 'true', false: 'false' },
        description: 'Turns spell checking on or off; on when unset',
      },
      {
        name: 'with-count',
        type: 'boolean',
        default: 'false',
        description: 'Shows a character count when maxlength is set',
      },
      {
        name: 'title',
        type: 'string',
        description: 'Native tooltip text, shown on hover',
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Hint for browser autofill',
      },
      {
        name: 'autocapitalize',
        type: 'string',
        values: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
        description: 'Controls automatic capitalization',
      },
      {
        name: 'autofocus',
        type: 'boolean',
        default: 'false',
        description: 'Focuses the control on page load',
      },
      {
        name: 'enterkeyhint',
        type: 'string',
        values: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
        description: 'Hint for Enter key label on virtual keyboards',
      },
      {
        name: 'inputmode',
        type: 'string',
        values: [
          'none',
          'text',
          'decimal',
          'numeric',
          'tel',
          'search',
          'email',
          'url',
        ],
        description: 'Hint for virtual keyboard type',
      },
      {
        name: 'autocorrect',
        type: 'boolean',
        keywords: { true: 'on', false: 'off' },
        description:
          'Turns autocorrect on or off; the browser decides when unset',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/textarea/textarea.js`,
    tier: 'free',
  },
  tooltip: {
    name: 'Tooltip',
    tagName: 'wa-tooltip',
    category: 'Overlays',
    description:
      'Tooltips display additional information based on a specific action',
    dependencies: ['popup'],
    files: {
      react: ['components/Tooltip.tsx', 'types/tooltip.d.ts'],
      vue: ['components/Tooltip.vue'],
      angular: ['components/Tooltip/tooltip.component.ts'],
    },
    props: [
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'right',
          'right-start',
          'right-end',
          'left',
          'left-start',
          'left-end',
        ],
        default: 'top',
        description: 'Tooltip placement',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the tooltip',
      },
      {
        name: 'distance',
        type: 'number',
        default: '8',
        description: 'Distance from target',
      },
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether the tooltip is open',
      },
      {
        name: 'skidding',
        type: 'number',
        default: '0',
        description: 'Offset along target',
      },
      {
        name: 'trigger',
        type: 'string',
        default: 'hover focus',
        description: 'Activation events',
      },
      {
        name: 'without-arrow',
        type: 'boolean',
        default: 'false',
        description: 'Hides the arrow',
      },
      {
        name: 'show-delay',
        type: 'number',
        default: '150',
        description: 'Show delay (ms)',
      },
      {
        name: 'hide-delay',
        type: 'number',
        default: '0',
        description: 'Hide delay (ms)',
      },
      {
        name: 'for',
        type: 'string',
        description: 'The ID of the element the tooltip is anchored to',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tooltip/tooltip.js`,
    tier: 'free',
  },
  tree: {
    name: 'Tree',
    tagName: 'wa-tree',
    category: 'Navigation',
    description:
      'Trees allow you to display a hierarchical list of selectable tree items',
    dependencies: [],
    files: {
      react: ['components/Tree.tsx', 'types/tree.d.ts'],
      vue: ['components/Tree.vue'],
      angular: ['components/Tree/tree.component.ts'],
    },
    props: [
      {
        name: 'selection',
        type: 'string',
        values: ['single', 'multiple', 'leaf', 'leaf-multiple'],
        default: 'single',
        description: 'Selection behavior',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tree/tree.js`,
    tier: 'free',
  },
  'tree-item': {
    name: 'TreeItem',
    tagName: 'wa-tree-item',
    category: 'Navigation',
    description:
      'Tree items are used inside trees to represent hierarchical items',
    dependencies: ['icon', 'checkbox', 'spinner'],
    files: {
      react: ['components/TreeItem.tsx', 'types/tree-item.d.ts'],
      vue: ['components/TreeItem.vue'],
      angular: ['components/TreeItem/tree-item.component.ts'],
    },
    props: [
      {
        name: 'expanded',
        type: 'boolean',
        default: 'false',
        description: 'Expands the item',
      },
      {
        name: 'selected',
        type: 'boolean',
        default: 'false',
        description: 'Selects the item',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the item',
      },
      {
        name: 'lazy',
        type: 'boolean',
        default: 'false',
        description: 'Enables lazy loading',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/tree-item/tree-item.js`,
    tier: 'free',
  },
  'zoomable-frame': {
    name: 'ZoomableFrame',
    tagName: 'wa-zoomable-frame',
    category: 'Display',
    description: 'Zoomable frames display iframe content with zoom controls',
    dependencies: ['button-group', 'icon'],
    files: {
      react: ['components/ZoomableFrame.tsx', 'types/zoomable-frame.d.ts'],
      vue: ['components/ZoomableFrame.vue'],
      angular: ['components/ZoomableFrame/zoomable-frame.component.ts'],
    },
    props: [
      {
        name: 'src',
        type: 'string',
        description: 'URL of content to display',
      },
      {
        name: 'srcdoc',
        type: 'string',
        description: 'Inline HTML to render',
      },
      {
        name: 'zoom',
        type: 'number',
        default: '1',
        description: 'Current zoom level',
      },
      {
        name: 'zoom-levels',
        type: 'string',
        default: '25% 50% 75% 100% 125% 150% 175% 200%',
        description: 'Available zoom levels',
      },
      {
        name: 'allowfullscreen',
        type: 'boolean',
        default: 'false',
        description: 'Enables fullscreen',
      },
      {
        name: 'loading',
        type: 'string',
        values: ['eager', 'lazy'],
        default: 'eager',
        description: 'Loading behavior',
      },
      {
        name: 'without-controls',
        type: 'boolean',
        default: 'false',
        description: 'Hides zoom controls',
      },
      {
        name: 'without-interaction',
        type: 'boolean',
        default: 'false',
        description: 'Disables interaction',
      },
      {
        name: 'sandbox',
        type: 'string',
        description: 'Security restrictions',
      },
      {
        name: 'referrerpolicy',
        type: 'string',
        description: 'Referrer policy',
      },
      {
        name: 'allow',
        type: 'string',
        description:
          'Permissions Policy for the embedded page; read when the frame loads',
      },
      {
        name: 'name',
        type: 'string',
        description: 'Frame name that links and forms can target',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible name describing the framed content',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/zoomable-frame/zoomable-frame.js`,
    tier: 'free',
  },
  callout: {
    name: 'Callout',
    tagName: 'wa-callout',
    category: 'Display',
    description: 'Callouts are used to display important messages inline',
    dependencies: [],
    files: {
      react: ['components/Callout.tsx'],
      vue: ['components/Callout.vue'],
      angular: ['components/Callout/callout.component.ts'],
    },
    props: [
      {
        name: 'appearance',
        type: 'string',
        values: ['accent', 'filled', 'outlined', 'plain', 'filled-outlined'],
        description: "The callout's visual appearance",
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: "The callout's size",
      },
      {
        name: 'variant',
        type: 'string',
        values: ['brand', 'neutral', 'success', 'warning', 'danger'],
        default: 'brand',
        description: "The callout's theme variant",
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/callout/callout.js`,
    tier: 'free',
  },
  'file-input': {
    name: 'FileInput',
    tagName: 'wa-file-input',
    category: 'Form Controls',
    description: 'A drop area to choose files from the device for a form',
    dependencies: [],
    files: {
      react: ['components/FileInput.tsx', 'types/file-input.d.ts'],
      vue: ['components/FileInput.vue'],
      angular: ['components/FileInput/file-input.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible label for the input',
        required: false,
      },
      {
        name: 'hint',
        type: 'string',
        description: 'Descriptive hint text',
        required: false,
      },
      {
        name: 'accept',
        type: 'string',
        description: 'Accepted file types (MIME types or extensions)',
        required: false,
      },
      {
        name: 'capture',
        type: 'string',
        values: ['user', 'environment'],
        description:
          'Camera or mic to open directly on phones and tablets: user (front) or environment (rear)',
        required: false,
      },
      {
        name: 'multiple',
        type: 'boolean',
        default: 'false',
        description: 'Allow multiple file selection',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the input',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes field mandatory',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Input size',
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the control, submitted with form data',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/file-input/file-input.js`,
    tier: 'pro',
  },
  'number-input': {
    name: 'NumberInput',
    tagName: 'wa-number-input',
    category: 'Form Controls',
    description:
      'Number inputs allow users to enter numeric values with optional step controls',
    dependencies: [],
    files: {
      react: ['components/NumberInput.tsx', 'types/number-input.d.ts'],
      vue: ['components/NumberInput.vue'],
      angular: ['components/NumberInput/number-input.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible label',
        required: false,
      },
      {
        name: 'hint',
        type: 'string',
        description: 'Descriptive hint text',
        required: false,
      },
      {
        name: 'value',
        type: 'number',
        description: 'Current value',
        required: false,
      },
      {
        name: 'min',
        type: 'number',
        description: 'Minimum value',
        required: false,
      },
      {
        name: 'max',
        type: 'number',
        description: 'Maximum value',
        required: false,
      },
      {
        name: 'step',
        type: 'number',
        default: '1',
        description: 'Step increment',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the input',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes field mandatory',
      },
      {
        name: 'placeholder',
        type: 'string',
        description: 'Placeholder text',
        required: false,
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Input size',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'Visual appearance',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Gives the input rounded edges',
      },
      {
        name: 'without-steppers',
        type: 'boolean',
        default: 'false',
        description: 'Hides the stepper buttons',
      },
      {
        name: 'title',
        type: 'string',
        description: 'Native tooltip text, shown on hover',
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the control, submitted with form data',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes the input readonly',
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Hint for browser autofill',
      },
      {
        name: 'autofocus',
        type: 'boolean',
        default: 'false',
        description: 'Focuses the control on page load',
      },
      {
        name: 'enterkeyhint',
        type: 'string',
        values: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
        description: 'Hint for Enter key label on virtual keyboards',
      },
      {
        name: 'inputmode',
        type: 'string',
        values: ['numeric', 'decimal'],
        description: 'Hint for virtual keyboard type',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/number-input/number-input.js`,
    tier: 'free',
  },
  'otp-input': {
    name: 'OtpInput',
    tagName: 'wa-otp-input',
    category: 'Form Controls',
    description:
      'OTP inputs collect one-time passcodes, PINs, and other fixed-length codes, one character per segment',
    dependencies: [],
    files: {
      react: ['components/OtpInput.tsx', 'types/otp-input.d.ts'],
      vue: ['components/OtpInput.vue'],
      angular: ['components/OtpInput/otp-input.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'A label shown above the segments',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Hint text shown below the segments',
      },
      {
        name: 'value',
        type: 'string',
        description: 'The current value of the OTP field',
        required: false,
      },
      {
        name: 'length',
        type: 'number',
        default: '6',
        description:
          'Number of character segments to display. Overridden by format when set',
      },
      {
        name: 'format',
        type: 'string',
        default: "''",
        description:
          'Segment format using # as a placeholder; other characters are literal separators',
      },
      {
        name: 'type',
        type: 'string',
        values: ['numeric', 'alpha', 'alphanumeric'],
        default: 'numeric',
        description: 'Allowed character class',
      },
      {
        name: 'case',
        type: 'string',
        values: ['preserve', 'upper', 'lower'],
        default: 'preserve',
        description: 'Case transformation applied to entered characters',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['outlined', 'filled', 'filled-outlined', 'contained'],
        default: 'outlined',
        description: 'Visual appearance of the segments',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'The size of each segment',
      },
      {
        name: 'mask',
        type: 'boolean',
        default: 'false',
        description:
          'Displays entered characters as a mask instead of their real value',
      },
      {
        name: 'with-mask',
        type: 'boolean',
        default: 'false',
        description:
          'Shows a mask character in empty segments as a length hint',
      },
      {
        name: 'autocomplete',
        type: 'string',
        default: 'one-time-code',
        description:
          'The autocomplete attribute forwarded to the underlying input',
      },
      {
        name: 'autosubmit',
        type: 'boolean',
        default: 'false',
        description:
          'Submits the form automatically once all segments are filled',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Makes the field required',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Makes the field readonly',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the form control',
      },
      {
        name: 'name',
        type: 'string',
        description: 'The name of the input, submitted with form data',
        required: false,
      },
      {
        name: 'autofocus',
        type: 'boolean',
        default: 'false',
        description: 'Focuses the control on page load',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: FORM_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/otp-input/otp-input.js`,
    tier: 'free',
  },
  sparkline: {
    name: 'Sparkline',
    tagName: 'wa-sparkline',
    category: 'Display',
    description:
      'Sparklines are small inline data visualizations for showing trends',
    dependencies: [],
    files: {
      react: ['components/Sparkline.tsx', 'types/sparkline.d.ts'],
      vue: ['components/Sparkline.vue'],
      angular: ['components/Sparkline/sparkline.component.ts'],
    },
    props: [
      {
        name: 'data',
        type: 'string',
        description: 'Space-separated numeric data points',
        required: false,
      },
      {
        name: 'label',
        type: 'string',
        description: 'An accessible label for assistive devices',
        required: false,
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['gradient', 'line', 'solid'],
        default: 'solid',
        description: 'Look of the line',
      },
      {
        name: 'trend',
        type: 'string',
        values: ['positive', 'negative', 'neutral'],
        description: 'Trend direction, used for coloring',
        required: false,
      },
      {
        name: 'curve',
        type: 'string',
        values: ['linear', 'natural', 'step'],
        default: 'linear',
        description: 'Interpolation curve style',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/sparkline/sparkline.js`,
    tier: 'pro',
  },
  chart: {
    name: 'Chart',
    tagName: 'wa-chart',
    category: 'Data Display',
    description:
      'Renders interactive data visualisations including bars, lines, pies, and more via Chart.js',
    dependencies: [],
    files: {
      react: ['components/Chart.tsx', 'types/chart.d.ts'],
      vue: ['components/Chart.vue'],
      angular: ['components/Chart/chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name read by screen readers',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Supplementary accessible description for the chart',
      },
      {
        name: 'type',
        type: 'string',
        values: [
          'bar',
          'line',
          'pie',
          'doughnut',
          'polarArea',
          'radar',
          'scatter',
          'bubble',
        ],
        default: 'bar',
        description: 'Visualisation style to use for the datasets',
      },
      {
        name: 'x-label',
        type: 'string',
        description: 'Text label shown along the horizontal axis',
      },
      {
        name: 'y-label',
        type: 'string',
        description: 'Text label shown along the vertical axis',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Where the dataset legend appears around the chart area',
      },
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Layers multiple datasets on a single axis',
      },
      {
        name: 'index-axis',
        type: 'string',
        values: ['x', 'y'],
        default: 'x',
        description:
          'Primary axis for categories (swap to create horizontal charts)',
      },
      {
        name: 'grid',
        type: 'string',
        values: ['x', 'y', 'both', 'none'],
        default: 'both',
        description: 'Controls which background grid lines are visible',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Smallest value the value axis shows',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Largest value the value axis shows',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Turns off entrance and update transitions',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Removes the dataset legend from view',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Suppresses hover tooltips on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/chart/chart.js`,
    tier: 'pro',
  },
  'bar-chart': {
    name: 'BarChart',
    tagName: 'wa-bar-chart',
    category: 'Data Display',
    description:
      'Displays categorical data as horizontal or vertical rectangular bars scaled to their values',
    dependencies: [],
    files: {
      react: ['components/BarChart.tsx'],
      vue: ['components/BarChart.vue'],
      angular: ['components/BarChart/bar-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'orientation',
        type: 'string',
        values: ['vertical', 'horizontal'],
        default: 'vertical',
        description: 'Controls whether bars grow upward or sideways',
      },
      {
        name: 'x-label',
        type: 'string',
        description: 'Caption displayed beneath the horizontal axis',
      },
      {
        name: 'y-label',
        type: 'string',
        description: 'Caption displayed beside the vertical axis',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Layers multiple datasets on a single axis',
      },
      {
        name: 'index-axis',
        type: 'string',
        values: ['x', 'y'],
        default: 'x',
        description:
          'Base axis for category labels (swap to flip chart orientation)',
      },
      {
        name: 'grid',
        type: 'string',
        values: ['x', 'y', 'both', 'none'],
        default: 'both',
        description: 'Selects which background grid lines are drawn',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Smallest value the value axis shows',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Largest value the value axis shows',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/bar-chart/bar-chart.js`,
    tier: 'pro',
  },
  'line-chart': {
    name: 'LineChart',
    tagName: 'wa-line-chart',
    category: 'Data Display',
    description:
      'Connects sequential data points to reveal trends and patterns over a continuous axis',
    dependencies: [],
    files: {
      react: ['components/LineChart.tsx'],
      vue: ['components/LineChart.vue'],
      angular: ['components/LineChart/line-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'x-label',
        type: 'string',
        description: 'Caption displayed beneath the horizontal axis',
      },
      {
        name: 'y-label',
        type: 'string',
        description: 'Caption displayed beside the vertical axis',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Layers multiple datasets on a single axis',
      },
      {
        name: 'index-axis',
        type: 'string',
        values: ['x', 'y'],
        default: 'x',
        description:
          'Base axis for category labels (swap to flip chart orientation)',
      },
      {
        name: 'grid',
        type: 'string',
        values: ['x', 'y', 'both', 'none'],
        default: 'both',
        description: 'Selects which background grid lines are drawn',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Smallest value the value axis shows',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Largest value the value axis shows',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/line-chart/line-chart.js`,
    tier: 'pro',
  },
  'bubble-chart': {
    name: 'BubbleChart',
    tagName: 'wa-bubble-chart',
    category: 'Data Display',
    description:
      'Plots three-dimensional data using position and circle size to encode a third variable',
    dependencies: [],
    files: {
      react: ['components/BubbleChart.tsx'],
      vue: ['components/BubbleChart.vue'],
      angular: ['components/BubbleChart/bubble-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'x-label',
        type: 'string',
        description: 'Caption displayed beneath the horizontal axis',
      },
      {
        name: 'y-label',
        type: 'string',
        description: 'Caption displayed beside the vertical axis',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Layers multiple datasets on a single axis',
      },
      {
        name: 'index-axis',
        type: 'string',
        values: ['x', 'y'],
        default: 'x',
        description:
          'Base axis for category labels (swap to flip chart orientation)',
      },
      {
        name: 'grid',
        type: 'string',
        values: ['x', 'y', 'both', 'none'],
        default: 'both',
        description: 'Selects which background grid lines are drawn',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Smallest value the value axis shows',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Largest value the value axis shows',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/bubble-chart/bubble-chart.js`,
    tier: 'pro',
  },
  'doughnut-chart': {
    name: 'DoughnutChart',
    tagName: 'wa-doughnut-chart',
    category: 'Data Display',
    description:
      'Shows proportional segments in a ring shape with an open center for summary content',
    dependencies: [],
    files: {
      react: ['components/DoughnutChart.tsx'],
      vue: ['components/DoughnutChart.vue'],
      angular: ['components/DoughnutChart/doughnut-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/doughnut-chart/doughnut-chart.js`,
    tier: 'pro',
  },
  'pie-chart': {
    name: 'PieChart',
    tagName: 'wa-pie-chart',
    category: 'Data Display',
    description:
      "Divides a circle into wedges that represent each category's share of the whole",
    dependencies: [],
    files: {
      react: ['components/PieChart.tsx'],
      vue: ['components/PieChart.vue'],
      angular: ['components/PieChart/pie-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/pie-chart/pie-chart.js`,
    tier: 'pro',
  },
  'polar-area-chart': {
    name: 'PolarAreaChart',
    tagName: 'wa-polar-area-chart',
    category: 'Data Display',
    description:
      'Arranges segments of equal angle but varying radius around a central point',
    dependencies: [],
    files: {
      react: ['components/PolarAreaChart.tsx'],
      vue: ['components/PolarAreaChart.vue'],
      angular: ['components/PolarAreaChart/polar-area-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/polar-area-chart/polar-area-chart.js`,
    tier: 'pro',
  },
  'radar-chart': {
    name: 'RadarChart',
    tagName: 'wa-radar-chart',
    category: 'Data Display',
    description:
      'Maps multiple variables onto radial axes to compare profiles at a glance',
    dependencies: [],
    files: {
      react: ['components/RadarChart.tsx'],
      vue: ['components/RadarChart.vue'],
      angular: ['components/RadarChart/radar-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      // stacked, grid, min and max never reach a radar chart: WaChart builds
      // it only a radial r scale that reads none of them. Deprecated by #129;
      // #130 removes them in the next major.
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Has no effect on a radar chart',
        deprecated:
          'Radar charts cannot stack datasets, so remove this prop. Removed in the next major.',
      },
      {
        name: 'grid',
        type: 'string',
        values: ['x', 'y', 'both', 'none'],
        default: 'both',
        description: 'Has no effect on a radar chart',
        deprecated:
          'Hide the radial grid by setting options.scales.r.grid.display to false in the chart JSON config (the application/json script inside the chart). Removed in the next major.',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Has no effect on a radar chart',
        deprecated:
          'Set options.scales.r.min in the chart JSON config (the application/json script inside the chart) instead. Removed in the next major.',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Has no effect on a radar chart',
        deprecated:
          'Set options.scales.r.max in the chart JSON config (the application/json script inside the chart) instead. Removed in the next major.',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/radar-chart/radar-chart.js`,
    tier: 'pro',
  },
  'scatter-chart': {
    name: 'ScatterChart',
    tagName: 'wa-scatter-chart',
    category: 'Data Display',
    description:
      'Positions individual data points by two numeric axes to expose correlations',
    dependencies: [],
    files: {
      react: ['components/ScatterChart.tsx'],
      vue: ['components/ScatterChart.vue'],
      angular: ['components/ScatterChart/scatter-chart.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name announced by assistive technology',
      },
      {
        name: 'description',
        type: 'string',
        description: 'Extended accessible description for the chart',
      },
      {
        name: 'x-label',
        type: 'string',
        description: 'Caption displayed beneath the horizontal axis',
      },
      {
        name: 'y-label',
        type: 'string',
        description: 'Caption displayed beside the vertical axis',
      },
      {
        name: 'legend-position',
        type: 'string',
        values: ['top', 'right', 'bottom', 'left', 'start', 'end'],
        default: 'top',
        description: 'Side of the chart the legend sits on',
      },
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Layers multiple datasets on a single axis',
      },
      {
        name: 'index-axis',
        type: 'string',
        values: ['x', 'y'],
        default: 'x',
        description:
          'Base axis for category labels (swap to flip chart orientation)',
      },
      {
        name: 'grid',
        type: 'string',
        values: ['x', 'y', 'both', 'none'],
        default: 'both',
        description: 'Selects which background grid lines are drawn',
      },
      {
        name: 'min',
        type: 'number',
        description: 'Smallest value the value axis shows',
      },
      {
        name: 'max',
        type: 'number',
        description: 'Largest value the value axis shows',
      },
      {
        name: 'without-animation',
        type: 'boolean',
        default: 'false',
        description: 'Disables entrance and update motion effects',
      },
      {
        name: 'without-legend',
        type: 'boolean',
        default: 'false',
        description: 'Hides the dataset legend entirely',
      },
      {
        name: 'without-tooltip',
        type: 'boolean',
        default: 'false',
        description: 'Prevents hover tooltips from appearing on data points',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/scatter-chart/scatter-chart.js`,
    tier: 'pro',
  },
  toast: {
    name: 'Toast',
    tagName: 'wa-toast',
    category: 'Feedback',
    description:
      'Container that manages and stacks lightweight notification banners at a chosen screen edge',
    dependencies: ['toast-item'],
    files: {
      react: ['components/Toast.tsx', 'types/toast.d.ts'],
      vue: ['components/Toast.vue'],
      angular: ['components/Toast/toast.component.ts'],
    },
    props: [
      {
        name: 'placement',
        type: 'string',
        values: [
          'top-start',
          'top-center',
          'top-end',
          'bottom-start',
          'bottom-center',
          'bottom-end',
        ],
        default: 'top-end',
        description: 'Screen corner or edge where notifications are anchored',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/toast/toast.js`,
    tier: 'free',
  },
  'toast-item': {
    name: 'ToastItem',
    tagName: 'wa-toast-item',
    category: 'Feedback',
    description:
      'A single notification banner that can be stacked inside a Toast container',
    dependencies: [],
    files: {
      react: ['components/ToastItem.tsx', 'types/toast-item.d.ts'],
      vue: ['components/ToastItem.vue'],
      angular: ['components/ToastItem/toast-item.component.ts'],
    },
    props: [
      {
        name: 'variant',
        type: 'string',
        values: ['brand', 'success', 'warning', 'danger', 'neutral'],
        default: 'neutral',
        description: 'Colour scheme reflecting the notification intent',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Controls the overall dimensions of the notification',
      },
      {
        name: 'duration',
        type: 'number',
        default: '5000',
        description:
          'Milliseconds before auto-dismiss. Use 0 to keep the notification visible until closed.',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/toast-item/toast-item.js`,
    tier: 'free',
  },
  accordion: {
    name: 'Accordion',
    tagName: 'wa-accordion',
    category: 'Organization',
    description:
      'Accordions group related disclosure panels and control how many can be open at once',
    dependencies: ['accordion-item'],
    files: {
      react: ['components/Accordion.tsx', 'types/accordion.d.ts'],
      vue: ['components/Accordion.vue'],
      angular: ['components/Accordion/accordion.component.ts'],
    },
    props: [
      {
        name: 'mode',
        type: 'string',
        values: ['single', 'single-collapsible', 'multiple'],
        default: 'multiple',
        description:
          'Controls how many items can be expanded at once. `single` keeps one open, `single-collapsible` allows all to be closed, `multiple` allows any number open.',
      },
      {
        name: 'icon-placement',
        type: 'string',
        values: ['start', 'end'],
        default: 'end',
        description: 'Where the expand/collapse icon is placed on each item',
      },
      {
        name: 'heading-level',
        type: 'string',
        default: '3',
        description:
          'The heading level applied to each item header for assistive technology',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined', 'plain'],
        default: 'outlined',
        description: 'The visual style of the accordion',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/accordion/accordion.js`,
    tier: 'free',
  },
  'accordion-item': {
    name: 'AccordionItem',
    tagName: 'wa-accordion-item',
    category: 'Organization',
    description:
      'Accordion items are the individual disclosure panels placed inside an accordion',
    dependencies: [],
    files: {
      react: ['components/AccordionItem.tsx', 'types/accordion-item.d.ts'],
      vue: ['components/AccordionItem.vue'],
      angular: ['components/AccordionItem/accordion-item.component.ts'],
    },
    props: [
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          'The header text. Use the `label` slot for markup-rich headers.',
      },
      {
        name: 'expanded',
        type: 'boolean',
        default: 'false',
        description: 'Whether the item is expanded',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Whether the item is disabled and cannot be toggled',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/accordion-item/accordion-item.js`,
    tier: 'free',
  },
  'time-input': {
    name: 'TimeInput',
    tagName: 'wa-time-input',
    category: 'Form Controls',
    description: 'Time inputs collect a time of day from the user',
    dependencies: [],
    files: {
      react: ['components/TimeInput.tsx', 'types/time-input.d.ts'],
      vue: ['components/TimeInput.vue'],
      angular: ['components/TimeInput/time-input.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        default: "''",
        description: 'The name of the control, submitted with form data',
      },
      {
        name: 'value',
        type: 'string',
        description: 'The current value as a 24-hour `HH:mm:ss` string',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Whether the control is disabled',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Whether a value is required before form submission',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Whether the control is read-only',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Controls the overall dimensions of the control',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'The visual style of the control',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Draws the control with rounded edges',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'The control label. Use the `label` slot for rich labels.',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description:
          'Help text shown below the control. Use the `hint` slot for rich hints.',
      },
      {
        name: 'with-clear',
        type: 'boolean',
        default: 'false',
        description: 'Shows a clear button when the control has a value',
      },
      {
        name: 'with-now',
        type: 'boolean',
        default: 'false',
        description: 'Shows a button that sets the value to the current time',
      },
      {
        name: 'min',
        type: 'string',
        default: "''",
        description: 'The earliest acceptable time',
      },
      {
        name: 'max',
        type: 'string',
        default: "''",
        description: 'The latest acceptable time',
      },
      {
        name: 'step',
        type: 'number',
        default: '60',
        description: 'The granularity of the value in seconds',
      },
      {
        name: 'hour-format',
        type: 'string',
        values: ['auto', '12', '24'],
        default: 'auto',
        description:
          'Whether to display a 12- or 24-hour clock. `auto` follows the locale.',
      },
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether the time picker dropdown is open',
      },
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
        ],
        default: 'bottom-start',
        description: 'The preferred placement of the dropdown',
      },
      {
        name: 'distance',
        type: 'number',
        default: '0',
        description: 'Gap in pixels between the input and the dropdown',
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Hint for browser autofill',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: DATE_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/time-input/time-input.js`,
    tier: 'free',
  },
  'known-date': {
    name: 'KnownDate',
    tagName: 'wa-known-date',
    category: 'Form Controls',
    description:
      'Known dates collect a calendar date the user already knows, such as a birthday',
    dependencies: [],
    files: {
      react: ['components/KnownDate.tsx', 'types/known-date.d.ts'],
      vue: ['components/KnownDate.vue'],
      angular: ['components/KnownDate/known-date.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        default: "''",
        description: 'The name of the control, submitted with form data',
      },
      {
        name: 'value',
        type: 'string',
        description: 'The current value as a `YYYY-MM-DD` string',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Whether the control is disabled',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'Whether a value is required before form submission',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Whether the control is read-only',
      },
      {
        name: 'size',
        type: 'string',
        values: ['small', 'medium', 'large', 'xs', 's', 'm', 'l', 'xl'],
        deprecatedValues: LONG_SIZES,
        default: 'm',
        description: 'Controls the overall dimensions of the control',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'The visual style of the control',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Draws the control with rounded edges',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'The control label. Use the `label` slot for rich labels.',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description:
          'Help text shown below the control. Use the `hint` slot for rich hints.',
      },
      {
        name: 'min',
        type: 'string',
        default: "''",
        description: 'The earliest acceptable date',
      },
      {
        name: 'max',
        type: 'string',
        default: "''",
        description: 'The latest acceptable date',
      },
      {
        name: 'locale',
        type: 'string',
        default: "''",
        description: 'The locale used to format and parse the date',
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Hint for browser autofill',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
    ],
    deprecatedMethods: DATE_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/known-date/known-date.js`,
    tier: 'free',
  },
  lightbox: {
    name: 'Lightbox',
    tagName: 'wa-lightbox',
    category: 'Media',
    description:
      'Shows the images and videos of a gallery one at a time, full screen, with captions and zoom',
    dependencies: ['lightbox-item'],
    files: {
      react: ['components/Lightbox.tsx', 'types/lightbox.d.ts'],
      vue: ['components/Lightbox.vue'],
      angular: ['components/Lightbox/lightbox.component.ts'],
    },
    props: [
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Whether the viewer is showing',
      },
      {
        name: 'index',
        type: 'number',
        default: '0',
        description:
          'Position of the item to show, counted from 0; set it before opening to pick the first one',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          'Accessible name of the viewer, such as the name of the gallery',
      },
      {
        name: 'loop',
        type: 'boolean',
        default: 'false',
        description:
          'Continues with the first item after the last one, and the other way round',
      },
      {
        name: 'with-thumbnails',
        type: 'boolean',
        default: 'false',
        description: 'Adds a row of thumbnails to jump to any item',
      },
      {
        name: 'without-navigation',
        type: 'boolean',
        default: 'false',
        description:
          'Leaves out the previous and next buttons; swiping and arrow keys stay available',
      },
      {
        name: 'without-counter',
        type: 'boolean',
        default: 'false',
        description: 'Leaves out the position display, such as 3 of 12',
      },
      {
        name: 'without-zoom',
        type: 'boolean',
        default: 'false',
        description: 'Turns zooming off, including its button',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/lightbox/lightbox.js`,
    tier: 'free',
  },
  'lightbox-item': {
    name: 'LightboxItem',
    tagName: 'wa-lightbox-item',
    category: 'Media',
    description:
      'One image or video of a lightbox, wrapped around the thumbnail that opens it',
    dependencies: [],
    files: {
      react: ['components/LightboxItem.tsx', 'types/lightbox-item.d.ts'],
      vue: ['components/LightboxItem.vue'],
      angular: ['components/LightboxItem/lightbox-item.component.ts'],
    },
    props: [
      {
        name: 'type',
        type: 'string',
        values: ['image', 'video'],
        default: 'image',
        description:
          'Whether the item is a picture or a video; a video gets a play button on its thumbnail',
      },
      {
        name: 'src',
        type: 'string',
        default: "''",
        description:
          'Address of the full-size file; also where the thumbnail links to without JavaScript',
      },
      {
        name: 'srcset',
        type: 'string',
        default: "''",
        description:
          'Full-size image in several resolutions, written like the srcset of an img',
      },
      {
        name: 'sizes',
        type: 'string',
        default: "''",
        description:
          'Display width that goes with srcset; worked out from the viewport and the zoom when left out',
      },
      {
        name: 'alt',
        type: 'string',
        default: "''",
        description:
          "Text alternative for the full-size media; falls back to the thumbnail's own alt",
      },
      {
        name: 'caption',
        type: 'string',
        default: "''",
        description: 'Text shown with the item in the viewer',
      },
      {
        name: 'thumbnail',
        type: 'string',
        default: "''",
        description:
          'Address of a small preview, for an item without an img inside',
      },
      {
        name: 'width',
        type: 'number',
        description:
          'Natural width of the full-size media in pixels; with height it reserves the space before loading',
      },
      {
        name: 'height',
        type: 'number',
        description: 'Natural height of the full-size media in pixels',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/lightbox-item/lightbox-item.js`,
    tier: 'free',
  },
  timeline: {
    name: 'Timeline',
    tagName: 'wa-timeline',
    category: 'Organization',
    description: 'Lists events in the order they happened, along a line',
    dependencies: ['timeline-item'],
    files: {
      react: ['components/Timeline.tsx', 'types/timeline.d.ts'],
      vue: ['components/Timeline.vue'],
      angular: ['components/Timeline/timeline.component.ts'],
    },
    props: [
      {
        name: 'orientation',
        type: 'string',
        values: ['horizontal', 'vertical', 'auto'],
        default: 'vertical',
        description:
          'Direction of the line; auto runs in a row where the items fit and in a column where they do not',
      },
      {
        name: 'marker-placement',
        type: 'string',
        values: ['start', 'end', 'alternate'],
        default: 'start',
        description:
          'Side of the content the markers are on; alternate switches from item to item. Column layout only',
      },
      {
        name: 'marker-alignment',
        type: 'string',
        values: ['start', 'center'],
        default: 'start',
        description:
          'Puts the marker at the first line of its item or at the middle of it. Column layout only',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          'Accessible name of the timeline; worth setting when a page has several',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/timeline/timeline.js`,
    tier: 'free',
  },
  'timeline-item': {
    name: 'TimelineItem',
    tagName: 'wa-timeline-item',
    category: 'Organization',
    description:
      'One event of a timeline, with a marker, its content and an optional opposite side',
    dependencies: [],
    files: {
      react: ['components/TimelineItem.tsx', 'types/timeline-item.d.ts'],
      vue: ['components/TimelineItem.vue'],
      angular: ['components/TimelineItem/timeline-item.component.ts'],
    },
    props: [
      {
        name: 'variant',
        type: 'string',
        values: ['neutral', 'brand', 'success', 'warning', 'danger'],
        default: 'neutral',
        description:
          'Semantic color of the marker; add an icon or text, since color alone carries no meaning',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/timeline-item/timeline-item.js`,
    tier: 'free',
  },
  'code-highlighter': {
    name: 'CodeHighlighter',
    tagName: 'wa-code-highlighter',
    category: 'Display',
    description: 'Shows a piece of code in color, with a button that copies it',
    dependencies: [],
    files: {
      react: ['components/CodeHighlighter.tsx', 'types/code-highlighter.d.ts'],
      vue: ['components/CodeHighlighter.vue'],
      angular: ['components/CodeHighlighter/code-highlighter.component.ts'],
    },
    props: [
      {
        name: 'code',
        type: 'string',
        default: "''",
        description:
          'Code to show, exactly as given; wins over code written between the tags and needs no escaping',
      },
      {
        name: 'language',
        type: 'string',
        default: "''",
        description:
          'Language to color the code in, such as html, css, js, ts or json; any other has to be registered first. Plain text when empty',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description:
          'Accessible name of the code block; a translated word for code when left out',
      },
      {
        name: 'without-copy',
        type: 'boolean',
        default: 'false',
        description: 'Leaves out the copy button',
      },
      {
        name: 'without-dedent',
        type: 'boolean',
        default: 'false',
        description:
          'Keeps the indentation of code written between the tags; code from the code prop is never changed',
      },
      {
        name: 'wrap',
        type: 'boolean',
        default: 'false',
        description:
          'Breaks long lines rather than letting the block scroll sideways',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/code-highlighter/code-highlighter.js`,
    tier: 'free',
  },
  counter: {
    name: 'Counter',
    tagName: 'wa-counter',
    category: 'Formatting',
    description:
      'Shows the time left until a date, or the time since one, in units from years to seconds',
    dependencies: [],
    files: {
      react: ['components/Counter.tsx', 'types/counter.d.ts'],
      vue: ['components/Counter.vue'],
      angular: ['components/Counter/counter.component.ts'],
    },
    props: [
      {
        name: 'date',
        type: 'string',
        acceptsDate: true,
        description:
          'Moment to count to or from, as a Date or as text; write text in ISO 8601 with a time zone. Without it, duration applies',
      },
      {
        name: 'duration',
        type: 'number',
        description:
          'Length of a countdown without a date, in milliseconds; it starts when the counter appears and starts over when the value changes',
      },
      {
        name: 'direction',
        type: 'string',
        values: ['down', 'up'],
        default: 'down',
        description: 'Counts down to the date, or up from it',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Accessible name, such as what the countdown is for',
      },
      {
        name: 'largest-unit',
        type: 'string',
        values: ['years', 'months', 'days', 'hours', 'minutes', 'seconds'],
        default: 'days',
        description:
          'Biggest unit on show; longer times count on in it, such as 36 hours with hours',
      },
      {
        name: 'smallest-unit',
        type: 'string',
        values: ['years', 'months', 'days', 'hours', 'minutes', 'seconds'],
        default: 'seconds',
        description: 'Smallest unit on show; anything below it is left out',
      },
      {
        name: 'format',
        type: 'string',
        values: ['long', 'short', 'narrow'],
        default: 'long',
        description: 'Length of the unit names',
      },
      {
        name: 'without-labels',
        type: 'boolean',
        default: 'false',
        description: 'Shows the numbers without their unit names',
      },
      {
        name: 'delimiter',
        type: 'string',
        default: "''",
        description: 'Text between two units, such as a colon',
      },
      {
        name: 'paused',
        type: 'boolean',
        default: 'false',
        description:
          'Holds the count; it goes on from the same reading when turned off',
      },
      {
        name: 'valueFormatter',
        type: 'function',
        javascriptOnly: true,
        description:
          'Turns the number of a unit into the text on show, given the number and its unit; without it, numbers have two digits. Screen readers announce the plain number',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/counter/counter.js`,
    tier: 'free',
  },
  'number-ticker': {
    name: 'NumberTicker',
    tagName: 'wa-number-ticker',
    category: 'Formatting',
    description:
      'Runs a number up or down to its value once it scrolls into view',
    dependencies: [],
    files: {
      react: ['components/NumberTicker.tsx', 'types/number-ticker.d.ts'],
      vue: ['components/NumberTicker.vue'],
      angular: ['components/NumberTicker/number-ticker.component.ts'],
    },
    props: [
      {
        name: 'value',
        type: 'number',
        default: '0',
        description:
          'Number to arrive at; a later change runs from the number on show to the new one',
      },
      {
        name: 'start-value',
        type: 'number',
        default: '0',
        description: 'Number the first run and restart() begin with',
      },
      {
        name: 'duration',
        type: 'number',
        default: '2000',
        description:
          'Longest time a run takes, in milliseconds; 0 shows the value at once',
      },
      {
        name: 'delay',
        type: 'number',
        default: '0',
        description:
          'Milliseconds to wait before a run that begins at start-value',
      },
      {
        name: 'easing',
        type: 'string',
        default: 'cubic-bezier(0.16, 1, 0.3, 1)',
        description: 'Pace of the run, as a CSS easing function',
      },
      {
        name: 'eager',
        type: 'boolean',
        default: 'false',
        description: 'Runs straight away, also while out of view',
      },
      {
        name: 'type',
        type: 'string',
        values: ['currency', 'decimal', 'percent'],
        default: 'decimal',
        description:
          'Shows the number as a plain number, an amount of money or a percentage (0.5 is 50%)',
      },
      {
        name: 'without-grouping',
        type: 'boolean',
        default: 'false',
        description: 'Leaves out thousands separators',
      },
      {
        name: 'currency',
        type: 'string',
        default: 'USD',
        description: 'ISO 4217 code of the currency, such as EUR',
      },
      {
        name: 'currency-display',
        type: 'string',
        values: ['symbol', 'narrowSymbol', 'code', 'name'],
        default: 'symbol',
        description: 'Writes the currency as a symbol, a code or a name',
      },
      {
        name: 'minimum-integer-digits',
        type: 'number',
        description: 'Fewest digits before the decimal point, from 1 to 21',
      },
      {
        name: 'minimum-fraction-digits',
        type: 'number',
        description:
          'Fewest digits after the decimal point, from 0 to 100; also the most when maximum-fraction-digits is unset',
      },
      {
        name: 'maximum-fraction-digits',
        type: 'number',
        description:
          'Most digits after the decimal point, from 0 to 100; also the fewest when minimum-fraction-digits is unset',
      },
      {
        name: 'minimum-significant-digits',
        type: 'number',
        description: 'Fewest significant digits, from 1 to 21',
      },
      {
        name: 'maximum-significant-digits',
        type: 'number',
        description: 'Most significant digits, from 1 to 21',
      },
      {
        name: 'valueFormatter',
        type: 'function',
        javascriptOnly: true,
        description:
          'Turns the number into the text on show, also while it runs, so round it; type, currency and the digit props no longer apply',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/number-ticker/number-ticker.js`,
    tier: 'free',
  },
  ambiance: {
    name: 'Ambiance',
    tagName: 'wa-ambiance',
    category: 'Display',
    description:
      'Reads the colors of an image inside it, so everything around the image can match it',
    dependencies: [],
    files: {
      react: ['components/Ambiance.tsx', 'types/ambiance.d.ts'],
      vue: ['components/Ambiance.vue'],
      angular: ['components/Ambiance/ambiance.component.ts'],
    },
    props: [
      {
        name: 'recolor',
        type: 'string',
        values: ['brand'],
        description:
          "Set to brand to give brand components, links and focus rings inside the image's accent color",
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/ambiance/ambiance.js`,
    tier: 'free',
  },
  video: {
    name: 'Video',
    tagName: 'wa-video',
    category: 'Media',
    description:
      'Displays a video player with customizable controls, captions, and thumbnails',
    dependencies: [
      'dropdown',
      'dropdown-item',
      'popover',
      'slider',
      'button',
      'icon',
    ],
    files: {
      react: ['components/Video.tsx', 'types/video.d.ts'],
      vue: ['components/Video.vue'],
      angular: ['components/Video/video.component.ts'],
    },
    props: [
      {
        name: 'controls',
        type: 'string',
        values: ['none', 'standard', 'full'],
        default: 'standard',
        description: 'The set of controls to display',
      },
      { name: 'src', type: 'string', description: 'The video source URL' },
      {
        name: 'poster',
        type: 'string',
        description: 'Picture to show until the video starts',
      },
      { name: 'title', type: 'string', description: 'The video title' },
      {
        name: 'thumbnails',
        type: 'string',
        description: 'WebVTT file with the preview pictures for the timeline',
      },
      {
        name: 'playing',
        type: 'boolean',
        default: 'false',
        description:
          'True while the video plays; the element sets it, so use play() and pause()',
      },
      {
        name: 'muted',
        type: 'boolean',
        default: 'false',
        description: 'Turns the sound off',
      },
      {
        name: 'volume',
        type: 'number',
        default: '1',
        description: 'Volume, from 0 (silent) to 1 (full)',
      },
      {
        name: 'autoplay',
        type: 'boolean',
        default: 'false',
        description: 'Starts the video as soon as it is on the page',
      },
      {
        name: 'loop',
        type: 'boolean',
        default: 'false',
        description: 'Starts over at the end',
      },
      {
        name: 'autoplay-muted',
        type: 'boolean',
        default: 'false',
        description:
          'Mutes the video from the start, as browsers require for autoplay',
      },
      {
        name: 'autoplay-on-visible',
        type: 'boolean',
        default: 'false',
        description: 'Goes on playing when the user scrolls back to it',
      },
      {
        name: 'preload',
        type: 'string',
        values: ['auto', 'metadata', 'none'],
        default: 'metadata',
        description: 'The browser preload strategy',
      },
      {
        name: 'icon-library',
        type: 'string',
        default: 'system',
        description: "Icon library for the player's buttons",
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/video/video.js`,
    tier: 'pro',
  },
  'rich-text-editor': {
    name: 'RichTextEditor',
    tagName: 'wa-rich-text-editor',
    category: 'Form Controls',
    description:
      'A text field with formatting, links, images and tables, for use in forms',
    dependencies: [],
    files: {
      react: ['components/RichTextEditor.tsx', 'types/rich-text-editor.d.ts'],
      vue: ['components/RichTextEditor.vue'],
      angular: ['components/RichTextEditor/rich-text-editor.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        description: 'Name the content is submitted under in a form',
      },
      {
        name: 'value',
        type: 'string',
        description: 'Content, as HTML or as Markdown depending on format',
      },
      {
        name: 'format',
        type: 'string',
        values: ['html', 'markdown'],
        default: 'html',
        description: 'Language of the value, in and out',
      },
      {
        name: 'label',
        type: 'string',
        default: "''",
        description: 'Visible name of the field; use the label slot for markup',
      },
      {
        name: 'hint',
        type: 'string',
        default: "''",
        description: 'Help text below the field; use the hint slot for markup',
      },
      {
        name: 'placeholder',
        type: 'string',
        default: "''",
        description: 'Text shown while there is no content',
      },
      {
        name: 'size',
        type: 'string',
        values: ['xs', 's', 'm', 'l', 'xl'],
        default: 'm',
        description: 'Size of the control',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'Fill and border of the box',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Turns the editor off',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Shows the content but lets nobody change it',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'The form cannot be submitted while the editor is empty',
      },
      {
        name: 'minlength',
        type: 'number',
        description:
          'Shortest text that passes validation, in characters; formatting is not counted',
      },
      {
        name: 'maxlength',
        type: 'number',
        description:
          'Longest text that passes validation, in characters. A check, not a lock: longer text stays and is reported on submit',
      },
      {
        name: 'with-count',
        type: 'boolean',
        default: 'false',
        description:
          'Adds a counter under the field, counting down once maxlength is set',
      },
      {
        name: 'toolbar',
        type: 'string',
        default:
          'block | bold italic format-menu | link image table | lists | undo redo',
        description:
          'Buttons to show, such as "bold italic | link", in the order you name them. A | sets groups apart, and actions is the place for your own buttons. No toolbar with ""',
      },
      {
        name: 'toolbar-placement',
        type: 'string',
        values: ['top', 'bottom'],
        default: 'top',
        description: 'Edge the toolbar is on',
      },
      {
        name: 'icon-library',
        type: 'string',
        default: 'system',
        description: 'Icon library the buttons take their icons from',
      },
      {
        name: 'disabled-features',
        type: 'string',
        default: "''",
        description:
          'What authors must not use, such as "image table": no button, no shortcut, and nothing of it left in saved or pasted content',
      },
      {
        name: 'heading-levels',
        type: 'string',
        default: '1 2 3',
        description:
          'Which of h1 to h6 authors can choose, such as "2 3"; none with ""',
      },
      {
        name: 'text-colors',
        type: 'string',
        alsoAccepts: 'list',
        description:
          'Your own text colors instead of the built-in ones, such as "#0053c0; #a62424" or [{ color: "#0053c0", label: "Ocean" }]; none with ""',
      },
      {
        name: 'highlight-colors',
        type: 'string',
        alsoAccepts: 'list',
        description: 'Your own marker colors, written like text-colors',
      },
      {
        name: 'link-target',
        type: 'string',
        default: "''",
        description: 'Where links made in the editor open, such as _blank',
      },
      {
        name: 'link-rel',
        type: 'string',
        default: "''",
        description: 'Value for rel on links made in the editor',
      },
      {
        name: 'without-smart-punctuation',
        type: 'boolean',
        default: 'false',
        description:
          'Keeps straight quotes, three dots and double hyphens as typed',
      },
      {
        name: 'without-markdown-shortcuts',
        type: 'boolean',
        default: 'false',
        description:
          'Stops typed Markdown, such as # and a space, from turning into formatting',
      },
      {
        name: 'without-autolink',
        type: 'boolean',
        default: 'false',
        description: 'Leaves typed web addresses as plain text',
      },
      {
        name: 'autocapitalize',
        type: 'string',
        values: ['off', 'none', 'on', 'sentences', 'words', 'characters'],
        description: 'Capital letters the virtual keyboard adds on its own',
      },
      {
        name: 'autocorrect',
        type: 'boolean',
        keywords: { true: 'on', false: 'off' },
        description:
          'Turns the correction of typing errors by the browser on or off',
      },
      {
        name: 'enterkeyhint',
        type: 'string',
        values: ['enter', 'done', 'go', 'next', 'previous', 'search', 'send'],
        description: 'Label of the Enter key on a virtual keyboard',
      },
      {
        name: 'spellcheck',
        type: 'boolean',
        keywords: { true: 'true', false: 'false' },
        description: 'Turns spell checking on or off; on when unset',
      },
      {
        name: 'inputmode',
        type: 'string',
        values: [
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
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
      {
        name: 'imageProvider',
        type: 'function',
        javascriptOnly: true,
        description:
          'Your upload: it receives a picture the author added and resolves to its address, as text or { src, alt }. The image button runs it without a file, so you can open your media library; null adds nothing. Unless set, pictures are stored in the value itself',
      },
      {
        name: 'embedProvider',
        type: 'function',
        javascriptOnly: true,
        description:
          'Your rules for embeds: it receives what the author typed and resolves to the address to show, as text or { src, title, width, height }. null turns the embed down, undefined applies the built-in rules',
      },
      {
        name: 'suggestions',
        type: 'array',
        javascriptOnly: true,
        description:
          'Menus that open while typing, such as mentions: each has a trigger character, a dataSource that returns the matches, and optionally a formatter for a row',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/rich-text-editor/rich-text-editor.js`,
    tier: 'pro',
  },
  'data-grid': {
    name: 'DataGrid',
    tagName: 'wa-data-grid',
    category: 'Data Display',
    description:
      'A table for many rows, with sorting, filters, selection, pages, groups and server data',
    dependencies: [],
    files: {
      react: ['components/DataGrid.tsx', 'types/data-grid.d.ts'],
      vue: ['components/DataGrid.vue'],
      angular: ['components/DataGrid/data-grid.component.ts'],
    },
    props: [
      {
        name: 'data',
        type: 'array',
        javascriptOnly: true,
        onceReady: 'rendered',
        description: 'Your rows, as plain objects',
      },
      {
        name: 'columns',
        type: 'array',
        javascriptOnly: true,
        description:
          'What each column shows and can do, as objects such as { field: "name", label: "Name", filterable: true }',
      },
      {
        name: 'row-key',
        type: 'string',
        description:
          'Field that identifies a row, such as id; needed for selected and expanded rows',
      },
      {
        name: 'label',
        type: 'string',
        description: 'Accessible name of the grid',
      },
      {
        name: 'selectable',
        type: 'string',
        values: ['', 'single', 'multiple', 'none'],
        default: 'none',
        description: 'Lets users select one row or several',
      },
      {
        name: 'selectableRows',
        type: 'function',
        javascriptOnly: true,
        description: 'Says per row whether it can be selected, given the row',
      },
      {
        name: 'selectedKeys',
        type: 'array',
        javascriptOnly: true,
        onceReady: 'rendered',
        description:
          'Selected rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time',
      },
      {
        name: 'sort',
        type: 'array',
        javascriptOnly: true,
        onceReady: 'registered',
        description:
          'Current sorting, such as [{ id: "name", desc: false }]; several entries sort by several columns. Keep the list the same between renders, or the grid takes it as a new one each time',
      },
      {
        name: 'without-sort-removal',
        type: 'boolean',
        default: 'false',
        description:
          'Once a column is sorted, clicks only turn the direction around',
      },
      {
        name: 'sort-desc-first',
        type: 'boolean',
        default: 'false',
        description: 'The first click on a column sorts from high to low',
      },
      {
        name: 'max-multi-sort',
        type: 'number',
        default: '0',
        description: 'How many columns can sort together; 0 for any number',
      },
      {
        name: 'filters',
        type: 'array',
        javascriptOnly: true,
        onceReady: 'registered',
        description:
          'Current column filters, such as [{ id: "city", value: "Oslo" }]. Keep the list the same between renders, or the grid takes it as a new one each time',
      },
      {
        name: 'filter-debounce',
        type: 'number',
        default: '250',
        description:
          'Pause after typing before the server is asked, in milliseconds',
      },
      {
        name: 'with-search',
        type: 'boolean',
        default: 'false',
        description: 'Adds a search field above the grid',
      },
      {
        name: 'searchTerm',
        type: 'string',
        javascriptOnly: true,
        description:
          'Text in the search field; also searches without the field',
      },
      {
        name: 'searchFn',
        type: 'function',
        javascriptOnly: true,
        description:
          'Your own search: given a cell value, the text and the row, it says whether the cell matches',
      },
      {
        name: 'paginate',
        type: 'boolean',
        default: 'false',
        description: 'Splits the rows into pages',
      },
      {
        name: 'page',
        type: 'number',
        default: '0',
        description: 'Page on show, where 0 is the first',
      },
      {
        name: 'page-size',
        type: 'number',
        default: '20',
        description: 'Rows on a page',
      },
      {
        name: 'pageSizeOptions',
        type: 'array',
        javascriptOnly: true,
        description: 'Page sizes users can pick from, such as [10, 50]',
      },
      {
        name: 'dataSource',
        type: 'function',
        javascriptOnly: true,
        description:
          'Loads the rows from your server: it receives sorting, filters, search text, page and an abort signal, and resolves to { rows, total }. Declare it once, since a new function loads again',
      },
      {
        name: 'server',
        type: 'boolean',
        default: 'false',
        description:
          'For rows your own code loads: the grid asks with an event, and shows the data, total and loading state you give it',
      },
      {
        name: 'total',
        type: 'number',
        default: '-1',
        description: 'Number of rows on the server, for the page count',
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        description: 'Shows that rows are on their way',
      },
      {
        name: 'group-by',
        type: 'string',
        alsoAccepts: 'list',
        description:
          'Column to group the rows by, or a list of columns for groups within groups',
      },
      {
        name: 'child-rows',
        type: 'string',
        alsoAccepts: 'function',
        description:
          'Turns the rows into a tree: name the field with the rows below, such as files, or pass a function that finds them',
      },
      {
        name: 'filter-from-leaf-rows',
        type: 'boolean',
        default: 'false',
        description:
          'In a tree, a match deep down brings its parent rows along',
      },
      {
        name: 'rowDetail',
        type: 'function',
        javascriptOnly: true,
        description:
          'Adds a panel that opens below a row; returns its content as text, a DOM node or a Lit template',
      },
      {
        name: 'expandedKeys',
        type: 'array',
        javascriptOnly: true,
        onceReady: 'rendered',
        description:
          'Open rows, by their row-key value. Keep the list the same between renders, or the grid takes it as a new one each time',
      },
      {
        name: 'rowClass',
        type: 'function',
        javascriptOnly: true,
        description:
          'Your own class names per row, given the row; none with null. Reach them with a stylesheet inside the shadow root',
      },
      {
        name: 'columnOrder',
        type: 'array',
        javascriptOnly: true,
        onceReady: 'rendered',
        description:
          'Order of the columns, by their ids. Keep the list the same between renders, or the grid takes it as a new one each time',
      },
      {
        name: 'resizable',
        type: 'boolean',
        default: 'false',
        description: 'Lets users drag columns wider or narrower',
      },
      {
        name: 'reorderable',
        type: 'boolean',
        default: 'false',
        description: 'Lets users drag columns to another place',
      },
      {
        name: 'pinnable',
        type: 'boolean',
        default: 'false',
        description: 'Lets users fix columns to an edge while the rest scrolls',
      },
      {
        name: 'with-column-menu',
        type: 'boolean',
        default: 'false',
        description: 'Gives each column header a menu',
      },
      {
        name: 'with-columns-menu',
        type: 'boolean',
        default: 'false',
        description: 'Adds a menu above the grid to show and hide columns',
      },
      {
        name: 'striped',
        type: 'boolean',
        default: 'false',
        description: 'Shades every other row',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['outlined', 'plain'],
        default: 'outlined',
        description: 'With or without a frame',
      },
      {
        name: 'size',
        type: 'string',
        values: ['xs', 's', 'm', 'l', 'xl'],
        default: 'm',
        description: 'Size of the text and height of the rows',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/data-grid/data-grid.js`,
    tier: 'pro',
  },
  'video-playlist': {
    name: 'VideoPlaylist',
    tagName: 'wa-video-playlist',
    category: 'Media',
    description: 'Several videos in one player, with a list to choose from',
    dependencies: ['video', 'icon'],
    files: {
      react: ['components/VideoPlaylist.tsx', 'types/video-playlist.d.ts'],
      vue: ['components/VideoPlaylist.vue'],
      angular: ['components/VideoPlaylist/video-playlist.component.ts'],
    },
    props: [
      {
        name: 'controls',
        type: 'string',
        values: ['none', 'standard', 'full'],
        default: 'full',
        description: 'Controls every video in the list shows',
      },
      {
        name: 'icon-library',
        type: 'string',
        default: 'system',
        description:
          "Icon library for the playlist's own icons, such as next and previous",
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/video-playlist/video-playlist.js`,
    tier: 'pro',
  },
  'date-picker': {
    name: 'DatePicker',
    tagName: 'wa-date-picker',
    category: 'Form Controls',
    description: 'A calendar on the page to pick a day or a range from',
    dependencies: ['icon'],
    files: {
      react: ['components/DatePicker.tsx', 'types/date-picker.d.ts'],
      vue: ['components/DatePicker.vue'],
      angular: ['components/DatePicker/date-picker.component.ts'],
    },
    props: [
      {
        name: 'mode',
        type: 'string',
        values: ['single', 'range'],
        default: 'single',
        description: 'Pick a single day or a range',
      },
      {
        name: 'value',
        type: 'string',
        description:
          'Chosen day (YYYY-MM-DD), or range (YYYY-MM-DD/YYYY-MM-DD)',
      },
      {
        name: 'min',
        type: 'string',
        description: 'First day that can be picked (YYYY-MM-DD)',
      },
      {
        name: 'max',
        type: 'string',
        description: 'Last day that can be picked (YYYY-MM-DD)',
      },
      {
        name: 'today',
        type: 'string',
        description: 'Date to treat as today (YYYY-MM-DD)',
      },
      {
        name: 'focused-date',
        type: 'string',
        description: 'Day the keyboard focus is on (YYYY-MM-DD)',
      },
      {
        name: 'view',
        type: 'string',
        values: ['months', 'days', 'years'],
        default: 'days',
        description: 'Grid on show: days, months or years',
      },
      {
        name: 'months',
        type: 'number',
        values: ['1', '2'],
        default: '1',
        description: 'How many months to show at once',
      },
      {
        name: 'page-by',
        type: 'string',
        values: ['single', 'months'],
        default: 'months',
        description:
          'How far the arrows move: all visible months or a single one',
      },
      {
        name: 'first-day-of-week',
        type: 'string',
        values: ['auto', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
        default: 'auto',
        description: 'Weekday the rows start with',
      },
      {
        name: 'with-outside-days',
        type: 'boolean',
        default: 'false',
        description: 'Fills the grid with days of the months before and after',
      },
      {
        name: 'with-week-numbers',
        type: 'boolean',
        default: 'false',
        description: 'Adds the ISO week number to each row',
      },
      {
        name: 'weekday-format',
        type: 'string',
        values: ['narrow', 'short', 'long'],
        default: 'short',
        description: 'Length of the weekday names',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Turns the calendar off',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Shows the chosen date but lets nobody change it',
      },
      {
        name: 'disabled-dates',
        type: 'string',
        description: 'Days to block, as YYYY-MM-DD separated by spaces',
      },
      {
        name: 'disabled-days-of-week',
        type: 'string',
        description: 'Weekdays to block, such as "sat sun"',
      },
      {
        name: 'disable-past',
        type: 'boolean',
        default: 'false',
        description: 'Blocks every day before today',
      },
      {
        name: 'disable-future',
        type: 'boolean',
        default: 'false',
        description: 'Blocks every day after today',
      },
      {
        name: 'min-range',
        type: 'number',
        default: '0',
        description: 'Fewest days a range may span; 0 allows any',
      },
      {
        name: 'max-range',
        type: 'number',
        default: '0',
        description: 'Most days a range may span; 0 allows any',
      },
      {
        name: 'size',
        type: 'string',
        values: ['xs', 's', 'm', 'l', 'xl'],
        default: 'm',
        description: 'Size of the control',
      },
      {
        name: 'locale',
        type: 'string',
        description: 'A BCP-47 locale override',
      },
      {
        name: 'isDateDisabled',
        type: 'function',
        javascriptOnly: true,
        description:
          'Blocks each day it returns true for, on top of min, max and the other disabling props',
      },
      {
        name: 'dayContent',
        type: 'function',
        javascriptOnly: true,
        description:
          'Returns what a day shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date',
      },
    ],
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/date-picker/date-picker.js`,
    tier: 'pro',
  },
  'date-input': {
    name: 'DateInput',
    tagName: 'wa-date-input',
    category: 'Form Controls',
    description:
      'A segmented date field with an optional popup calendar, for use in forms',
    dependencies: ['date-picker', 'icon', 'popup'],
    files: {
      react: ['components/DateInput.tsx', 'types/date-input.d.ts'],
      vue: ['components/DateInput.vue'],
      angular: ['components/DateInput/date-input.component.ts'],
    },
    props: [
      {
        name: 'name',
        type: 'string',
        description: 'The name of the form control, submitted with form data',
      },
      {
        name: 'value',
        type: 'string',
        description: 'The current value; ISO date or range',
      },
      {
        name: 'mode',
        type: 'string',
        values: ['single', 'range'],
        default: 'single',
        description: 'Pick a single day or a range',
      },
      {
        name: 'label',
        type: 'string',
        description: 'The input label (use the label slot for HTML)',
      },
      {
        name: 'hint',
        type: 'string',
        description: 'The hint text (use the hint slot for HTML)',
      },
      {
        name: 'size',
        type: 'string',
        values: ['xs', 's', 'm', 'l', 'xl'],
        default: 'm',
        description: 'Size of the control',
      },
      {
        name: 'appearance',
        type: 'string',
        values: ['filled', 'outlined', 'filled-outlined'],
        default: 'outlined',
        description: 'The visual appearance',
      },
      {
        name: 'pill',
        type: 'boolean',
        default: 'false',
        description: 'Fully rounds the ends of the field',
      },
      {
        name: 'required',
        type: 'boolean',
        default: 'false',
        description: 'The form cannot be submitted without a date',
      },
      {
        name: 'readonly',
        type: 'boolean',
        default: 'false',
        description: 'Shows the date but lets nobody change it',
      },
      {
        name: 'disabled',
        type: 'boolean',
        default: 'false',
        description: 'Disables the input',
      },
      {
        name: 'autocomplete',
        type: 'string',
        description: 'Autofill hint for the browser, such as "bday"',
      },
      {
        name: 'with-clear',
        type: 'boolean',
        default: 'false',
        description: 'Adds a button that empties the field once it has a date',
      },
      {
        name: 'min',
        type: 'string',
        description: 'First day that can be picked',
      },
      {
        name: 'max',
        type: 'string',
        description: 'Last day that can be picked',
      },
      {
        name: 'today',
        type: 'string',
        description: 'Date to treat as today (YYYY-MM-DD)',
      },
      {
        name: 'first-day-of-week',
        type: 'string',
        values: ['auto', 'sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'],
        default: 'auto',
        description: 'Weekday the calendar rows start with',
      },
      {
        name: 'disabled-dates',
        type: 'string',
        description: 'Days to block, as YYYY-MM-DD separated by spaces',
      },
      {
        name: 'disabled-days-of-week',
        type: 'string',
        description: 'Weekdays to block, such as "sat sun"',
      },
      {
        name: 'disable-past',
        type: 'boolean',
        default: 'false',
        description: 'Blocks every day before today',
      },
      {
        name: 'disable-future',
        type: 'boolean',
        default: 'false',
        description: 'Blocks every day after today',
      },
      {
        name: 'min-range',
        type: 'number',
        default: '0',
        description: 'Fewest days a range may span; 0 allows any',
      },
      {
        name: 'max-range',
        type: 'number',
        default: '0',
        description: 'Most days a range may span; 0 allows any',
      },
      {
        name: 'months',
        type: 'number',
        values: ['1', '2'],
        default: '1',
        description: 'How many months the calendar shows at once',
      },
      {
        name: 'page-by',
        type: 'string',
        values: ['months', 'single'],
        default: 'months',
        description:
          'How far the arrows move: all visible months or a single one',
      },
      {
        name: 'with-outside-days',
        type: 'boolean',
        default: 'false',
        description:
          'Fills the calendar grid with days of the months before and after',
      },
      {
        name: 'with-week-numbers',
        type: 'boolean',
        default: 'false',
        description: 'Adds the ISO week number to each calendar row',
      },
      {
        name: 'weekday-format',
        type: 'string',
        values: ['narrow', 'short', 'long'],
        default: 'short',
        description: 'Length of the weekday names in the calendar',
      },
      {
        name: 'open',
        type: 'boolean',
        default: 'false',
        description: 'Opens or closes the calendar',
      },
      {
        name: 'placement',
        type: 'string',
        values: [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
        ],
        default: 'bottom-start',
        description: 'Side of the field the calendar opens on',
      },
      {
        name: 'distance',
        type: 'number',
        default: '0',
        description: 'Gap between field and calendar, in pixels',
      },
      {
        name: 'custom-error',
        type: 'string',
        description:
          'Custom validation message; the control is invalid while it is set',
      },
      {
        name: 'isDateDisabled',
        type: 'function',
        javascriptOnly: true,
        description:
          'Blocks each day of the popup calendar it returns true for, on top of min, max and the other disabling props. A typed date is not checked, so validate it as well',
      },
      {
        name: 'dayContent',
        type: 'function',
        javascriptOnly: true,
        description:
          'Returns what a day in the popup calendar shows in place of its number: trusted HTML, a Lit template, or null to keep the number. Screen readers announce only the date',
      },
    ],
    deprecatedMethods: DATE_CONTROL_METHODS,
    importPath: `${WEB_AWESOME_FREE_PACKAGE}/dist/components/date-input/date-input.js`,
    tier: 'pro',
  },
};

/**
 * Get a component definition by name
 */
export function getComponent(name: string): ComponentDefinition | null {
  return LOCAL_REGISTRY[name.toLowerCase()] ?? null;
}

/**
 * Get all available components
 */
export function getAllComponents(): ComponentRegistry {
  return LOCAL_REGISTRY;
}

/**
 * Get component names
 */
export function getComponentNames(): string[] {
  return Object.keys(LOCAL_REGISTRY);
}

/**
 * Check if a component exists
 */
export function hasComponent(name: string): boolean {
  return name.toLowerCase() in LOCAL_REGISTRY;
}

/**
 * Normalize a user-provided component name to the canonical name stored in
 * the registry. Accepts kebab-case (`button-group`), PascalCase
 * (`ButtonGroup`), or any variant that `toKebabCase` can canonicalize, and
 * returns the registry's `component.name` verbatim — e.g. `qr-code`
 * resolves to `QrCode` (the form the registry happens to store), and the
 * caller is guaranteed to get exactly the casing used for directory,
 * snapshot, and `config.installedComponents` keys instead of a
 * reconstruction from the kebab form. Returns `null` if no component
 * matches.
 */
export function normalizeComponentName(input: string): string | null {
  const component = getComponent(toKebabCase(input));
  return component ? component.name : null;
}

// Note: Remote registry fetch has been removed.
// Use LOCAL_REGISTRY directly or getAllComponents() for component data.
