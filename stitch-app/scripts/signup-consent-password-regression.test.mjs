import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Sign-up states the Terms/Privacy consent and requires 8+ character passwords,
// matching the server-side Better Auth minimum.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');
const signUp = read('src/pages/SignUp.jsx');
const authErrors = read('src/lib/authErrors.js');
const auth = read('server/auth.js');

assert.match(auth, /emailAndPassword: \{[\s\S]*?minPasswordLength: 8,/, 'Better Auth must enforce an 8-character minimum');
// Validation lives in src/lib/authErrors.js (validateSignUp); the field shows the rule as a hint.
assert.match(authErrors, /length < 8\) errors\.password = 'Password must be at least 8 characters'/);
assert.match(signUp, /validateSignUp\(\{ name, email, password \}\)/);
assert.match(signUp, /minLength=\{8\}/);
assert.match(signUp, /'At least 8 characters\.'/, 'password hint states the 8-character rule');
assert.doesNotMatch(signUp + authErrors, /At least 6 characters|minLength=\{6\}|length < 6/);

assert.match(signUp, /By creating an account, you agree to our/);
assert.match(signUp, /<Link to="\/terms"[^>]*>\s*Terms of Service\s*<\/Link>/);
assert.match(signUp, /<Link to="\/privacy"[^>]*>\s*Privacy Policy\s*<\/Link>/);

console.log('signup-consent-password-regression.test.mjs passed');
