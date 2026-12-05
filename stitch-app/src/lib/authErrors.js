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
