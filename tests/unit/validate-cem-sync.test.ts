/**
 * CEM Sync Validation Tests
 *
 * Tests for scripts/validate-cem-sync.ts — verifies that every component in
 * CEM has a registry entry and vice versa.
 *
 * NOTE: These run against the current project state. If the registry or CEM
 * changes, assertions may need updating.
 */

import { describe, it, expect } from 'vitest';
import {
  validateCemSync,
  parseStringEnum,
  checkPropValueDrift,
  allowlistedKeysInRegistry,
  checkAttributeDrift,
  checkDeprecationDrift,
  checkDefaultDrift,
  checkPropertyCoverage,
  checkPropertyDrift,
  countDrift,
  parseCemAttributes,
  GLOBAL_ATTRIBUTE_ALLOWLIST,
  KIGUMI_DEPRECATIONS,
  COMPONENT_ATTRIBUTE_ALLOWLIST,
  INERT_ON_AXISLESS_CHART,
  INERT_ON_RADIAL_CHART,
  type AttributeAllowlistEntry,
  type AttributePolicy,
  type CemManifest,
  type DefaultAllowlistEntry,
  type KigumiDeprecation,
  type PropertyPolicy,
  type SyncFinding,
  checkTierDrift,
} from '../../scripts/validate-cem-sync.js';
import type { ComponentDefinition } from '../../src/utils/registry/types.js';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';

describe('validate:cem-sync', () => {
  it('should return a valid result structure', async () => {
    const result = await validateCemSync();

    expect(result).toHaveProperty('passed');
    expect(result).toHaveProperty('findings');
    expect(result).toHaveProperty('stats');
    expect(Array.isArray(result.findings)).toBe(true);
  });

  it('should report non-zero CEM and registry component counts', async () => {
    const result = await validateCemSync();

    expect(result.stats.metadataComponents).toBeGreaterThan(0);
    expect(result.stats.registryComponents).toBeGreaterThan(0);
  });

  it('should have synced components when both sources are populated', async () => {
    const result = await validateCemSync();

    expect(result.stats.synced).toBeGreaterThan(0);
  });

  it('should categorize all findings with valid severity and category', async () => {
    const result = await validateCemSync();

    for (const finding of result.findings) {
      expect(['error', 'warning']).toContain(finding.severity);
      expect(finding.component).toBeTruthy();
      expect(finding.message).toBeTruthy();
      expect([
        'missing-from-registry',
        'missing-from-cem',
        'prop-value-drift',
        'allowlisted-but-wrapped',
        'attribute-missing-from-registry',
        'prop-missing-from-cem',
        'stale-allowlist-entry',
        'stale-kigumi-deprecation',
        'deprecation-missing-from-registry',
        'deprecation-missing-from-cem',
        'default-drift',
        'stale-default-allowlist-entry',
      ]).toContain(finding.category);
    }
  });

  it('should pass when no error-severity findings exist', async () => {
    const result = await validateCemSync();

    const errors = result.findings.filter((f) => f.severity === 'error');
    expect(result.passed).toBe(errors.length === 0);
  });

  it('onlyInCem stat matches count of missing-from-registry findings', async () => {
    const result = await validateCemSync();

    const missing = result.findings.filter(
      (f) => f.category === 'missing-from-registry'
    ).length;
    expect(result.stats.onlyInCem).toBe(missing);
  });

  it('onlyInRegistry stat matches count of missing-from-cem findings', async () => {
    const result = await validateCemSync();

    const missing = result.findings.filter(
      (f) => f.category === 'missing-from-cem'
    ).length;
    expect(result.stats.onlyInRegistry).toBe(missing);
  });

  it('propValueDrift stat matches count of prop-value-drift findings', async () => {
    const result = await validateCemSync();

    const drift = result.findings.filter(
      (f) => f.category === 'prop-value-drift'
    ).length;
    expect(result.stats.propValueDrift).toBe(drift);
  });

  it('reports drift counts from the findings it returns', async () => {
    const result = await validateCemSync();

    expect(result.stats).toMatchObject(countDrift(result.findings));
  });

  it('reports whether the prop-value half actually ran', async (ctx) => {
    // Every assertion above holds just as well when no manifest was read --
    // which is how the silent no-op survived. This one asserts the premise the
    // others depend on, so a run that compared nothing cannot look like a run
    // that compared everything.
    const result = await validateCemSync();

    if (!result.cem.usable) {
      // No complete manifest here (fresh clone, no Pro install). That is a
      // legitimate environment, but it must surface as a skip, never as a
      // silent pass.
      ctx.skip();
      return;
    }

    expect(result.cem.outcome).toBe('complete');
    expect(result.cem.reason).toMatch(/\d+ components/);
  });
});

