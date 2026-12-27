/**
 * Version Map
 *
 * Static data structure mapping Kigumi CLI versions to their compatible
 * Web Awesome versions and documenting breaking changes between versions.
 *
 * Maintained manually alongside CHANGELOG.md — each release with
 * component-affecting changes gets an entry.
 */

export interface BreakingChange {
  /** Human-readable description of the change */
  description: string;
  /** Which components are affected (empty array = all components) */
  affectedComponents: string[];
  /** Instructions for migrating */
  migrationGuide: string;
}

/** Something worth knowing about an upgrade that breaks nothing. */
export interface VersionNote {
  /** What changed, and for a deprecation what to use instead */
  description: string;
  /** Which components are affected (empty array = all components) */
  affectedComponents: string[];
}

export interface VersionEntry {
  /** Kigumi CLI version */
  kigumiVersion: string;
  /** Compatible Web Awesome version range */
  webAwesomeVersion: string;
  /** Release date (ISO 8601) */
  releasedAt: string;
  /** Breaking changes from the previous version */
  breakingChanges: BreakingChange[];
  /** New props and deprecations, listed apart from the breaking changes */
  notes?: VersionNote[];
}

/**
 * Compare two semver strings. Returns:
 * - negative if a < b
 * - 0 if a === b
 * - positive if a > b
 */
