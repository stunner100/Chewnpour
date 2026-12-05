/**
 * Regression: /reset-password on the auth card layout.
 *
 * - Four states: request, sent (with resend cooldown), choose a new password
 *   (?token=…), and expired (?error=INVALID_TOKEN or a rejected token). The
 *   old page showed the request form with no explanation for a dead link.
 * - The sent state never confirms whether an account exists.
 * - Save stays off until the new password is 8+ characters and matches.
 *
 * Run: node scripts/password-reset-states-regression.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    RESEND_COOLDOWN_SECONDS,
    formatCountdown,
    isInvalidTokenError,
    newPasswordChecks,
} from '../src/lib/authErrors.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const page = readFileSync(join(root, 'src/pages/ResetPassword.jsx'), 'utf8');
const auth = readFileSync(join(root, 'server/auth.js'), 'utf8');

// ── helpers ──
assert.equal(isInvalidTokenError('INVALID_TOKEN'), true, 'the ?error= query value');
assert.equal(isInvalidTokenError('invalid_token'), true);
assert.equal(isInvalidTokenError({ code: 'INVALID_TOKEN', message: 'invalid token' }), true);
assert.equal(isInvalidTokenError({ message: 'Invalid token' }), true);
assert.equal(isInvalidTokenError(''), false);
assert.equal(isInvalidTokenError({ code: 'PASSWORD_TOO_SHORT' }), false);

assert.deepEqual(newPasswordChecks('', ''), { longEnough: false, matches: false, ready: false });
assert.deepEqual(newPasswordChecks('1234567', '1234567'), { longEnough: false, matches: false, ready: false }, 'short passwords never "match"');
assert.deepEqual(newPasswordChecks('12345678', '1234567'), { longEnough: true, matches: false, ready: false });
assert.deepEqual(newPasswordChecks('12345678', '12345678'), { longEnough: true, matches: true, ready: true });

assert.equal(RESEND_COOLDOWN_SECONDS, 60);
assert.equal(formatCountdown(60), '1:00');
assert.equal(formatCountdown(42), '0:42');
assert.equal(formatCountdown(5), '0:05');
assert.equal(formatCountdown(-3), '0:00');

// ── copy matches the server ──
assert.match(auth, /resetPasswordTokenExpiresIn: 3600/, 'links expire after an hour');
assert.match(page, /expires in about an hour/);
assert.match(page, /expire after about an hour/);

// ── page states ──
assert.match(page, /isInvalidTokenError\(String\(searchParams\.get\('error'\) \|\| ''\)\)/, 'reads ?error=INVALID_TOKEN');
assert.match(page, /if \(isInvalidTokenError\(resetError\)\) \{\n\s*setTokenRejected\(true\);/, 'a rejected token shows the expired state');
assert.match(page, /This link has expired/);
assert.match(page, /Send a new link/);
assert.match(page, /If an account uses/, 'never confirms an account exists');
assert.doesNotMatch(page, /No account|isn't registered|not registered/i);
assert.match(page, /Resend in \$\{formatCountdown\(cooldown\)\}/);
assert.match(page, /disabled=\{cooldown > 0 \|\| loading\}/);
assert.match(page, /Use a different email/);
assert.match(page, /disabled=\{loading \|\| !checks\.ready\}/, 'Save waits for both checks');
assert.match(page, /navigate\('\/login', \{\n\s*replace: true,\n\s*state: \{ watermelonToast: \{ message: 'Password updated\. Log in with your new password\.'/, 'success message travels with the redirect');
const login = readFileSync(join(root, 'src/pages/Login.jsx'), 'utf8');
assert.match(login, /const incomingToast = routerLocation\.state\?\.watermelonToast;/, 'log-in shows messages handed over by a redirect');
assert.match(page, /Signed up with Google\? There&apos;s no password to reset\./);
assert.match(page, /<AuthCardLayout>/);
// Stacked on phones, the sent-state buttons must keep their 50px height
// (flex-1 in a column collapsed them to 23px); they share the row from sm up.
assert.equal((page.match(/h-\[50px\] shrink-0 sm:flex-1/g) || []).length, 2);
assert.doesNotMatch(page, /h-\[50px\] flex-1/);
assert.doesNotMatch(page, /PublicShell/, 'old shell is gone');

console.log('password-reset-states-regression.test.mjs passed');
