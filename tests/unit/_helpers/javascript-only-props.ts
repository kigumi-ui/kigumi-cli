/**
 * The registry props of one component that a Template sets as properties,
 * JavaScript-only or taking a list, by name: what each
 * registry function harness hands the shared contract as `properties`
 * (issue #296). Read from the registry, not the metadata, so the metadata
 * cannot bless a prop the registry never surfaced.
 */
import type { ComponentMetadata } from '../../../src/utils/metadata-types.js';
import type { ComponentDefinition } from '../../../src/utils/registry/types.js';

export function javascriptOnlyPropNames(
  definition: Pick<ComponentDefinition, 'props'>
): string[] {
  return definition.props
    .filter((prop) => prop.javascriptOnly || prop.alsoAccepts)
    .map((prop) => prop.name);
}

/**
 * The CEM attributes a Template writes as attributes: all but the ones whose
 * prop also takes a list or a function (`alsoAccepts`), which are proved as
 * properties.
 */
export function writtenAsAttributes(
  attributes: ComponentMetadata['attributes'],
  properties: readonly string[]
): ComponentMetadata['attributes'] {
  return attributes.filter((attribute) => !properties.includes(attribute.name));
}

/**
 * The props a wrapper may set only once the element is ready (issue #330):
 * the element loses or misreads an earlier value. Pinned, not read from the
 * registry: a prop that loses its `onceReady` mark would otherwise be proved
 * the wrong way and pass.
 */
export const ONCE_READY: Readonly<Record<string, readonly string[]>> = {
  'data-grid': [
    'data',
    'sort',
    'filters',
    'selectedKeys',
    'expandedKeys',
    'columnOrder',
  ],
};
