/**
 * The registry's JavaScript-only props for one component, by name: what each
 * registry function harness hands the shared contract as `properties`
 * (issue #296). Read from the registry, not the metadata, so the metadata
 * cannot bless a prop the registry never surfaced.
 */
import type { ComponentDefinition } from '../../../src/utils/registry/types.js';

export function javascriptOnlyPropNames(
  definition: Pick<ComponentDefinition, 'props'>
): string[] {
  return definition.props
    .filter((prop) => prop.javascriptOnly)
    .map((prop) => prop.name);
}
