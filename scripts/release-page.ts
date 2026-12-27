#!/usr/bin/env tsx
/* eslint-disable no-console */
/**
 * Create the GitHub release page for the version in package.json.
 *
 * changesets/action can do this, but it looks for a `## 1.4.0` heading and
 * CHANGELOG.md has `## [1.4.0] - 2026-12-27`, so it sent the whole file. Past
 * GitHub's 125000 characters that failed the release job after npm had
 * already published, for 1.3.0 and 1.4.0.
 *
 * Runs after every release job: without the version's tag nothing was
 * published, and an existing page is left alone. A page a failed run left
 * out is therefore created by the next one.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isEntryPoint } from './is-entry-point.js';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

/** One version's section of a Keep a Changelog file, without its heading. */
export function releaseNotes(changelog: string, version: string): string {
  const [, ...sections] = changelog.split(/^## \[/m);
  const section = sections.find((s) => s.startsWith(`${version}]`));
  const notes = section?.slice(section.indexOf('\n')).trim();
  if (!notes) throw new Error(`CHANGELOG.md has no notes for ${version}`);
  return notes;
}

function run(
  command: string,
  args: string[],
  input?: string
): { ok: boolean; stdout: string; stderr: string } {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    encoding: 'utf8',
    input,
  });
  return {
    ok: result.status === 0,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? String(result.error),
  };
}

function main(): void {
  const { version } = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')
  ) as { version: string };
  const tag = `v${version}`;

  const tags = run('git', [
    'ls-remote',
    '--tags',
    'origin',
    `refs/tags/${tag}`,
  ]);
  if (!tags.ok) throw new Error(`git ls-remote failed: ${tags.stderr}`);
  if (!tags.stdout.trim()) {
    console.log(`${tag} is not tagged, so it is not published yet.`);
    return;
  }
  if (run('gh', ['release', 'view', tag]).ok) {
    console.log(`${tag} already has a release page.`);
    return;
  }

  const notes = releaseNotes(
    fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8'),
    version
  );
  const created = run(
    'gh',
    [
      'release',
      'create',
      tag,
      '--title',
      tag,
      '--verify-tag',
      '--notes-file',
      '-',
    ],
    notes
  );
  if (!created.ok)
    throw new Error(`gh release create failed: ${created.stderr}`);
  console.log(`Created ${created.stdout.trim()}`);
}

if (isEntryPoint(import.meta.url)) main();
