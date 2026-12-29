import { readFile } from 'node:fs/promises';
import { SUPPORTED_DSH_VERSIONS } from '../src/compatibility.js';

// The plugin version is the newest supported DSH; peers list every supported DSH exactly.
const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const pkg = await read('../package.json');
const lock = await read('../package-lock.json');
const newest = SUPPORTED_DSH_VERSIONS.at(-1);
const range = SUPPORTED_DSH_VERSIONS.join(' || ');
const errors = [];
const expect = (label, actual, expected) => { if (actual !== expected) errors.push(label + ' is ' + actual + '; expected ' + expected); };
expect('package version', pkg.version, newest);
expect('package-lock version', lock.version, newest);
expect('package-lock root version', lock.packages?.['']?.version, newest);
for (const [section, expected] of [['peerDependencies', range], ['devDependencies', newest]]) {
  for (const [name, version] of Object.entries(pkg[section])) {
    if (!name.startsWith('@deepseek-ai/dsh-')) continue;
    expect(section + ' ' + name, version, expected);
    expect('package-lock ' + section + ' ' + name, lock.packages?.['']?.[section]?.[name], expected);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(pkg.name + '@' + pkg.version + ': versions match ' + SUPPORTED_DSH_VERSIONS.length + ' supported DSH releases.');
