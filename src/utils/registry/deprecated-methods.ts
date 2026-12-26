/**
 * The methods a wrapper exposes: the public ones Web Awesome documents, from
 * the component metadata, then the registry's `deprecatedMethods`.
 */

import type { ComponentMetadata } from '../metadata-types.js';
import type { ComponentDefinition } from './types.js';

export type WrapperMethod = ComponentMetadata['methods'][number] & {
  /** Present on a deprecated method: what to do instead, and when it goes. */
  deprecated?: string;
};

export function componentMethods(
  metadata: Pick<ComponentMetadata, 'methods'> | undefined,
  component: Pick<ComponentDefinition, 'deprecatedMethods'> | undefined
): WrapperMethod[] {
  return [
    ...(metadata?.methods ?? []),
    ...(component?.deprecatedMethods ?? []).map((method) => ({
      ...method,
      parameters: method.parameters ? [...method.parameters] : undefined,
    })),
  ];
}