function compareSemver(a: string, b: string): number {
  const partsA = a.split('.').map(Number);
  const partsB = b.split('.').map(Number);

  for (let i = 0; i < 3; i++) {
    const diff = (partsA[i] || 0) - (partsB[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * Version history — newest first.
 *
 * Each release that changes templates, WA version, or component APIs
 * should have an entry here. Add new entries at the TOP of the array.
 *
 * INVARIANT: the newest entry's `webAwesomeVersion` must equal
 * `DEFAULT_WEBAWESOME_VERSION` (src/constants.ts). `kigumi upgrade` writes
 * `getVersionEntry(target).webAwesomeVersion` into the user's config and
 * installs it, and `getVersionEntry` falls back to the highest entry <= the
 * request. So bumping Web Awesome without adding an entry here makes `upgrade`
 * install an older Web Awesome than the CLI actually ships, silently.
 *
 * `pnpm validate:wa-pins` enforces this, along with the five other places the
 * Web Awesome version is written down. Newest-first ordering is enforced too,
 * because that check reads VERSION_MAP[0].
 */
export const VERSION_MAP: VersionEntry[] = [
  {
    kigumiVersion: '1.4.0',
    webAwesomeVersion: '3.16.0',
    releasedAt: '2026-12-27',
    breakingChanges: [],
    notes: [
      {
        description:
          'New prop `disable-sticky`: names the regions that scroll with the page instead of sticking',
        affectedComponents: ['page'],
      },
      {
        description:
          'New prop `without-fragment`: loads the complete file even when `src` ends in a #hash',
        affectedComponents: ['include'],
      },
      {
        description:
          "Deprecated methods, removed in the next major: `resetValidity()` (call `setCustomValidity('')`) and `formStateRestoreCallback()` (the browser calls it; set props instead)",
        affectedComponents: [
          'button',
          'checkbox',
          'color-picker',
          'combobox',
          'date-input',
          'file-input',
          'input',
          'known-date',
          'number-input',
          'otp-input',
          'radio',
          'radio-group',
          'rating',
          'select',
          'slider',
          'switch',
          'tag-input',
          'textarea',
          'time-input',
        ],
      },
      {
        description:
          'Deprecated method, removed in the next major: `visiblePixelsInViewport()` (use `getBoundingClientRect()` and `window.innerHeight`)',
        affectedComponents: ['page'],
      },
      {
        description:
          'Deprecated `size` values, removed in the next major: `small` (use `s`), `medium` (use `m`), `large` (use `l`)',
        affectedComponents: [],
      },
    ],
  },
  {
    kigumiVersion: '1.3.0',
    webAwesomeVersion: '3.14.0',
    releasedAt: '2026-09-28',
    breakingChanges: [],
  },
  {
    kigumiVersion: '1.1.0',
    webAwesomeVersion: '3.13.0',
    releasedAt: '2026-09-19',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.26.0',
    webAwesomeVersion: '3.10.0',
    releasedAt: '2026-07-02',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.25.0',
    webAwesomeVersion: '3.9.0',
    releasedAt: '2026-07-01',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.24.0',
    webAwesomeVersion: '3.8.0',
    releasedAt: '2026-07-01',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.23.0',
    webAwesomeVersion: '3.7.0',
    releasedAt: '2026-06-27',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.22.0',
    webAwesomeVersion: '3.6.0',
    releasedAt: '2026-06-25',
    breakingChanges: [
      {
        description:
          'DropdownItem: `variant` value `neutral` removed (Web Awesome accepts `default | danger`); the default is now `default`',
        affectedComponents: ['dropdown-item'],
        migrationGuide:
          'Replace `variant="neutral"` with `variant="default"` on DropdownItem.',
      },
      {
        description:
          'Scroller: `orientation` value `both` removed (Web Awesome accepts `horizontal | vertical`); the default is now `horizontal`',
        affectedComponents: ['scroller'],
        migrationGuide:
          'Replace `orientation="both"` with either `horizontal` or `vertical` on Scroller.',
      },
    ],
  },
  {
    kigumiVersion: '0.20.0',
    webAwesomeVersion: '3.5.0',
    releasedAt: '2026-06-19',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.19.0',
    webAwesomeVersion: '3.5.0',
    releasedAt: '2026-04-03',
    breakingChanges: [
      {
        description:
          'Combobox: `autocomplete` prop removed (WA 3.4.0 dropped the attribute)',
        affectedComponents: ['combobox'],
        migrationGuide:
          'Remove the `autocomplete` prop from Combobox. Filtering is now automatic. Use `allow-create` for custom entries.',
      },
    ],
  },
  {
    kigumiVersion: '0.18.0',
    webAwesomeVersion: '3.4.0',
    releasedAt: '2026-03-25',
    breakingChanges: [
      {
        description:
          'Slider: `required` prop removed (WA 3.4.0 dropped the attribute)',
        affectedComponents: ['slider'],
        migrationGuide:
          'Remove the `required` prop from Slider components. Use custom validation if needed.',
      },
      {
        description:
          'Input: `autocorrect` prop type changed from string union to boolean',
        affectedComponents: ['input'],
        migrationGuide:
          'Change autocorrect="off" to autocorrect={false} and autocorrect="on" to autocorrect={true}.',
      },
    ],
  },
  {
    kigumiVersion: '0.12.0',
    webAwesomeVersion: '3.3.1',
    releasedAt: '2026-03-01',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.11.0',
    webAwesomeVersion: '3.2.1',
    releasedAt: '2026-02-15',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.10.0',
    webAwesomeVersion: '3.2.1',
    releasedAt: '2026-02-01',
    breakingChanges: [],
  },
  {
    kigumiVersion: '0.8.0',
    webAwesomeVersion: '3.1.0',
    releasedAt: '2026-01-15',
    breakingChanges: [
      {
        description:
          'Event handler props renamed from onWa* to on* (e.g., onWaChange → onChange)',
        affectedComponents: [],
        migrationGuide:
          'Rename event handler props: onWaChange → onChange, onWaInput → onInput, etc.',
      },
    ],
  },
];

/**
 * Get the version entry for a specific kigumi version.
 *
 * Returns an exact match if one exists, otherwise falls back to the
 * highest entry whose version is <= the requested version. This ensures
 * patch releases (e.g. 0.18.1) inherit the Web Awesome version from
 * their minor release entry (0.18.0) without requiring a dedicated map entry.
 */
export function getVersionEntry(version: string): VersionEntry | undefined {
  const exact = VERSION_MAP.find((e) => e.kigumiVersion === version);
  if (exact) return exact;

  // Fall back to the highest version that is <= the requested version
  let best: VersionEntry | undefined;
  for (const entry of VERSION_MAP) {
    if (
      compareSemver(entry.kigumiVersion, version) <= 0 &&
      (!best || compareSemver(entry.kigumiVersion, best.kigumiVersion) > 0)
    ) {
      best = entry;
    }
  }
  return best;
}

/**
 * Get the latest version entry (first in the array).
 */
export function getLatestVersion(): VersionEntry {
  return VERSION_MAP[0];
}

/**
 * Get all breaking changes between two versions.
 *
 * Returns changes from versions > fromVersion and <= toVersion.
 */
export function getBreakingChangesBetween(
  fromVersion: string,
  toVersion: string
): BreakingChange[] {
  const changes: BreakingChange[] = [];

  for (const entry of VERSION_MAP) {
    if (
      compareSemver(entry.kigumiVersion, fromVersion) > 0 &&
      compareSemver(entry.kigumiVersion, toVersion) <= 0
    ) {
      changes.push(...entry.breakingChanges);
    }
  }

  return changes;
}

/**
 * Get the notes of every version > fromVersion and <= toVersion.
 */
export function getNotesBetween(
  fromVersion: string,
  toVersion: string
): VersionNote[] {
  return getVersionsBetween(fromVersion, toVersion).flatMap(
    (entry) => entry.notes ?? []
  );
}

/**
 * Get all version entries between two versions (exclusive of from, inclusive of to).
 */
export function getVersionsBetween(
  fromVersion: string,
  toVersion: string
): VersionEntry[] {
  return VERSION_MAP.filter(
    (entry) =>
      compareSemver(entry.kigumiVersion, fromVersion) > 0 &&
      compareSemver(entry.kigumiVersion, toVersion) <= 0
  );
}
