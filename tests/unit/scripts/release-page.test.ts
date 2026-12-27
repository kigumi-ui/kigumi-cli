import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { releaseNotes } from '../../../scripts/release-page.js';

const ROOT = path.resolve(__dirname, '../../..');

describe('releaseNotes', () => {
  const changelog =
    '# Changelog\n\n## [1.4.0] - 2026-12-27\n\n### Added\n\n- New\n\n## [1.3.0] - 2026-12-21\n\n- Old\n';

  it('returns one version only, without its heading', () => {
    expect(releaseNotes(changelog, '1.4.0')).toBe('### Added\n\n- New');
    expect(releaseNotes(changelog, '1.3.0')).toBe('- Old');
  });

  it('refuses a version the changelog does not have', () => {
    expect(() => releaseNotes(changelog, '1.4')).toThrow('no notes for 1.4');
  });

  it("keeps the newest release under GitHub's limit", () => {
    const real = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8');
    const newest = /^## \[(.+?)\]/m.exec(real)?.[1] ?? '';
    expect(releaseNotes(real, newest).length).toBeLessThan(125_000);
  });
});

// The action would send the whole changelog again, and fail the job.
it('the release workflow creates the page itself, after publishing', () => {
  const workflow = parse(
    fs.readFileSync(path.join(ROOT, '.github/workflows/release.yml'), 'utf8')
  ) as {
    jobs: {
      release: {
        steps: Array<{ id?: string; run?: string; with?: object }>;
      };
    };
  };
  const { steps } = workflow.jobs.release;
  const publish = steps.findIndex((s) => s.id === 'changesets');
  expect(steps[publish].with).toMatchObject({
    'create-github-releases': false,
    'push-git-tags': true,
  });
  expect(steps[publish + 1].run).toContain('scripts/release-page.ts');
});
