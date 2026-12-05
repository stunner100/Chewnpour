/**
 * Regression: sign-up and log-in on the split auth layout (December 2026 mockups).
 *
 * - Errors sit next to the field they are about; an email that already has an
 *   account offers Log in and password reset instead of a generic toast.
 * - A wrong email/password on log-in offers a reset link.
 * - Both pages share AuthLayout and switch with Sign up / Log in tabs.
 * - Log-in leaves for the dashboard only once AuthContext has the session.
 *
 * Run: node scripts/auth-split-layout-regression.test.mjs
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    isExistingAccountError,
    isNetworkError,
    isWrongCredentialsError,
    validateSignUp,
} from '../src/lib/authErrors.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');
const signUp = read('src/pages/SignUp.jsx');
const login = read('src/pages/Login.jsx');
const layout = read('src/components/auth/AuthLayout.jsx');

// ── better-auth error codes ──
assert.equal(isExistingAccountError({ code: 'USER_ALREADY_EXISTS', message: 'User already exists.' }), true);
assert.equal(isExistingAccountError({ code: 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL' }), true);
assert.equal(isExistingAccountError({ message: 'User already exists. Use another email.' }), true);
assert.equal(isExistingAccountError({ code: 'INVALID_EMAIL_OR_PASSWORD' }), false);
assert.equal(isWrongCredentialsError({ code: 'INVALID_EMAIL_OR_PASSWORD' }), true);
assert.equal(isWrongCredentialsError({ message: 'Invalid email or password' }), true);
assert.equal(isWrongCredentialsError({ code: 'USER_ALREADY_EXISTS' }), false);
assert.equal(isNetworkError({ message: 'Failed to fetch' }), true);
assert.equal(isNetworkError({ message: 'Load failed' }), true);
assert.equal(isNetworkError(null), false);

// ── field validation, one message per field ──
assert.deepEqual(validateSignUp({ name: 'Kofi', email: 'kofi@ug.edu.gh', password: '12345678' }), {});
assert.deepEqual(validateSignUp({ name: ' ', email: '', password: '' }), {
    name: 'Please enter your name',
    email: 'Please enter your email',
    password: 'Password must be at least 8 characters',
});
assert.equal(validateSignUp({ name: 'K', email: 'kofi@', password: '12345678' }).email, 'Please enter a valid email address');
assert.equal(validateSignUp({ name: 'K', email: 'kofi@ug.edu.gh', password: '1234567' }).password, 'Password must be at least 8 characters');

// ── sign-up: inline errors, existing account recovery, first invalid field focused ──
assert.match(signUp, /isExistingAccountError\(signUpError\)/);
assert.match(signUp, /An account already uses this email\./);
assert.match(signUp, /<Link to="\/login"[^>]*>Log in instead<\/Link>/);
assert.match(signUp, /<Link to="\/reset-password"[^>]*>reset your password<\/Link>/);
assert.match(signUp, /fieldRefs\[firstInvalid\]\.current\?\.focus\(\)/, 'the first invalid field gets focus');
assert.match(signUp, /noValidate/, 'browser bubbles give way to the inline errors');
assert.match(signUp, /<AuthTabs active="Sign up" \/>/);

// ── log-in: wrong credentials offer a reset ──
assert.match(login, /isWrongCredentialsError\(signInError\)/);
assert.match(login, /wrongCredentials \?/);
assert.match(login, /Reset your password/);
assert.match(login, /<AuthTabs active="Log in" \/>/);
assert.match(login, /autoComplete="current-password"/);
// Navigating right after signIn let ProtectedRoute see no user yet and bounce
// back to /login. Log-in now waits for AuthContext to have the session.
assert.match(login, /if \(!awaitingSession \|\| authLoading \|\| !user\) return;/);
assert.match(login, /\} else \{\n\s*setAwaitingSession\(true\);\n\s*\}/);
assert.equal((login.match(/navigate\(redirectTarget, \{/g) || []).length, 1, 'only the session effect navigates');

// ── layout: fields announce errors, tabs are links with aria-current ──
assert.match(layout, /aria-invalid=\{error \? 'true' : undefined\}/);
assert.match(layout, /aria-describedby=\{describedBy\}/);
assert.match(layout, /aria-current=\{on \? 'page' : undefined\}/);
assert.match(layout, /aria-label=\{shown \? 'Hide password' : 'Show password'\}/);
assert.match(layout, /<div aria-hidden="true" className="flex max-w-\[460px\]/, 'preview cards are decoration for screen readers');
assert.match(layout, /hidden min-h-\[calc\(100dvh-2\.5rem\)\][^"]*lg:flex/, 'the preview panel shows from lg only');

console.log('auth-split-layout-regression.test.mjs passed');