describe('parseStringEnum (prop-value drift discriminator)', () => {
  it('parses a pure string-literal union into its members', () => {
    expect(parseStringEnum("'small' | 'medium' | 'large'")).toEqual([
      'small',
      'medium',
      'large',
    ]);
  });

  it('recognises the widened WA 3.6.0 size union', () => {
    expect(
      parseStringEnum(
        "'xs' | 's' | 'm' | 'l' | 'xl' | 'small' | 'medium' | 'large'"
      )
    ).toEqual(['xs', 's', 'm', 'l', 'xl', 'small', 'medium', 'large']);
  });

  it('returns null for open-ended (non-enum) types', () => {
    expect(parseStringEnum('string')).toBeNull();
    expect(parseStringEnum('number')).toBeNull();
    expect(parseStringEnum(undefined)).toBeNull();
  });

  it('returns null for mixed unions that are not all string literals', () => {
    // A union mixing a literal with an open type is not a closed enum.
    expect(parseStringEnum("'small' | string")).toBeNull();
    expect(parseStringEnum("boolean | 'auto'")).toBeNull();
  });

  it('handles double-quoted literals', () => {
    expect(parseStringEnum('"a" | "b"')).toEqual(['a', 'b']);
  });
});

describe('checkPropValueDrift', () => {
  const sizedButton = (
    deprecatedValues?: Record<string, string>
  ): Map<string, ComponentDefinition> =>
    new Map([
      [
        'button',
        {
          ...LOCAL_REGISTRY.button,
          props: [
            {
              name: 'size',
              type: 'string',
              values: ['medium', 's', 'm'],
              default: 'm',
              ...(deprecatedValues ? { deprecatedValues } : {}),
            },
          ],
        },
      ],
    ]);
  const cemWithout = new Map([['wa-button', { size: "'s' | 'm'" }]]);
  const cemWith = new Map([['wa-button', { size: "'medium' | 's' | 'm'" }]]);
  const errors = (findings: SyncFinding[]): string[] =>
    findings.filter((f) => f.severity === 'error').map((f) => f.message);

  it('fails when the registry offers a value the CEM no longer declares', () => {
    expect(errors(checkPropValueDrift(sizedButton(), cemWithout))).toEqual([
      expect.stringContaining('button.size advertises value(s) [medium]'),
    ]);
  });

  it('lets a deprecated value leave the CEM', () => {
    expect(
      errors(checkPropValueDrift(sizedButton({ medium: 'm' }), cemWithout))
    ).toEqual([]);
  });

  it('accepts a deprecated value the CEM still declares', () => {
    expect(checkPropValueDrift(sizedButton({ medium: 'm' }), cemWith)).toEqual(
      []
    );
  });
});

describe('allowlistedKeysInRegistry', () => {
  it('returns allowlist keys that also appear in the registry', () => {
    expect(
      allowlistedKeysInRegistry(
        ['video', 'button', 'data-grid'],
        new Set(['video', 'date-picker'])
      )
    ).toEqual(['video']);
  });

  it('returns empty when the allowlist and registry are disjoint', () => {
    expect(
      allowlistedKeysInRegistry(
        ['button', 'input'],
        new Set(['data-grid', 'date-picker'])
      )
    ).toEqual([]);
  });
});

