/* eslint-disable no-console */
/**
 * Story Validation Script
 *
 * Validates that all Storybook stories are consistent with
 * the component registry and component metadata.
 *
 * Usage: npx tsx scripts/storybook/validate-stories.ts
 */

import fs from 'fs';
import path from 'path';
import {
  argTypeDefaultSummary,
  buildAllStoryData,
  parseStory,
  sameDefault,
} from './story-data.js';
import { LOCAL_REGISTRY } from '../../src/utils/registry.js';

const STORIES_DIR = path.resolve(import.meta.dirname, '../../docs/src/stories');

interface ValidationError {
  component: string;
  file: string;
  type:
    | 'missing-story'
    | 'missing-argtypes'
    | 'wa-event-ref'
    | 'wrong-default'
    | 'unreadable-argtypes'
    | 'missing-snapshot'
    | 'stale-no-snapshot';
  message: string;
}

/**
 * Components whose story file has no `ChromaticOnly` story, each with the
 * reason. Every other component's story file must export one: it is the only
 * story Chromatic snapshots (`preview.ts` disables the rest), so a component
 * without it has no visual regression check at all.
 */
const NO_SNAPSHOT: Readonly<Record<string, string>> = {
  animation: 'Only moves its child; a still picture cannot show the movement.',
  'carousel-item': 'Has no states of its own; the Carousel snapshot shows it.',
  include:
    'Shows HTML fetched from a URL; the picture is that file, not Kigumi.',
  'intersection-observer': 'Renders nothing of its own; it only reports.',
  'mutation-observer': 'Renders nothing of its own; it only reports.',
  'resize-observer': 'Renders nothing of its own; it only reports.',
};

/**
 * Whether the file exports a `ChromaticOnly` story that turns snapshots back
 * on. A story named so without `disableSnapshot: false` inherits the global
 * `disableSnapshot: true` and is never captured.
 */
function chromaticOnlyTakesSnapshot(content: string): boolean {
  const start = content.search(/^export const ChromaticOnly\b/m);
  if (start < 0) return false;
  const next = content.slice(start + 1).search(/^export const /m);
  const story =
    next < 0 ? content.slice(start) : content.slice(start, start + 1 + next);
  return /disableSnapshot:\s*false/.test(story);
}

function validateStories(): ValidationError[] {
  const errors: ValidationError[] = [];
  const allStoryData = buildAllStoryData();

  for (const [key, storyData] of allStoryData) {
    const storyFile = path.join(
      STORIES_DIR,
      `${storyData.componentName}.stories.tsx`
    );

    // 1. Check story file exists
    if (!fs.existsSync(storyFile)) {
      errors.push({
        component: key,
        file: storyFile,
        type: 'missing-story',
        message: `Missing story file for component "${storyData.componentName}"`,
      });
      continue;
    }

    const content = fs.readFileSync(storyFile, 'utf-8');

    // 1b. Check the component has a snapshot, or a reason it has none
    const hasSnapshot = chromaticOnlyTakesSnapshot(content);
    if (!hasSnapshot && !(key in NO_SNAPSHOT)) {
      errors.push({
        component: key,
        file: storyFile,
        type: 'missing-snapshot',
        message: `No ChromaticOnly story with disableSnapshot: false, so Chromatic never snapshots it. Add one with every visual state, or a reason in NO_SNAPSHOT`,
      });
    }
    if (hasSnapshot && key in NO_SNAPSHOT) {
      errors.push({
        component: key,
        file: storyFile,
        type: 'stale-no-snapshot',
        message: `Has a ChromaticOnly story but is listed in NO_SNAPSHOT; remove the entry`,
      });
    }

    // 2. Check for wa-* event references in JSDoc comments
    // Extract JSDoc block above const meta
    const jsdocMatch = content.match(/\/\*\*[\s\S]*?\*\/\s*\nconst meta/);
    if (jsdocMatch) {
      const jsdoc = jsdocMatch[0];
      // Match wa-* event names like `wa-tab-show`, `wa-hide`, etc.
      // Exclude CSS variable references (var(--wa-*)) and CSS class names (wa-stack, wa-heading-*)
      const waEventRefs = jsdoc.match(/`wa-[a-z]+-[a-z]+(?:-[a-z]+)*`/g);
      if (waEventRefs) {
        for (const ref of waEventRefs) {
          errors.push({
            component: key,
            file: storyFile,
            type: 'wa-event-ref',
            message: `JSDoc references Web Awesome event ${ref} instead of React prop name`,
          });
        }
      }
    }

    // 3. Check that registry props are in argTypes
    for (const [argName, argType] of Object.entries(storyData.argTypes)) {
      // Skip hidden args
      if (argType.table?.disable) continue;

      // Check if argType key appears in the file's argTypes section
      const escapedName = argName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const argTypePattern = new RegExp(`['"]?${escapedName}['"]?\\s*:\\s*\\{`);

      // For events, also check the action pattern: onShow: { action: 'show' }
      const actionPattern = new RegExp(
        `['"]?${escapedName}['"]?\\s*:\\s*\\{\\s*action:`
      );

      if (!argTypePattern.test(content) && !actionPattern.test(content)) {
        errors.push({
          component: key,
          file: storyFile,
          type: 'missing-argtypes',
          message: `Missing argType "${argName}" (expected from ${argType.table?.category || 'registry'})`,
        });
      }
    }

    // 4. Check that each registry prop's default summary matches the registry
    // default, which validate:cem-sync holds to the element's own (issue #152).
    // A missing argType is left to check 3. One whose summary cannot be read
    // from the source is an error, never a skip: it was not checked
    // (docs/adr/0003).
    const story = parseStory(content);
    const unreadable = new Map<string, string[]>();
    for (const prop of LOCAL_REGISTRY[key]?.props ?? []) {
      const found = argTypeDefaultSummary(story, prop.name);
      if (found.kind === 'missing') continue;
      if (found.kind === 'unreadable') {
        unreadable.set(found.reason, [
          ...(unreadable.get(found.reason) ?? []),
          prop.name,
        ]);
        continue;
      }
      const summary = found.kind === 'summary' ? found.summary : null;
      if (sameDefault(summary, prop.default)) continue;
      errors.push({
        component: key,
        file: storyFile,
        type: 'wrong-default',
        message:
          prop.default === undefined
            ? `argType "${prop.name}" shows default ${summary}, but the registry states none; remove its defaultValue`
            : `argType "${prop.name}" shows default ${summary ?? '(none)'}, but the registry default is ${prop.default}`,
      });
    }
    for (const [reason, names] of unreadable) {
      errors.push({
        component: key,
        file: storyFile,
        type: 'unreadable-argtypes',
        message: `Cannot read the default summary of ${names.map((name) => `"${name}"`).join(', ')}: ${reason}`,
      });
    }
  }

  return errors;
}

// ─── Main ────────────────────────────────────────────────────────────────────

const errors = validateStories();

if (errors.length === 0) {
  console.log('✓ All stories are valid and in sync with registry/metadata.');
  process.exit(0);
}

// Group errors by type
const byType = new Map<string, ValidationError[]>();
for (const error of errors) {
  const list = byType.get(error.type) || [];
  list.push(error);
  byType.set(error.type, list);
}

console.log(`\n✗ Found ${errors.length} validation error(s):\n`);

for (const [type, typeErrors] of byType) {
  console.log(`── ${type} (${typeErrors.length}) ──`);
  for (const err of typeErrors) {
    console.log(`  ${err.component}: ${err.message}`);
  }
  console.log();
}

process.exit(1);
