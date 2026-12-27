/**
 * Consumer tsc, Angular: Free (issue #78) and Pro (issue #79).
 *
 * An ephemeral `ng new` workspace created with the real CLI (`init`, then
 * `add --all`), typechecked with `ngc -p tsconfig.app.json --noEmit`.
 * `ng new` turns on `strict` and `strictTemplates`, and its
 * `tsconfig.app.json` includes every `.ts` file under `src/`, so every
 * installed Template is compiled without touching the consumer's config.
 *
 * `prepare` adds the import `init` prints to `src/main.ts`, so `ngc` and
 * `ng build` also prove the setup file resolves without an `@/` alias, and
 * that `layers.css` builds from `angular.json` (issue #156).
 *
 * `ngc`, not `tsc`: a Template's markup is a string that only the Angular
 * compiler reads. Plain `tsc` passed on a Template carrying
 * `[attr.once]`, which Angular rejects (NG5002). The planted error sits in a
 * component template for the same reason: `tsc` accepts that file, so the
 * failing run also shows the template type-checker ran.
 *
 * Run with: pnpm test:e2e
 */

import { expect, it } from 'vitest';
import { execa } from 'execa';
import fs from 'fs-extra';
import path from 'path';
import { ANGULAR_CLI_VERSION } from '../../src/constants.js';
import { toKebabCase } from '../../src/utils/naming.js';
import {
  commandText,
  describeConsumers,
  TSC_TIMEOUT_MS,
} from './_helpers/consumer.js';

/** The import `init` tells an Angular user to add to `src/main.ts`. */
const SETUP_IMPORT = "import './lib/kigumi';";

/**
 * A direct child on its `wa-*` tag (ADR 0019), without
 * `CUSTOM_ELEMENTS_SCHEMA`, so Angular checks the tag and its inputs.
 */
function directChildSource(options: {
  name: string;
  imports: string;
  disabled: string;
}): string {
  return `import { Component } from '@angular/core';
import { TabComponent } from './Tab/tab.component';
import { TabGroupComponent } from './TabGroup/tab-group.component';

@Component({
  selector: 'app-${toKebabCase(options.name)}',
  imports: [${options.imports}],
  template: \`
    <k-tab-group>
      <wa-tab panel="a" [disabled]="${options.disabled}">A</wa-tab>
      <k-tab panel="b">B</k-tab>
    </k-tab-group>
  \`,
})
export class ${options.name} {
  tab = TabComponent;
}
`;
}

describeConsumers(
  {
    framework: 'Angular',
    scaffold: async (dir) => {
      // `ng new` creates the directory itself.
      await execa(
        'pnpm',
        [
          'dlx',
          `@angular/cli@${ANGULAR_CLI_VERSION}`,
          'new',
          'consumer',
          `--directory=${path.basename(dir)}`,
          '--defaults',
          '--interactive=false',
          '--skip-git',
          '--skip-install',
          '--skip-tests',
          '--style=css',
          '--ssr=false',
          '--ai-config=none',
          '--package-manager=pnpm',
        ],
        {
          cwd: path.dirname(dir),
          env: { ...process.env, NG_CLI_ANALYTICS: 'false' },
        }
      );
      // The project sits inside this repository, so pnpm would install it as
      // part of the repository's workspace: no `node_modules` and no
      // `pnpm-lock.yaml` of its own, after which `init` finds no lockfile and
      // runs npm. Its own workspace file makes it a standalone project, as a
      // user's would be.
      await fs.writeFile(path.join(dir, 'pnpm-workspace.yaml'), '');
      await execa('pnpm', ['install'], { cwd: dir });
    },
    initArgs: ['--framework=angular', '--theme=awesome', '--yes'],
    prepare: async (dir) => {
      const mainPath = path.join(dir, 'src', 'main.ts');
      await fs.writeFile(
        mainPath,
        `${SETUP_IMPORT}\n${await fs.readFile(mainPath, 'utf-8')}`
      );
    },
    typecheck: ['ngc', '-p', 'tsconfig.app.json', '--noEmit'],
    templateFile: (name) => `${toKebabCase(name)}.component.ts`,
    strictOnlyError: {
      file: 'planted-consumer-error.ts',
      source: [
        "import { Component } from '@angular/core';",
        '',
        '@Component({',
        "  selector: 'app-planted-consumer-error',",
        "  template: '{{ take(null) }}',",
        '})',
        'export class PlantedConsumerError {',
        '  take(value: string): string {',
        '    return value;',
        '  }',
        '}',
        '',
      ].join('\n'),
    },
  },
  (consumer) => {
    it(
      'typechecks a direct child on both tags',
      async () => {
        const planted = {
          file: 'direct-child.ts',
          source: directChildSource({
            name: 'DirectChild',
            imports: 'TabGroupComponent, TabComponent',
            disabled: 'true',
          }),
        };
        const result = await consumer.withPlanted(planted, consumer.typecheck);
        expect(result.exitCode, commandText(result)).toBe(0);
      },
      TSC_TIMEOUT_MS
    );

    it.each([
      {
        mistake: 'a wrong value',
        imports: 'TabGroupComponent, TabComponent',
        disabled: "'yes'",
        diagnostics: [
          'error TS2322',
          "Type '\"yes\"' is not assignable to type 'boolean | undefined'",
        ],
      },
      {
        mistake: 'a forgotten import',
        imports: 'TabGroupComponent',
        disabled: 'true',
        diagnostics: ['error NG8001', "'wa-tab' is not a known element"],
      },
    ])(
      'rejects $mistake on a direct child',
      async ({ mistake, imports, disabled, diagnostics }) => {
        const planted = {
          file: 'direct-child-error.ts',
          source: directChildSource({
            name: 'DirectChildError',
            imports,
            disabled,
          }),
          diagnostics,
          failsBecause: `which holds ${mistake} on <wa-tab>`,
        };
        await consumer.withPlanted(planted, async () => {
          consumer.expectRejected(await consumer.typecheck(), 'ngc', planted);
        });
      },
      TSC_TIMEOUT_MS
    );

    it(
      'builds with `ng build`, layers.css included',
      async () => {
        const build = await consumer.exec(['ng', 'build']);
        expect(build.exitCode, build.stdout + build.stderr).toBe(0);
        const browser = path.join(consumer.dir, 'dist', 'consumer', 'browser');
        const css = (await fs.readdir(browser)).filter((f) =>
          f.endsWith('.css')
        );
        const bundled = (
          await Promise.all(
            css.map((f) => fs.readFile(path.join(browser, f), 'utf-8'))
          )
        ).join('');
        expect(bundled).toContain('@layer');
      },
      TSC_TIMEOUT_MS
    );
  }
);
