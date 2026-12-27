// Runs the tests that the current change needs. Usage: npm run test:changed [commit to compare with]
// Without a commit it compares with what is on GitHub, including work that is not committed yet.
import { execFileSync, spawnSync } from 'node:child_process';
import { testsFor } from '../tests/which-tests.js';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n').filter(Boolean);
const run = (...command) => { if (spawnSync('npx', command, { stdio: 'inherit' }).status !== 0) process.exitCode = 1; };

const files = new Set([...git('diff', '--name-only', process.argv[2] ?? 'origin/main'), ...git('ls-files', '--others', '--exclude-standard')]);
const needed = testsFor([...files]);
console.log(`Changed files: ${files.size}. Extra tests needed: ${needed.join(', ') || 'none'}`);

if (needed.includes('unit')) {
  run('eslint', '.');
  if (spawnSync('npm', ['run', '-s', 'test:unit'], { stdio: 'inherit' }).status !== 0) process.exitCode = 1;
}
const browserTests = needed.filter(name => name !== 'unit').map(name => `tests/browser/${name}.test.js`);
// The base tests run separately, so they are left out here.
if (browserTests.length) run('playwright', 'test', ...browserTests, '--project=android', '--project=iphone', '--grep-invert=@base');