describe('checkAttributeDrift', () => {
  function makeDef(props: ComponentDefinition['props']): ComponentDefinition {
    return {
      name: 'Widget',
      tagName: 'wa-widget',
      category: 'Test',
      description: 'Fixture component',
      dependencies: [],
      files: {},
      props,
      importPath: '@awesome.me/webawesome/dist/components/widget/widget.js',
      tier: 'free',
    };
  }

  function policy(
    perComponent: AttributePolicy['perComponent'] = {}
  ): AttributePolicy {
    return { global: GLOBAL_ATTRIBUTE_ALLOWLIST, perComponent };
  }

  const backfill: AttributeAllowlistEntry = {
    kind: 'backfill',
    reason: 'fixture',
  };

  it('warns on a CEM attribute with no matching registry prop', () => {
    const findings = checkAttributeDrift(
      new Map([['widget', makeDef([])]]),
      new Map([['wa-widget', { href: 'string' }]]),
      policy()
    );

    expect(findings).toEqual([
      {
        component: 'widget',
        category: 'attribute-missing-from-registry',
        severity: 'warning',
        message: expect.stringContaining('"href"'),
      },
    ]);
  });

  it('does not warn on the shipped globally allowlisted attributes', () => {
    const findings = checkAttributeDrift(
      new Map([['widget', makeDef([])]]),
      new Map([
        ['wa-widget', { dir: 'string', lang: 'string', 'did-ssr': undefined }],
      ]),
      policy()
    );

    expect(findings).toEqual([]);
  });

  it('does not warn on a with-* SSR slot hint', () => {
    const findings = checkAttributeDrift(
      new Map([['widget', makeDef([])]]),
      new Map([['wa-widget', { 'with-label': 'boolean' }]]),
      policy()
    );

    expect(findings).toEqual([]);
  });

  it('does not warn on a per-component allowlisted attribute', () => {
    const findings = checkAttributeDrift(
      new Map([['tab', makeDef([])]]),
      new Map([['wa-tab', { role: 'string' }]]),
      policy({
        tab: { role: { kind: 'intentional', reason: 'managed internally' } },
      })
    );

    expect(findings).toEqual([]);
  });

  it('matches a CEM attribute present under the kebab-cased prop name', () => {
    const findings = checkAttributeDrift(
      new Map([['widget', makeDef([{ name: 'autoFocus', type: 'boolean' }])]]),
      new Map([['wa-widget', { 'auto-focus': 'boolean' }]]),
      policy()
    );

    expect(findings).toEqual([]);
  });

  it('matches a camelCase CEM attribute to the prop of the same name', () => {
    // Lit properties without an explicit `attribute:` option appear in the CEM
    // under their camelCase property name, e.g. wa-dropdown-item's submenuOpen.
    const findings = checkAttributeDrift(
      new Map([
        ['dropdown-item', makeDef([{ name: 'submenuOpen', type: 'boolean' }])],
      ]),
      new Map([['wa-dropdown-item', { submenuOpen: 'boolean' }]]),
      policy()
    );

    expect(findings).toEqual([]);
  });

  it('allowlists a camelCase CEM attribute under its kebab-cased key', () => {
    const findings = checkAttributeDrift(
      new Map([['dropdown-item', makeDef([])]]),
      new Map([['wa-dropdown-item', { submenuOpen: 'boolean' }]]),
      policy({ 'dropdown-item': { 'submenu-open': backfill } })
    );

    expect(findings).toEqual([]);
  });

  it('quotes a missing camelCase attribute as the CEM spells it', () => {
    const findings = checkAttributeDrift(
      new Map([['dropdown-item', makeDef([])]]),
      new Map([['wa-dropdown-item', { submenuOpen: 'boolean' }]]),
      policy()
    );

    expect(findings).toHaveLength(1);
    expect(findings[0].message).toContain('"submenuOpen"');
  });

  describe('a registry prop the CEM does not declare (issue #145)', () => {
    it.each([
      ['plain name', 'hoist', { placement: 'string' }],
      ['kebab name', 'help-text', { hint: 'string' }],
      ['camelCase name', 'submenuOpen', { variant: 'string' }],
    ])('is an error for a %s', (_label, prop, cemAttrs) => {
      const findings = checkAttributeDrift(
        new Map([['widget', makeDef([{ name: prop, type: 'boolean' }])]]),
        new Map([['wa-widget', cemAttrs]]),
        policy()
      );

      expect(findings).toEqual([
        // The premise: the CEM side still reports its own unmatched attribute.
        expect.objectContaining({
          category: 'attribute-missing-from-registry',
        }),
        expect.objectContaining({
          component: 'widget',
          category: 'prop-missing-from-cem',
          severity: 'error',
          message: expect.stringContaining(`widget.${prop}`),
        }),
      ]);
    });

    it('leaves a deprecated prop to checkDeprecationDrift, which owns its reason', () => {
      const findings = checkAttributeDrift(
        new Map([
          [
            'widget',
            makeDef([{ name: 'hoist', type: 'boolean', deprecated: 'Gone.' }]),
          ],
        ]),
        new Map([['wa-widget', {}]]),
        policy()
      );

      expect(findings).toEqual([]);
    });
  });

  it('does not treat an inherited object key as an allowlist entry', () => {
    const findings = checkAttributeDrift(
      new Map([['widget', makeDef([])]]),
      new Map([['wa-widget', { constructor: 'string' }]]),
      policy()
    );

    expect(findings.map((f) => f.category)).toEqual([
      'attribute-missing-from-registry',
    ]);
  });

  describe('stale allowlist entries', () => {
    function staleFindings(
      registry: Array<[string, ComponentDefinition]>,
      cem: Array<[string, Record<string, string | undefined>]>,
      perComponent: AttributePolicy['perComponent']
    ) {
      return checkAttributeDrift(
        new Map(registry),
        new Map(cem),
        policy(perComponent)
      );
    }

    const staleError = (component: string, text: string) => ({
      component,
      category: 'stale-allowlist-entry',
      severity: 'error',
      message: expect.stringContaining(text),
    });

    it('errors when the registry now surfaces the attribute', () => {
      const findings = staleFindings(
        [['dropdown-item', makeDef([{ name: 'href', type: 'string' }])]],
        [['wa-dropdown-item', { href: 'string' }]],
        { 'dropdown-item': { href: backfill } }
      );

      expect(findings).toEqual([
        staleError('dropdown-item', 'registry now has a matching prop'),
      ]);
    });

    it('errors when a camelCase CEM attribute is surfaced but still allowlisted', () => {
      // The #101/#102 backfill path: add the prop, forget the allowlist entry.
      const findings = staleFindings(
        [
          [
            'dropdown-item',
            makeDef([{ name: 'submenuOpen', type: 'boolean' }]),
          ],
        ],
        [['wa-dropdown-item', { submenuOpen: 'boolean' }]],
        { 'dropdown-item': { 'submenu-open': backfill } }
      );

      expect(findings).toEqual([
        staleError('dropdown-item', 'registry now has a matching prop'),
      ]);
    });

    it('errors when the CEM no longer declares the attribute', () => {
      const findings = staleFindings(
        [['widget', makeDef([])]],
        [['wa-widget', {}]],
        { widget: { removed: backfill } }
      );

      expect(findings).toEqual([
        staleError('widget', 'declares no such attribute'),
      ]);
    });

    it('errors on a key that is not kebab-cased, instead of warning forever', () => {
      const findings = staleFindings(
        [['dropdown-item', makeDef([])]],
        [['wa-dropdown-item', { submenuOpen: 'boolean' }]],
        { 'dropdown-item': { submenuOpen: backfill } }
      );

      expect(findings).toEqual([
        {
          component: 'dropdown-item',
          category: 'attribute-missing-from-registry',
          severity: 'warning',
          message: expect.stringContaining('"submenuOpen"'),
        },
        staleError('dropdown-item', 'declares no such attribute'),
      ]);
    });

    it('errors when the component is missing from the CEM', () => {
      const findings = staleFindings([['widget', makeDef([])]], [], {
        widget: { href: backfill },
      });

      expect(findings).toEqual([
        staleError('widget', 'declares no such attribute'),
      ]);
    });

    it('errors when the component is not in the registry', () => {
      const findings = staleFindings([], [['wa-gone', { href: 'string' }]], {
        gone: { href: backfill },
      });

      expect(findings).toEqual([
        staleError('gone', 'not a registry component'),
      ]);
    });
  });
});

