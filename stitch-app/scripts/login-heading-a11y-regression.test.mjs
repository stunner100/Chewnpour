/**
 * Regression: QA finding — login/signup H1 must keep spaces across visual line breaks.
 * Run: node scripts/login-heading-a11y-regression.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const login = readFileSync(join(root, 'src/pages/Login.jsx'), 'utf8');
const signup = readFileSync(join(root, 'src/pages/SignUp.jsx'), 'utf8');
const app = readFileSync(join(root, 'src/App.jsx'), 'utf8');

// The H1 is one plain string per page (no <br /> stacks that drop spaces).
assert.match(login, /<AuthHeading title="Welcome back"/, 'login H1 is one readable string');
assert.match(signup, /title="Create your free account"/, 'signup H1 is one readable string');
for (const source of [login, signup]) {
    assert.doesNotMatch(source, /<h1[^>]*>[\s\S]*?<br \/>/, 'auth H1 must not stack words with <br />');
}

assert.match(app, /import AppIcon from ['"].*AppIcon['"]/, 'App.jsx must import AppIcon for NotFound');
assert.doesNotMatch(app, /path="\/(dashboard\/)?kids/, 'kids routes are removed, not wired (QA C-1)');

console.log('login-heading-a11y-regression: ok');
