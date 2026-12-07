/* Compiles src/lib/__patterns.test.ts (and everything it imports) with the
 * TypeScript already in devDependencies, then runs it on node.
 *
 * There is no test runner in this project and adding one is out of scope for a
 * pattern-library change, but CLAUDE.md requires the lab answer chains to be
 * re-verified after every edit to ciscoPatterns.ts — so this does it with the
 * tools already here.
 *
 *   node frontend/scripts/check-patterns.mjs
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const frontend = resolve(here, '..');
const out = mkdtempSync(join(tmpdir(), 'netlab-patterns-'));

const tsconfig = {
  compilerOptions: {
    target: 'ES2022',
    module: 'ES2022',
    moduleResolution: 'bundler',
    outDir: out,
    // Covers both scripts/ and src/, since the check lives beside this runner
    // rather than inside src/ — a file in src/ with node globals in it breaks
    // `npm run build`, whose tsconfig has no node types.
    rootDir: frontend,
    // Matches the app's own bar; the lab data already compiles under it.
    strict: true,
    skipLibCheck: true,
    noEmitOnError: true,
    types: ['node'],
    // The generated config lives in a temp dir, so @types has to be pointed at
    // explicitly or tsc looks for it beside the config and finds nothing.
    typeRoots: [join(frontend, 'node_modules', '@types').split('\\').join('/')],
  },
  include: [join(frontend, 'scripts/patterns.check.ts').split('\\').join('/')],
};
const cfgPath = join(out, 'tsconfig.check.json');
writeFileSync(cfgPath, JSON.stringify(tsconfig, null, 2));

// The package's own JS entry point, not node_modules/.bin — the Windows shim
// there is a .cmd, which execFileSync cannot spawn without a shell.
const tsc = join(frontend, 'node_modules', 'typescript', 'bin', 'tsc');
try {
  // Captured rather than inherited so a compile error is printed rather than
  // swallowed, which would read as "the checks passed".
  execFileSync(process.execPath, [tsc, '-p', cfgPath], { cwd: frontend, encoding: 'utf8', stdio: 'pipe' });
} catch (e) {
  const text = [e.stdout, e.stderr].filter(Boolean).join('\n').trim();
  console.error(text || e.message);
  console.error('TypeScript compilation failed — fix the errors above.');
  rmSync(out, { recursive: true, force: true });
  process.exit(1);
}

// The app's sources import without a file extension, which `moduleResolution:
// bundler` accepts but tsc does not rewrite on emit — and node's ESM loader
// requires the extension. Add it to every relative specifier in the output, and
// mark the directory as ESM.
writeFileSync(join(out, 'package.json'), '{"type":"module"}');
const RELATIVE_IMPORT = /(\bfrom\s+|^\s*import\s+|\bimport\()(['"])(\.{1,2}\/[^'"]*?)\2/gm;
function addExtensions(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      addExtensions(full);
    } else if (entry.name.endsWith('.js')) {
      const src = readFileSync(full, 'utf8');
      const fixed = src.replace(RELATIVE_IMPORT, (m, lead, q, spec) =>
        /\.[cm]?js$/.test(spec) ? m : `${lead}${q}${spec}.js${q}`);
      if (fixed !== src) writeFileSync(full, fixed);
    }
  }
}
addExtensions(out);

const entry = pathToFileURL(join(out, 'scripts', 'patterns.check.js')).href;
try {
  await import(entry);
} finally {
  // Leave the output on failure so the emitted JS can be inspected.
  if (process.exitCode !== 1) rmSync(out, { recursive: true, force: true });
}