describe('JavaScript-only props (issue #296)', () => {
  const formatter = {
    name: 'valueFormatter',
    type: 'function',
    javascriptOnly: true,
  } as const;
  const def = (props: ComponentDefinition['props']): ComponentDefinition => ({
    name: 'Widget',
    tagName: 'wa-widget',
    category: 'Test',
    description: 'Fixture component',
    dependencies: [],
    files: {},
    props,
    importPath: '@awesome.me/webawesome/dist/components/widget/widget.js',
    tier: 'free',
  });
  const cem = (
    attributes: Record<string, string>,
    fields: string[],
    readonly: string[] = []
  ): Parameters<typeof checkPropertyDrift>[1] => ({
    types: new Map([['wa-widget', attributes]]),
    fields: new Map([
      [
        'wa-widget',
        new Map([
          ...fields.map((f) => [f, false] as const),
          ...readonly.map((f) => [f, true] as const),
        ]),
      ],
    ]),
  });

  it('are skipped by the attribute check on both sides', () => {
    const findings = checkAttributeDrift(
      new Map([['widget', def([formatter])]]),
      new Map([['wa-widget', { 'value-formatter': 'string' }]]),
      { global: GLOBAL_ATTRIBUTE_ALLOWLIST, perComponent: {} }
    );

    // The prop does not answer for the attribute of the same kebab name.
    expect(findings.map((f) => f.category)).toEqual([
      'attribute-missing-from-registry',
    ]);
  });

  it('pass when the CEM declares the field', () => {
    expect(
      checkPropertyDrift(
        new Map([['widget', def([formatter])]]),
        cem({}, ['valueFormatter'])
      )
    ).toEqual([]);
  });

  it.each([
    ['a name the CEM does not know', cem({}, ['formatter']), 'no such'],
    [
      'an attribute, even one the CEM also lists as a field',
      cem({ 'value-formatter': 'string' }, ['valueFormatter']),
      'declares it as an attribute',
    ],
    ['a read-only field', cem({}, [], ['valueFormatter']), 'read-only'],
  ])('fail for %s', (_label, manifest, says) => {
    const findings = checkPropertyDrift(
      new Map([['widget', def([formatter])]]),
      manifest
    );

    expect(findings).toEqual([
      {
        component: 'widget',
        category: 'property-missing-from-cem',
        severity: 'error',
        message: expect.stringContaining(says),
      },
    ]);
  });

  describe('coverage: every described field is a prop or has a reason (issue #297)', () => {
    const none: PropertyPolicy = { global: {}, perComponent: {} };
    const coverage = (
      props: ComponentDefinition['props'],
      manifest: Parameters<typeof checkPropertyCoverage>[1],
      policy: PropertyPolicy = none
    ): SyncFinding[] =>
      checkPropertyCoverage(
        new Map([['widget', def(props)]]),
        manifest,
        policy
      );

    it('fails for a field that is neither surfaced nor listed', () => {
      expect(coverage([], cem({}, ['valueFormatter']))).toEqual([
        {
          component: 'widget',
          category: 'property-missing-from-registry',
          severity: 'error',
          message: expect.stringContaining('"valueFormatter"'),
        },
      ]);
    });

    it.each<
      [
        string,
        ComponentDefinition['props'],
        Parameters<typeof cem>,
        PropertyPolicy,
      ]
    >([
      ['a surfaced field', [formatter], [{}, ['valueFormatter']], none],
      ['a read-only field', [], [{}, [], ['isRange']], none],
      [
        'a field the attribute check already covers',
        [],
        [{ 'max-value': 'number' }, ['maxValue']],
        none,
      ],
      [
        'a field listed for the component',
        [],
        [{}, ['inputValue']],
        { global: {}, perComponent: { widget: { inputValue: 'state' } } },
      ],
      [
        'a field listed for every component',
        [],
        [{}, ['form']],
        { global: { form: 'owner' }, perComponent: {} },
      ],
    ])('passes for %s', (_label, props, manifest, policy) => {
      expect(coverage(props, cem(...manifest), policy)).toEqual([]);
    });

    it.each<
      [
        string,
        ComponentDefinition['props'],
        Parameters<typeof cem>,
        PropertyPolicy,
        string,
      ]
    >([
      [
        'the registry now surfaces',
        [formatter],
        [{}, ['valueFormatter']],
        { global: {}, perComponent: { widget: { valueFormatter: 'why' } } },
        'now has a matching prop',
      ],
      [
        'the CEM no longer declares',
        [],
        [{}, []],
        { global: {}, perComponent: { widget: { gone: 'why' } } },
        'declares no such settable field',
      ],
      [
        'no component declares',
        [],
        [{}, []],
        { global: { gone: 'why' }, perComponent: {} },
        'no component declares',
      ],
      [
        'names no registry component',
        [],
        [{}, []],
        { global: {}, perComponent: { gadget: { gone: 'why' } } },
        'not a registry component',
      ],
    ])(
      'fails for a listed field %s',
      (_label, props, manifest, policy, says) => {
        expect(coverage(props, cem(...manifest), policy)).toEqual([
          expect.objectContaining({
            category: 'stale-allowlist-entry',
            severity: 'error',
            message: expect.stringContaining(says),
          }),
        ]);
      }
    );
  });
});
/**
 * The x/y axis attributes every typed chart inherits from WaChart do nothing
 * on a chart without x/y axes (issues #116, #129). Pinned as committed data,
 * not derived: a derived list would shrink with the bug it should catch.
 */
