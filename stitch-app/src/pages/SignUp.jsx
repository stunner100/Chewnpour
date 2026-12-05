import React, { useEffect, useMemo, useReducer, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, {
    AuthDivider,
    AuthField,
    AuthHeading,
    AuthTabs,
    FormAlert,
    GoogleButton,
    PreviewFile,
    PreviewLesson,
    PreviewQuiz,
    ShowPasswordButton,
    SubmitButton,
} from '../components/auth/AuthLayout';
import { WatermelonToaster } from '../components/watermelon/WatermelonSonner';
import { watermelonToast } from '../components/watermelon/watermelonToast';
import {
    claimOAuthRecoveryAttempt,
    clearOAuthRecoveryAttempt,
    isRecoverableOAuthErrorCode,
    messageForOAuthErrorCode,
    oauthErrorCodeFromSearchParams,
    stripOAuthErrorParams,
} from '../lib/oauthErrorMessage';
import {
    NETWORK_ERROR_MESSAGE,
    isExistingAccountError,
    isNetworkError,
    validateSignUp,
} from '../lib/authErrors';
import AppIcon from '../components/AppIcon';

const initialSignUpState = {
    name: '',
    email: '',
    password: '',
    showPassword: false,
    // Form-level problem (Google, network) shown above the form.
    error: '',
    // Per-field problems shown under each field.
    fieldErrors: {},
    // The email already has an account: offer Log in and reset instead.
    existingAccount: false,
    loading: false,
    googleLoading: false,
};

const signUpReducer = (state, action) => {
    switch (action.type) {
        case 'fieldChanged':
            return {
                ...state,
                [action.field]: action.value,
                error: '',
                fieldErrors: { ...state.fieldErrors, [action.field]: undefined },
                existingAccount: action.field === 'email' ? false : state.existingAccount,
            };
        case 'togglePassword':
            return {
                ...state,
                showPassword: !state.showPassword,
            };
        case 'googleStarted':
            return {
                ...state,
                error: '',
                googleLoading: true,
            };
        case 'googleFinished':
            return {
                ...state,
                googleLoading: false,
            };
        case 'invalid':
            return {
                ...state,
                fieldErrors: action.fieldErrors,
                existingAccount: false,
                error: '',
            };
        case 'existingAccount':
            return {
                ...state,
                existingAccount: true,
                loading: false,
            };
        case 'submitStarted':
            return {
                ...state,
                error: '',
                fieldErrors: {},
                existingAccount: false,
                loading: true,
            };
        case 'submitFailed':
            return {
                ...state,
                error: action.error,
                loading: false,
                googleLoading: false,
            };
        case 'submitFinished':
            return {
                ...state,
                loading: false,
            };
        default:
            return state;
    }
};

const stashReferralCode = (refCode) => {
    if (!refCode) return;
    try {
        sessionStorage.setItem('pending_referral_code', refCode.trim().toUpperCase());
    } catch {
        void 0;
    }
};

const SignUp = () => {
    const [
        { name, email, password, showPassword, error, fieldErrors, existingAccount, loading, googleLoading },
        dispatchSignUp,
    ] = useReducer(
        signUpReducer,
        initialSignUpState,
    );
    const { signUp, signIn, signInWithGoogle, user, loading: authLoading } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const consumedOAuthError = useRef(false);
    const pendingWelcomeToast = useRef(null);
    const busy = loading || googleLoading;
    const fieldRefs = { name: useRef(null), email: useRef(null), password: useRef(null) };

    const referralCode = useMemo(
        () => (searchParams.get('ref') || '').trim().toUpperCase(),
        [searchParams],
    );

    useEffect(() => {
        if (authLoading) return;
        if (!user) return;
        const welcomeToast = pendingWelcomeToast.current;
        pendingWelcomeToast.current = null;
        navigate('/dashboard', {
            replace: true,
            ...(welcomeToast ? { state: { watermelonToast: welcomeToast } } : {}),
        });
    }, [authLoading, user, navigate]);

    useEffect(() => {
        const errorCode = oauthErrorCodeFromSearchParams(searchParams);
        if (!errorCode) {
            clearOAuthRecoveryAttempt();
            return;
        }
        if (consumedOAuthError.current) return;
        consumedOAuthError.current = true;
        if (isRecoverableOAuthErrorCode(errorCode) && claimOAuthRecoveryAttempt()) {
            dispatchSignUp({ type: 'googleStarted' });
            void signInWithGoogle();
            return;
        }
        clearOAuthRecoveryAttempt();
        const msg = messageForOAuthErrorCode(errorCode);
        dispatchSignUp({ type: 'submitFailed', error: msg });
        watermelonToast(msg, { type: 'error' });
        setSearchParams(stripOAuthErrorParams(searchParams), { replace: true });
    }, [searchParams, setSearchParams, signInWithGoogle]);

    const resolveGoogleErrorMessage = (authError) => {
        const fallbackMessage = 'Failed to continue with Google';
        if (!authError) return fallbackMessage;
        const rawMessage = String(authError.message || '').trim();
        if (!rawMessage) return fallbackMessage;
        if (isNetworkError(authError)) return NETWORK_ERROR_MESSAGE;
        return rawMessage;
    };

    const handleGoogleSignIn = async () => {
        clearOAuthRecoveryAttempt();
        dispatchSignUp({ type: 'googleStarted' });
        stashReferralCode(referralCode);
        try {
            const { error: signInError } = await signInWithGoogle();
            if (signInError) {
                const msg = resolveGoogleErrorMessage(signInError);
                dispatchSignUp({ type: 'submitFailed', error: msg });
                watermelonToast(msg, { type: 'error' });
            }
        } catch {
            const msg = NETWORK_ERROR_MESSAGE;
            dispatchSignUp({ type: 'submitFailed', error: msg });
            watermelonToast(msg, { type: 'error' });
        } finally {
            dispatchSignUp({ type: 'googleFinished' });
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const trimmedName = name.trim();
        const trimmedEmail = email.trim();
        const invalid = validateSignUp({ name, email, password });
        const firstInvalid = ['name', 'email', 'password'].find((field) => invalid[field]);
        if (firstInvalid) {
            dispatchSignUp({ type: 'invalid', fieldErrors: invalid });
            fieldRefs[firstInvalid].current?.focus();
            return;
        }

        dispatchSignUp({ type: 'submitStarted' });
        stashReferralCode(referralCode);
        const welcomeToast = {
            message: `Welcome, ${trimmedName.split(' ')[0]}!`,
            type: 'success',
        };
        // Stash before any auth await so the session effect can land on
        // /dashboard with the toast once `user` exists.
        pendingWelcomeToast.current = welcomeToast;
        try {
            const { error: signUpError } = await signUp(trimmedEmail, password, { name: trimmedName });
            if (signUpError) {
                pendingWelcomeToast.current = null;
                if (isExistingAccountError(signUpError)) {
                    dispatchSignUp({ type: 'existingAccount' });
                    fieldRefs.email.current?.focus();
                    return;
                }
                const msg = isNetworkError(signUpError) ? NETWORK_ERROR_MESSAGE : signUpError.message;
                dispatchSignUp({ type: 'submitFailed', error: msg });
                return;
            }
            // signUp may create the account without a session. Do not
            // navigate until AuthContext has a user — ProtectedRoute
            // otherwise bounces to /login.
            if (!user) {
                const { error: signInError } = await signIn(trimmedEmail, password);
                if (signInError) {
                    pendingWelcomeToast.current = null;
                    const msg = 'Account created. Please log in to continue.';
                    dispatchSignUp({ type: 'submitFailed', error: msg });
                    return;
                }
            }
        } catch {
            pendingWelcomeToast.current = null;
            dispatchSignUp({ type: 'submitFailed', error: 'Something went wrong. Please try again.' });
        } finally {
            dispatchSignUp({ type: 'submitFinished' });
        }
    };

    const emailError = existingAccount ? (
        <>
            An account already uses this email.{' '}
            <Link to="/login" className="font-bold underline">Log in instead</Link>
            {' '}or{' '}
            <Link to="/reset-password" className="font-bold underline">reset your password</Link>.
        </>
    ) : fieldErrors.email;

    return (
        <AuthLayout
            panelTitle="Your lecture files, turned into lessons, quizzes and a tutor."
            panelSubtitle="Free for every student. No subscription and no credit packs."
            panel={(
                <>
                    <PreviewFile />
                    <PreviewLesson />
                    <PreviewQuiz />
                </>
            )}
        >
            <AuthTabs active="Sign up" />
            <AuthHeading
                title="Create your free account"
                subtitle="Upload a lecture file and get your first lesson in a few minutes."
            />

            {referralCode ? (
                <div className="flex items-center gap-2 rounded-[14px] bg-[#E8F2FF] px-4 py-3 text-sm text-[#0058c4]">
                    <AppIcon name="group" className="shrink-0 text-[18px]" aria-hidden="true" />
                    A friend invited you. Create a free account and start studying.
                </div>
            ) : null}

            {error ? <FormAlert>{error}</FormAlert> : null}

            <GoogleButton onClick={handleGoogleSignIn} disabled={busy} loading={googleLoading} />
            <AuthDivider />

            <form className="flex flex-col gap-4 sm:gap-5 [@media(max-height:820px)]:gap-3" onSubmit={handleSubmit} noValidate>
                <AuthField
                    id="signup-name"
                    label="Your name"
                    name="name"
                    autoComplete="name"
                    placeholder="What should we call you?"
                    type="text"
                    inputRef={fieldRefs.name}
                    value={name}
                    error={fieldErrors.name}
                    onChange={(event) => dispatchSignUp({
                        type: 'fieldChanged',
                        field: 'name',
                        value: event.target.value,
                    })}
                    required
                />
                <AuthField
                    id="signup-email"
                    label="Email"
                    name="email"
                    autoComplete="email"
                    placeholder="student@university.edu"
                    type="email"
                    inputRef={fieldRefs.email}
                    value={email}
                    error={emailError}
                    onChange={(event) => dispatchSignUp({
                        type: 'fieldChanged',
                        field: 'email',
                        value: event.target.value,
                    })}
                    required
                />
                <AuthField
                    id="signup-password"
                    label="Password"
                    name="password"
                    autoComplete="new-password"
                    placeholder="Create a password"
                    type={showPassword ? 'text' : 'password'}
                    inputRef={fieldRefs.password}
                    value={password}
                    error={fieldErrors.password}
                    hint={password.length >= 8 ? (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#11733e]">
                            <AppIcon name="check" className="text-[14px]" aria-hidden="true" />
                            At least 8 characters
                        </span>
                    ) : 'At least 8 characters.'}
                    trailing={<ShowPasswordButton shown={showPassword} onToggle={() => dispatchSignUp({ type: 'togglePassword' })} />}
                    onChange={(event) => dispatchSignUp({
                        type: 'fieldChanged',
                        field: 'password',
                        value: event.target.value,
                    })}
                    minLength={8}
                    required
                />
                <SubmitButton loading={loading} loadingLabel="Creating account…" disabled={busy}>
                    Create account
                </SubmitButton>
            </form>

            <p className="m-0 text-center text-xs leading-5 text-[#8e8e93]">
                By creating an account, you agree to our{' '}
                <Link to="/terms" className="font-semibold text-[#141414] hover:underline">Terms of Service</Link>
                {' '}and{' '}
                <Link to="/privacy" className="font-semibold text-[#141414] hover:underline">Privacy Policy</Link>.
            </p>
            <WatermelonToaster position="bottom-center" />
        </AuthLayout>
    );
};

export { SignUp };
export default SignUp;
