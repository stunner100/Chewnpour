// Turns better-auth email errors into copy the sign-up and log-in forms show
// next to the field they are about.

const errorCode = (error) => String(error?.code || '').toUpperCase();
const errorText = (error) => String(error?.message || '').toLowerCase();

// better-auth: USER_ALREADY_EXISTS or USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL.
export const isExistingAccountError = (error) =>
    errorCode(error).startsWith('USER_ALREADY_EXISTS') || errorText(error).includes('already exists');

export const isWrongCredentialsError = (error) =>
    errorCode(error) === 'INVALID_EMAIL_OR_PASSWORD' || errorText(error).includes('invalid email or password');

export const isNetworkError = (error) => {
    const text = errorText(error).trim();
    return text === 'load failed' || text === 'failed to fetch';
};

export const NETWORK_ERROR_MESSAGE = 'Unable to reach authentication right now. Please try again.';
export const WRONG_CREDENTIALS_MESSAGE = "That email and password don't match.";

// Field errors for the sign-up form, in the order the fields appear.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateSignUp = ({ name, email, password }) => {
    const errors = {};
    if (!String(name || '').trim()) errors.name = 'Please enter your name';
    const trimmedEmail = String(email || '').trim();
    if (!trimmedEmail) errors.email = 'Please enter your email';
    else if (!EMAIL_PATTERN.test(trimmedEmail)) errors.email = 'Please enter a valid email address';
    if (String(password || '').length < 8) errors.password = 'Password must be at least 8 characters';
    return errors;
};

// better-auth sends an expired or used reset link back to the reset page
// with ?error=INVALID_TOKEN, and resetPassword() fails with the same code.
export const isInvalidTokenError = (error) => {
    const code = typeof error === 'string' ? error.toUpperCase() : errorCode(error);
    return code === 'INVALID_TOKEN' || errorText(error).includes('invalid token');
};

// Live checks under the new-password fields; Save stays off until both pass.
export const newPasswordChecks = (password, confirm) => {
    const longEnough = String(password || '').length >= 8;
    const matches = longEnough && String(password) === String(confirm || '');
    return { longEnough, matches, ready: longEnough && matches };
};

export const RESEND_COOLDOWN_SECONDS = 60;

export const formatCountdown = (seconds) => {
    const safe = Math.max(0, Math.ceil(Number(seconds) || 0));
    return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};