describe('x/y axis attributes on charts without x/y axes', () => {
  const AXIS_ATTRIBUTES = [
    'x-label',
    'y-label',
    'stacked',
    'index-axis',
    'grid',
    'min',
    'max',
  ];
  const INERT_BY_CHART: Record<string, AttributeAllowlistEntry> = {
    'pie-chart': INERT_ON_AXISLESS_CHART,
    'doughnut-chart': INERT_ON_AXISLESS_CHART,
    'polar-area-chart': INERT_ON_RADIAL_CHART,
    'radar-chart': INERT_ON_RADIAL_CHART,
  };

  it('are never offered as working props: each is allowlisted as inert, or a deprecated prop', () => {
    const offered: string[] = [];
    for (const [chart, inert] of Object.entries(INERT_BY_CHART)) {
      for (const attribute of AXIS_ATTRIBUTES) {
        const prop = LOCAL_REGISTRY[chart].props.find(
          (p) => p.name === attribute
        );
        const entry = COMPONENT_ATTRIBUTE_ALLOWLIST[chart]?.[attribute];
        if (prop ? !prop.deprecated : entry !== inert) {
          offered.push(`${chart}.${attribute}`);
        }
      }
    }
    expect(offered).toEqual([]);
  });
});

type CemAttribute = NonNullable<
  NonNullable<
    NonNullable<CemManifest['modules']>[number]['declarations']
  >[number]['attributes']
>[number];

describe('parseCemAttributes', () => {
  const manifest = (attributes: CemAttribute[]): CemManifest => ({
    modules: [
      {
        declarations: [
          { customElement: true, tagName: 'wa-widget', attributes },
          // Not a custom element: its attributes must not be read.
          { tagName: 'wa-mixin', attributes: [{ name: 'ignored' }] },
        ],
      },
    ],
  });

  it('reads each attribute type by tag', () => {
    const { types } = parseCemAttributes(
      manifest([{ name: 'size', type: { text: "'s' | 'm'" } }, { name: 'x' }])
    );

    expect([...types]).toEqual([
      ['wa-widget', { size: "'s' | 'm'", x: undefined }],
    ]);
  });

  it('carries a deprecation message, and `true` for a bare deprecation', () => {
    const { deprecations } = parseCemAttributes(
      manifest([
        { name: 'fill', deprecated: 'Use color instead.' },
        { name: 'old', deprecated: true },
        { name: 'kept', deprecated: false },
        { name: 'plain' },
      ])
    );

    expect([...deprecations]).toEqual([
      ['wa-widget', { fill: 'Use color instead.', old: true }],
    ]);
  });

  it('carries each stated default as written, and only stated ones', () => {
    const { defaults } = parseCemAttributes(
      manifest([
        { name: 'appearance', default: "'accent'" },
        { name: 'name', default: 'null' },
        { name: 'plain' },
      ])
    );

    expect([...defaults]).toEqual([
      ['wa-widget', { appearance: "'accent'", name: 'null' }],
    ]);
  });

  it('reads an empty deprecation message as a bare deprecation', () => {
    // The schema's string is the reason, so "" still deprecates the attribute.
    const { deprecations } = parseCemAttributes(
      manifest([{ name: 'fill', deprecated: '' }])
    );

    expect([...deprecations]).toEqual([['wa-widget', { fill: true }]]);
  });
});

