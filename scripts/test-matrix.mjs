// Installs each supported DSH release in an isolated copy and runs the behaviour tests against it.
// Usage: npm run test:matrix [-- <version>...]
import { execFileSync, spawnSync } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUPPORTED_DSH_VERSIONS } from '../src/compatibility.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const versions = process.argv.slice(2).length ? process.argv.slice(2) : SUPPORTED_DSH_VERSIONS;
const tests = ['router', 'rc2-integration', 'display-state', 'display-panel'].map(name => 'tests/' + name + '.test.mjs');
const failed = [];
// npm run exports the user's npm config; script allow-lists are rejected in project installs.
for (const key of Object.keys(process.env)) if (/^npm_config_.*allow.?scripts/i.test(key)) delete process.env[key];
for (const version of versions) {
  const dir = await mkdtemp(join(tmpdir(), 'router-dsh-' + version + '-'));
  for (const entry of ['src', 'tests', 'scripts', 'cordis.patch.yml', 'package.json']) await cp(join(root, entry), join(dir, entry), { recursive: true });
  const pkg = JSON.parse(await readFile(join(dir, 'package.json'), 'utf8'));
  const cordis = execFileSync('npm', ['view', '@deepseek-ai/dsh-subagent@' + version, 'peerDependencies.@deepseek-ai/cordis'], { encoding: 'utf8' }).trim();
  for (const name of Object.keys(pkg.devDependencies)) if (name.startsWith('@deepseek-ai/dsh-')) pkg.devDependencies[name] = version;
  pkg.devDependencies['@deepseek-ai/cordis'] = cordis;
  delete pkg.devDependencies['@deepseek-ai/cordis-plugin-loader'];
  // Peers carry packages that the tests import but devDependencies do not list.
  for (const name of Object.keys(pkg.peerDependencies)) if (name.startsWith('@deepseek-ai/dsh-')) pkg.devDependencies[name] = version;
  delete pkg.peerDependencies;
  pkg.devDependencies.zod = pkg.dependencies.zod;
  await writeFile(join(dir, 'package.json'), JSON.stringify(pkg, null, 2));
  let ok = true;
  for (const [command, args] of [['npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund']], ['node', ['scripts/build.mjs']], ['node', ['--test', ...tests]]]) {
    const run = spawnSync(command, args, { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (run.status !== 0) { ok = false; console.log((run.stdout + run.stderr).slice(-4000)); break; }
    if (command === 'node' && args[0] === '--test') console.log(version + ': ' + run.stdout.split('\n').filter(line => /(pass|fail) \d/.test(line)).join(', '));
  }
  console.log(version + (ok ? ' OK' : ' FAILED'));
  if (ok) await rm(dir, { recursive: true, force: true }); else { failed.push(version); console.log('kept ' + dir); }
}
if (failed.length) { console.error('Failed: ' + failed.join(', ')); process.exitCode = 1; }
