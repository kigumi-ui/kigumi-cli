/**
 * The components a Web Awesome parent recognises only as its direct children
 * (ADR 0019). Angular keeps a component's own tag in the page, so a `k-*`
 * tag around the element hides it from such a parent. Their Angular Templates
 * match the Web Awesome tag instead: `<wa-tab>` inside `<k-tab-group>`.
 *
 * Committed by hand, never derived: the CEM does not say how a parent finds
 * its children. Before adding a component, read how its parent looks them up;
 * a parent that searches deeper (Select, Radio Group) needs no entry.
 */

/**
 * What the `k-*` tag of a direct child means:
 *
 * - `deprecated`: works as before, but the parent does not recognise it
 * - `standalone`: right for the component on its own, outside its parent
 * - `none`: there is no `k-*` tag, only the Web Awesome tag
 */
export type OldTag = 'deprecated' | 'standalone' | 'none';

export interface AngularDirectChild {
  /** Registry key of the parent that looks for it. */
  parent: string;
  oldTag: OldTag;
}

/** Keyed by registry key, which is the tag without `wa-`. */
export const ANGULAR_DIRECT_CHILDREN: Readonly<
  Record<string, AngularDirectChild>
> = {
  'accordion-item': { parent: 'accordion', oldTag: 'deprecated' },
  'breadcrumb-item': { parent: 'breadcrumb', oldTag: 'deprecated' },
  'carousel-item': { parent: 'carousel', oldTag: 'deprecated' },
  'dropdown-item': { parent: 'dropdown', oldTag: 'deprecated' },
  step: { parent: 'stepper', oldTag: 'deprecated' },
  tab: { parent: 'tab-group', oldTag: 'deprecated' },
  'tab-panel': { parent: 'tab-group', oldTag: 'deprecated' },
  'timeline-item': { parent: 'timeline', oldTag: 'none' },
  'toast-item': { parent: 'toast', oldTag: 'deprecated' },
  'tree-item': { parent: 'tree', oldTag: 'deprecated' },
  video: { parent: 'video-playlist', oldTag: 'standalone' },
};
