/**
 * Project Configuration
 *
 * Automatically configures Vite and TypeScript projects for Kigumi.
 * Only adds necessary path aliases - keeps Vite's defaults intact.
 */

import fs from 'fs-extra';
import path from 'path';
import { readJSONWithComments } from './json.js';
import type { OutputInterface } from '../output/types.js';

/**
 * Map an on-disk directory path to its `@/` tsconfig alias.
 *
 * The `@/` alias points at `./src/*` for `src` layout and `./*` for root
 * layout. In either case a project directory like `src/styles` or `styles`
 * is reachable via `@/styles`, so the alias is always the directory name
 * with any leading `src/` stripped:
 *
 *   src/styles → @/styles  (src layout, Vite + Next --src-dir)
 *   styles     → @/styles  (root layout, Next without --src-dir)
 *   assets/css → @/assets/css
 *
 * The same mapping works for both the stylesDir and utilsDir cases. Used
 * by both init (post-install instructions) and regenerate (generated
 * `import` specifiers) so the emitted strings follow whatever directories
 * kigumi.config.json declares, not hardcoded defaults.
 */
export function toKigumiAlias(dir: string): string {
  return dir.startsWith('src/') ? `@/${dir.slice('src/'.length)}` : `@/${dir}`;
}

/**
 * TSConfig compiler options that we manage
 */
interface TSConfigCompilerOptions {
  baseUrl?: string;
  paths?: Record<string, string[]>;
  [key: string]: unknown;
}

interface TSConfig {
  compilerOptions?: TSConfigCompilerOptions;
  [key: string]: unknown;
}

/** Whether a vite.config sets a `root` property. Comments do not count. */
function setsRoot(content: string): boolean {
  const code = content.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  return /[{,]\s*['"]?root['"]?\s*[:,}]/.test(code);
}

/**
 * The alias target for a config that sets its own `root`: an absolute path
 * from the config file's directory, plus the Node imports it needs.
 */
async function addNodeAliasTarget(
  cwd: string,
  content: string
): Promise<{ content: string; aliasTarget: string }> {
  // Detect ESM project (type: "module" in package.json)
  const pkgJsonPath = path.join(cwd, 'package.json');
  const isESM =
    (await fs.pathExists(pkgJsonPath)) &&
    (await fs.readJSON(pkgJsonPath)).type === 'module';

  // Add path and fileURLToPath imports if missing
  if (
    !content.includes("import path from 'path'") &&
    !content.includes('import path from "path"')
  ) {
    const lines = content.split('\n');
    let lastImportIndex = -1;

    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().startsWith('import ')) {
        lastImportIndex = i;
      }
    }

    if (lastImportIndex >= 0) {
      if (isESM) {
        lines.splice(
          lastImportIndex + 1,
          0,
          "import path from 'path';",
          "import { fileURLToPath } from 'url';"
        );
      } else {
        lines.splice(lastImportIndex + 1, 0, "import path from 'path';");
      }
      content = lines.join('\n');
    }
  } else if (
    isESM &&
    !content.includes('fileURLToPath') &&
    !content.includes('import.meta.dirname')
  ) {
    // path already imported but fileURLToPath missing in ESM
    const lines = content.split('\n');
    let lastImportIndex = -1;
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim().startsWith('import ')) lastImportIndex = i;
    }
    if (lastImportIndex >= 0) {
      lines.splice(
        lastImportIndex + 1,
        0,
        "import { fileURLToPath } from 'url';"
      );
      content = lines.join('\n');
    }
  }

  // Use ESM-safe dirname derivation
  const dirnameExpr = isESM
    ? 'path.dirname(fileURLToPath(import.meta.url))'
    : '__dirname';

  return { content, aliasTarget: `path.resolve(${dirnameExpr}, './src')` };
}

/**
 * Configure Vite path aliases
 * Modifies vite.config.ts/js to add resolve.alias for '@' → '/src'
 *
 * Vite resolves '/src' from its `root`, so the config needs no Node code. The
 * Vite 6 and 7 templates ship no `@types/node`, and their build typechecks
 * vite.config.ts (issue #317). A config that sets `root` gets an absolute path
 * instead, because '/src' would point into that folder.
 */