describe('checkDeprecationDrift', () => {
  function makeDef(props: ComponentDefinition['props']): ComponentDefinition {
    return {
      name: 'Widget',
      tagName: 'wa-widget',
      category: 'Test',
      description: 'Fixture component',
      dependencies: [],
      files: {},
      props,
      importPath: '@awesome.me/webawesome/dist/components/widget/widget.js',
      tier: 'free',
    };
  }

  const kigumi: KigumiDeprecation = { reason: 'fixture' };

  /**
   * Each CEM attribute maps to its `deprecated` field, `false` meaning
   * declared but not deprecated. Built through `parseCemAttributes`, so the
   * fixtures read the manifest the way the validator does.
   */
  function drift(
    registry: Array<[string, ComponentDefinition]>,
    cem: Array<[string, Record<string, string | boolean>]>,
    kigumiDeprecations: Record<string, Record<string, KigumiDeprecation>> = {}
  ) {
    return checkDeprecationDrift(
      new Map(registry),
      parseCemAttributes({
        modules: [
          {
            declarations: cem.map(([tagName, attributes]) => ({
              customElement: true,
              tagName,
              attributes: Object.entries(attributes).map(
                ([name, deprecated]) => ({ name, deprecated })
              ),
            })),
          },
        ],
      }),
      kigumiDeprecations
    );
  }

  it('warns when the CEM deprecates an attribute the registry does not', () => {
    const findings = drift(
      [['widget', makeDef([{ name: 'fill', type: 'string' }])]],
      [['wa-widget', { fill: 'Use color instead.' }]]
    );

    expect(findings).toEqual([
      {
        component: 'widget',
        category: 'deprecation-missing-from-registry',
        severity: 'warning',
        message: expect.stringContaining('widget.fill'),
      },
    ]);
    expect(findings[0].message).toContain('Use color instead.');
  });

  it('is clean when both sides deprecate the attribute', () => {
    const findings = drift(
      [
        [
          'widget',
          makeDef([{ name: 'fill', type: 'string', deprecated: 'Use CSS.' }]),
        ],
      ],
      [['wa-widget', { fill: true }]]
    );

    expect(findings).toEqual([]);
  });

  it('matches a camelCase CEM attribute to a kebab-case prop', () => {
    const findings = drift(
      [
        [
          'widget',
          makeDef([{ name: 'auto-width', type: 'boolean', deprecated: 'x' }]),
        ],
      ],
      [['wa-widget', { autoWidth: true }]]
    );

    expect(findings).toEqual([]);
  });

  it('errors when the registry deprecates an attribute the CEM does not', () => {
    const findings = drift(
      [
        [
          'widget',
          makeDef([{ name: 'min', type: 'number', deprecated: 'Gone.' }]),
        ],
      ],
      [['wa-widget', { min: false }]]
    );

    expect(findings).toEqual([
      {
        component: 'widget',
        category: 'deprecation-missing-from-cem',
        severity: 'error',
        message: expect.stringContaining('widget.min'),
      },
    ]);
    expect(findings[0].message).toContain('record why in KIGUMI_DEPRECATIONS');
  });

  it('says so when the CEM declares no such attribute at all', () => {
    // A removed attribute needs a different fix than a Kigumi-side choice.
    const findings = drift(
      [
        [
          'widget',
          makeDef([{ name: 'min', type: 'number', deprecated: 'Gone.' }]),
        ],
      ],
      [['wa-widget', {}]]
    );

    expect(findings).toEqual([
      {
        component: 'widget',
        category: 'deprecation-missing-from-cem',
        severity: 'error',
        message: expect.stringContaining(
          'wa-widget declares no such attribute'
        ),
      },
    ]);
  });

  it('accepts a registry-only deprecation recorded as Kigumi-side', () => {
    const findings = drift(
      [
        [
          'widget',
          makeDef([{ name: 'min', type: 'number', deprecated: 'Gone.' }]),
        ],
      ],
      [['wa-widget', { min: false }]],
      { widget: { min: kigumi } }
    );

    expect(findings).toEqual([]);
  });

  it('ignores a CEM deprecation on an attribute the registry has no prop for', () => {
    // Attribute-name drift owns that gap; reporting it twice adds nothing.
    const findings = drift(
      [['widget', makeDef([])]],
      [['wa-widget', { fill: true }]]
    );

    expect(findings).toEqual([]);
  });

  describe('stale Kigumi-side entries', () => {
    const staleError = (component: string, text: string) => ({
      component,
      category: 'stale-kigumi-deprecation',
      severity: 'error',
      message: expect.stringContaining(text),
    });

    it('errors when the registry prop is no longer deprecated', () => {
      const findings = drift(
        [['widget', makeDef([{ name: 'min', type: 'number' }])]],
        [['wa-widget', { min: false }]],
        { widget: { min: kigumi } }
      );

      expect(findings).toEqual([
        staleError('widget', 'is not deprecated in the registry'),
      ]);
      expect(findings[0].message).toContain(`("${kigumi.reason}")`);
    });

    it('errors when the registry has no such prop', () => {
      const findings = drift([['widget', makeDef([])]], [['wa-widget', {}]], {
        widget: { min: kigumi },
      });

      expect(findings).toEqual([
        staleError('widget', 'is not deprecated in the registry'),
      ]);
    });

    it('errors when Web Awesome now deprecates the attribute too', () => {
      const findings = drift(
        [
          [
            'widget',
            makeDef([{ name: 'min', type: 'number', deprecated: 'Gone.' }]),
          ],
        ],
        [['wa-widget', { min: true }]],
        { widget: { min: kigumi } }
      );

      expect(findings).toEqual([
        staleError('widget', 'now deprecates it upstream'),
      ]);
    });

    it('errors when the component is not in the registry', () => {
      const findings = drift([], [], { gone: { min: kigumi } });

      expect(findings).toEqual([
        staleError('gone', 'not a registry component'),
      ]);
    });
  });

  it('keeps every shipped Kigumi-side deprecation a deprecated registry prop', () => {
    // Pinned against the real registry so a KIGUMI_DEPRECATIONS entry cannot
    // outlive its prop without a manifest on disk to notice.
    const findings = checkDeprecationDrift(
      new Map(Object.entries(LOCAL_REGISTRY)),
      {
        types: new Map(),
        deprecations: new Map(),
        defaults: new Map(),
        fields: new Map(),
      },
      KIGUMI_DEPRECATIONS
    ).filter((f) => f.category === 'stale-kigumi-deprecation');

    expect(findings).toEqual([]);
    expect(Object.keys(KIGUMI_DEPRECATIONS['radar-chart']).sort()).toEqual([
      'grid',
      'max',
      'min',
      'stacked',
    ]);
  });
});