export async function configureVitePathAliases(
  cwd: string,
  output: OutputInterface
): Promise<boolean> {
  const viteConfigTs = path.join(cwd, 'vite.config.ts');
  const viteConfigJs = path.join(cwd, 'vite.config.js');

  let configPath: string | null = null;
  if (await fs.pathExists(viteConfigTs)) {
    configPath = viteConfigTs;
  } else if (await fs.pathExists(viteConfigJs)) {
    configPath = viteConfigJs;
  }

  if (!configPath) {
    return false;
  }

  let content = await fs.readFile(configPath, 'utf-8');

  // Check if already configured
  if (content.includes('alias:') && content.includes("'@'")) {
    return false;
  }

  // Check if resolve already exists
  if (content.includes('resolve:')) {
    return false;
  }

  let aliasTarget = "'/src'";
  if (setsRoot(content)) {
    ({ content, aliasTarget } = await addNodeAliasTarget(cwd, content));
  }

  // Insert resolve config after 'export default defineConfig({'
  const resolveConfig = `
  resolve: {
    alias: {
      '@': ${aliasTarget},
    },
  },`;

  const defineConfigMatch = content.match(/export default defineConfig\(\{/);

  if (!defineConfigMatch) {
    output.warn('Could not parse vite.config, skipping path alias config');
    return false;
  }

  content = content.replace(
    /export default defineConfig\(\{/,
    `export default defineConfig({${resolveConfig}`
  );

  await fs.writeFile(configPath, content);
  return true;
}

/**
 * Configure TypeScript path aliases for Vite / Next.js projects
 *
 * Adds a single `@/*` path alias when one is not already present. The target
 * pattern follows the project's source layout:
 * - `src` layout → `['./src/*']` (Vite, Next `--src-dir`)
 * - `root` layout → `['./*']` (Next without `--src-dir`)
 *
 * Existing aliases are left untouched. Next's `create-next-app` ships
 * `'@/*': ['./*']` by default, so this call is a no-op in the common case.
 *
 * All other tsconfig settings (verbatimModuleSyntax, etc.) are kept as-is.
 *
 * Looks for `tsconfig.app.json` first (Vite's split tsconfig layout), and
 * falls back to `tsconfig.json` for Next.js or single-config projects.
 */
export async function configureTSConfig(
  cwd: string,
  _output: OutputInterface,
  sourceLayout: 'src' | 'root' = 'src'
): Promise<boolean> {
  const tsconfigAppPath = path.join(cwd, 'tsconfig.app.json');
  const tsconfigRootPath = path.join(cwd, 'tsconfig.json');

  let tsconfigPath: string | null = null;
  if (await fs.pathExists(tsconfigAppPath)) {
    tsconfigPath = tsconfigAppPath;
  } else if (await fs.pathExists(tsconfigRootPath)) {
    tsconfigPath = tsconfigRootPath;
  }

  if (!tsconfigPath) {
    return false;
  }

  const tsconfig = (await readJSONWithComments(tsconfigPath)) as TSConfig;
  let modified = false;

  // Initialize compilerOptions if missing
  tsconfig.compilerOptions = tsconfig.compilerOptions || {};

  // Add path alias matching the project's source layout if not present.
  //
  // Deliberately does NOT write `baseUrl`. TypeScript deprecated it in 6.0
  // (error TS5101) and removed it in 7.0 (error TS5102), and `typescript@latest`
  // is 7.x, so writing it made the user's very first `tsc` run fail on a config
  // we generated. `paths` entries resolve relative to the tsconfig without it.
  //
  // An existing `baseUrl` in the project's own tsconfig is left alone: it is
  // theirs to keep or migrate, and removing it could change how their other
  // path mappings resolve.
  if (!tsconfig.compilerOptions.paths?.['@/*']) {
    tsconfig.compilerOptions.paths = {
      ...tsconfig.compilerOptions.paths,
      '@/*': sourceLayout === 'src' ? ['./src/*'] : ['./*'],
    };
    modified = true;
  }

  if (modified) {
    await fs.writeJSON(tsconfigPath, tsconfig, { spaces: 2 });
  }

  return modified;
}

/**
 * Configure Vue custom element recognition in vite.config.ts
 *
 * Adds `isCustomElement: tag => tag.startsWith('wa-')` to the vue() plugin
 * so Vue treats `<wa-*>` tags as custom elements instead of Vue components.
 */
export async function configureVueCustomElements(
  cwd: string,
  output: OutputInterface
): Promise<boolean> {
  const viteConfigTs = path.join(cwd, 'vite.config.ts');
  const viteConfigJs = path.join(cwd, 'vite.config.js');

  let configPath: string | null = null;
  if (await fs.pathExists(viteConfigTs)) {
    configPath = viteConfigTs;
  } else if (await fs.pathExists(viteConfigJs)) {
    configPath = viteConfigJs;
  }

  if (!configPath) {
    return false;
  }

  let content = await fs.readFile(configPath, 'utf-8');

  // Already configured
  if (content.includes('isCustomElement')) {
    return false;
  }

  // Replace bare `vue()` with full custom element config
  // Handles: vue(), vue({}), vue({ ... })
  const bareVueMatch = content.match(/vue\(\s*\)/);
  if (bareVueMatch) {
    content = content.replace(
      /vue\(\s*\)/,
      `vue({\n    template: {\n      compilerOptions: {\n        isCustomElement: (tag: string) => tag.startsWith('wa-'),\n      },\n    },\n  })`
    );
    await fs.writeFile(configPath, content);
    return true;
  }

  // vue() with existing options object — inject template config
  const vueWithOptionsMatch = content.match(/vue\(\s*\{/);
  if (vueWithOptionsMatch) {
    content = content.replace(
      /vue\(\s*\{/,
      `vue({\n    template: {\n      compilerOptions: {\n        isCustomElement: (tag: string) => tag.startsWith('wa-'),\n      },\n    },`
    );
    await fs.writeFile(configPath, content);
    return true;
  }

  output.warn(
    'Could not parse vue() plugin in vite.config, skipping isCustomElement config'
  );
  return false;
}

/**
 * Add Web Awesome Vue type definitions to tsconfig
 *
 * Adds the WA Vue types so TypeScript recognizes `<wa-*>` elements
 * in Vue templates with proper prop/event typing.
 *
 * `sourceLayout` decides where `env.d.ts` lands: `src/` for a src layout, the
 * project root otherwise. This used to be hardcoded to `src`, which crashed
 * with ENOENT on a root-layout project (issue #48). It defaults to `'src'` so
 * the parameter stays optional for callers that predate the layout probe.
 */
export async function configureVueTypes(
  cwd: string,
  _output: OutputInterface,
  waPackage: string,
  sourceLayout: 'src' | 'root' = 'src'
): Promise<boolean> {
  const srcDir = sourceLayout === 'src' ? 'src' : '';
  const envDtsPath = path.join(cwd, srcDir, 'env.d.ts');
  const vueTypePath = `${waPackage}/dist/types/vue`;
  const referenceDirective = `/// <reference types="${vueTypePath}" />`;

  // `init` writes into a directory it never creates. Both branches below end in
  // a write to `envDtsPath`, so one ensureDir here covers them (issue #48).
  //
  // On a stock `src` layout this is currently a no-op: `init` creates
  // `src/lib` for utilsDir before reaching here, so `src/` already exists. It
  // stops mattering the moment the target is somewhere those defaults do not
  // reach -- a custom `--utils-dir`/`--styles-dir` outside `src/`. Covered by
  // unit test, not by the e2e suite, which cannot currently reach this branch.
  await fs.ensureDir(path.dirname(envDtsPath));

  if (await fs.pathExists(envDtsPath)) {
    const content = await fs.readFile(envDtsPath, 'utf-8');
    if (content.includes(vueTypePath)) {
      return false;
    }
    // Remove old WA type references before adding new one
    const cleaned = content
      .split('\n')
      .filter(
        (line) =>
          !line.includes('@awesome.me/') || !line.includes('/dist/types/vue')
      )
      .join('\n');
    await fs.writeFile(envDtsPath, `${referenceDirective}\n${cleaned}`);
  } else {
    await fs.writeFile(
      envDtsPath,
      `/// <reference types="vite/client" />\n${referenceDirective}\n`
    );
  }

  // Clean up stale types entries from tsconfig.app.json if present
  const tsconfigAppPath = path.join(cwd, 'tsconfig.app.json');
  if (await fs.pathExists(tsconfigAppPath)) {
    const tsconfig = (await readJSONWithComments(tsconfigAppPath)) as TSConfig;
    const existingTypes = (tsconfig.compilerOptions as Record<string, unknown>)
      ?.types as string[] | undefined;
    if (
      existingTypes?.some(
        (t) => t.includes('@awesome.me/') && t.includes('/dist/types/vue')
      )
    ) {
      const filtered = existingTypes.filter(
        (t) => !t.includes('@awesome.me/') || !t.includes('/dist/types/vue')
      );
      if (filtered.length === 0) {
        delete (tsconfig.compilerOptions as Record<string, unknown>).types;
      } else {
        (tsconfig.compilerOptions as Record<string, unknown>).types = filtered;
      }
      await fs.writeJSON(tsconfigAppPath, tsconfig, { spaces: 2 });
    }
  }

  return true;
}

// Re-export for backward compatibility
export { configureTSConfig as configureTSConfigPathAliases };