describe('countDrift', () => {
  const finding = (category: SyncFinding['category']): SyncFinding => ({
    component: 'widget',
    category,
    severity: 'warning',
    message: 'fixture',
  });

  it('counts each kind of drift, and no stale entry as drift', () => {
    expect(
      countDrift([
        finding('missing-from-registry'),
        finding('missing-from-cem'),
        finding('prop-value-drift'),
        finding('prop-value-drift'),
        finding('attribute-missing-from-registry'),
        finding('deprecation-missing-from-registry'),
        finding('deprecation-missing-from-cem'),
        finding('default-drift'),
        finding('property-missing-from-cem'),
        finding('property-missing-from-registry'),
        finding('tier-drift'),
        finding('stale-allowlist-entry'),
        finding('stale-kigumi-deprecation'),
        finding('stale-default-allowlist-entry'),
      ])
    ).toEqual({
      onlyInCem: 1,
      onlyInRegistry: 1,
      propValueDrift: 2,
      attributeDrift: 1,
      propertyDrift: 2,
      deprecationDrift: 2,
      defaultDrift: 1,
      tierDrift: 1,
    });
  });
});

describe('checkDefaultDrift', () => {
  function makeDef(props: ComponentDefinition['props']): ComponentDefinition {
    return {
      name: 'Widget',
      tagName: 'wa-widget',
      category: 'Test',
      description: 'Fixture component',
      dependencies: [],
      files: {},
      props,
      importPath: '@awesome.me/webawesome/dist/components/widget/widget.js',
      tier: 'free',
    };
  }

  const allowed: DefaultAllowlistEntry = { reason: 'fixture' };

  /**
   * Each CEM attribute maps to its `default` as the manifest writes it, or
   * `undefined` for an attribute declared without one. Built through
   * `parseCemAttributes`, so the fixtures read the manifest as the validator
   * does.
   */
  function drift(
    props: ComponentDefinition['props'],
    cem: Record<string, string | undefined>,
    allowlist: Record<string, Record<string, DefaultAllowlistEntry>> = {},
    registry: Array<[string, ComponentDefinition]> = [
      ['widget', makeDef(props)],
    ]
  ) {
    return checkDefaultDrift(
      new Map(registry),
      parseCemAttributes({
        modules: [
          {
            declarations: [
              {
                customElement: true,
                tagName: 'wa-widget',
                attributes: Object.entries(cem).map(([name, value]) =>
                  value === undefined ? { name } : { name, default: value }
                ),
              },
            ],
          },
        ],
      }),
      allowlist
    );
  }

  it('reports a registry default that differs from the element default', () => {
    const findings = drift(
      [{ name: 'appearance', type: 'string', default: 'filled' }],
      { appearance: "'accent'" }
    );

    expect(findings).toEqual([
      {
        component: 'widget',
        category: 'default-drift',
        severity: 'error',
        message: expect.stringContaining('widget.appearance'),
      },
    ]);
    expect(findings[0].message).toContain('"filled"');
    expect(findings[0].message).toContain('"accent"');
  });

  it('is clean when the defaults agree, however each side quotes them', () => {
    const findings = drift(
      [
        { name: 'size', type: 'string', default: 'm' },
        { name: 'label', type: 'string', default: "''" },
        { name: 'open', type: 'boolean', default: 'false' },
        { name: 'max', type: 'number', default: '5' },
      ],
      { size: "'m'", label: '""', open: 'false', max: '5' }
    );

    expect(findings).toEqual([]);
  });

  it('reports a registry default where the element states none', () => {
    const findings = drift(
      [
        { name: 'name', type: 'string', default: "''" },
        { name: 'primary', type: 'string', default: 'start' },
      ],
      { name: 'null', primary: undefined }
    );

    expect(findings.map((f) => [f.category, f.message])).toEqual([
      ['default-drift', expect.stringContaining('widget.name')],
      ['default-drift', expect.stringContaining('widget.primary')],
    ]);
    expect(findings[0].message).toContain('no default');
  });

  it('reads false and no default alike on a boolean prop, which absence already turns off', () => {
    expect(
      drift([{ name: 'checked', type: 'boolean', default: 'false' }], {
        checked: undefined,
      })
    ).toEqual([]);
    // Only a boolean: an empty string is a value, not the absence of one.
    expect(
      drift([{ name: 'label', type: 'string', default: 'false' }], {
        label: undefined,
      }).map((f) => f.category)
    ).toEqual(['default-drift']);
    // And a boolean that is on by default still differs.
    expect(
      drift([{ name: 'with-tooltip', type: 'boolean', default: 'false' }], {
        'with-tooltip': 'true',
      }).map((f) => f.category)
    ).toEqual(['default-drift']);
  });

  it('leaves a prop without a registry default alone', () => {
    expect(drift([{ name: 'label', type: 'string' }], { label: "''" })).toEqual(
      []
    );
  });

  it('leaves a prop the CEM does not declare to the other checks', () => {
    expect(
      drift([{ name: 'strategy', type: 'string', default: 'absolute' }], {})
    ).toEqual([]);
  });

  it('matches a camelCase CEM attribute to a kebab-case prop', () => {
    const findings = drift(
      [{ name: 'submenu-open', type: 'boolean', default: 'true' }],
      { submenuOpen: 'false' }
    );

    expect(findings.map((f) => f.category)).toEqual(['default-drift']);
  });

  it('honours an allowlisted difference', () => {
    expect(
      drift(
        [{ name: 'appearance', type: 'string', default: 'filled' }],
        { appearance: "'accent'" },
        { widget: { appearance: allowed } }
      )
    ).toEqual([]);
  });

  describe('stale allowlist entries', () => {
    const stale = (findings: SyncFinding[]) =>
      findings.map((f) => [f.category, f.severity]);

    it('errors on an entry whose defaults now agree', () => {
      expect(
        stale(
          drift(
            [{ name: 'appearance', type: 'string', default: 'accent' }],
            { appearance: "'accent'" },
            { widget: { appearance: allowed } }
          )
        )
      ).toEqual([['stale-default-allowlist-entry', 'error']]);
    });

    it('errors on an entry for a prop with no registry default', () => {
      expect(
        stale(
          drift(
            [{ name: 'appearance', type: 'string' }],
            { appearance: "'accent'" },
            { widget: { appearance: allowed } }
          )
        )
      ).toEqual([['stale-default-allowlist-entry', 'error']]);
    });

    it('errors on an entry for an attribute the CEM does not declare', () => {
      expect(
        stale(
          drift(
            [{ name: 'appearance', type: 'string', default: 'filled' }],
            {},
            { widget: { appearance: allowed } }
          )
        )
      ).toEqual([['stale-default-allowlist-entry', 'error']]);
    });

    it('errors on an entry for a component the registry does not have', () => {
      expect(
        stale(drift([], {}, { gone: { appearance: allowed } }, []))
      ).toEqual([['stale-default-allowlist-entry', 'error']]);
    });
  });
});

describe('checkTierDrift', () => {
  const def = (name: string, tier: 'free' | 'pro'): ComponentDefinition => ({
    name,
    tagName: `wa-${name}`,
    category: 'Test',
    description: 'Fixture component',
    dependencies: [],
    files: {},
    props: [],
    importPath: '',
    tier,
  });

  it('passes when the free package has exactly the free components', () => {
    const registry = new Map([
      ['button', def('button', 'free')],
      ['video', def('video', 'pro')],
    ]);
    expect(checkTierDrift(registry, new Set(['button']))).toEqual([]);
  });

  it('names a component on the wrong tier, both ways', () => {
    const registry = new Map([
      ['toast', def('toast', 'pro')],
      ['video', def('video', 'free')],
    ]);
    expect(
      checkTierDrift(registry, new Set(['toast'])).map((f) => f.message)
    ).toEqual([
      'the registry says pro, but the free Web Awesome package has it: set tier to free',
      'the registry says free, but only the Pro package has it: set tier to pro',
    ]);
  });
});
