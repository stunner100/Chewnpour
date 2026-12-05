import React, { useEffect, useReducer, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthLayout, {
    AuthDivider,
    AuthField,
    AuthHeading,
    AuthTabs,
    FormAlert,
    GoogleButton,
    PreviewLesson,
    PreviewTutor,
    ShowPasswordButton,
    SubmitButton,
} from '../components/auth/AuthLayout';
import { WatermelonToaster } from '../components/watermelon/WatermelonSonner';
import { watermelonToast } from '../components/watermelon/watermelonToast';
import {
    readCampaignAttributionFromSearch,
    stashPendingCampaignAttribution,
} from '../lib/campaignAttribution';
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
    WRONG_CREDENTIALS_MESSAGE,
    isNetworkError,
    isWrongCredentialsError,
} from '../lib/authErrors';

const initialLoginState = {
    email: '',
    password: '',
    showPassword: false,
    error: '',
    // Email and password did not match: the form offers a reset link.
    wrongCredentials: false,
    loading: false,
};

const loginReducer = (state, action) => {
    switch (action.type) {
        case 'fieldChanged':
            return {
                ...state,
                [action.field]: action.value,
                error: '',
                wrongCredentials: false,
            };
        case 'togglePassword':
            return {
                ...state,
                showPassword: !state.showPassword,
            };
        case 'authStarted':
            return {
                ...state,
                error: '',
                wrongCredentials: false,
                loading: true,
            };
        case 'authFailed':
            return {
                ...state,
                error: action.error,
                wrongCredentials: Boolean(action.wrongCredentials),
                loading: false,
            };
        case 'authFinished':
            return {
                ...state,
                loading: false,
            };
        default:
            return state;
    }
};

const Login = () => {
    const [{ email, password, showPassword, error, wrongCredentials, loading }, dispatchLogin] = useReducer(
        loginReducer,
        initialLoginState,
    );
    const { signIn, signInWithGoogle, user, loading: authLoading } = useAuth();
    // Set once the password is accepted. Navigating before AuthContext has
    // the new session lets ProtectedRoute bounce straight back to /login.
    const [awaitingSession, setAwaitingSession] = useState(false);
    const routerLocation = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const consumedOAuthError = useRef(false);
    const redirectTarget = (() => {
        const from = routerLocation.state?.from;
        if (!from || typeof from !== 'object') return '/dashboard';
        const pathname = typeof from.pathname === 'string' && from.pathname.startsWith('/')
            ? from.pathname
            : '/dashboard';
        const search = typeof from.search === 'string' ? from.search : '';
        const hash = typeof from.hash === 'string' ? from.hash : '';
        return `${pathname}${search}${hash}`;
    })();

    // Messages handed over by a redirect (password reset), shown once.
    useEffect(() => {
        const incomingToast = routerLocation.state?.watermelonToast;
        if (!incomingToast?.message) return undefined;
        const { watermelonToast: _shown, ...nextState } = routerLocation.state ?? {};
        const timeoutId = window.setTimeout(() => {
            watermelonToast(String(incomingToast.message), { type: incomingToast.type || 'info' });
            navigate(`${routerLocation.pathname}${routerLocation.search}`, { replace: true, state: nextState });
        }, 0);
        return () => window.clearTimeout(timeoutId);
    }, [routerLocation.pathname, routerLocation.search, routerLocation.state, navigate]);

    useEffect(() => {
        if (!awaitingSession || authLoading || !user) return;
        setAwaitingSession(false);
        navigate(redirectTarget, {
            replace: true,
            state: {
                watermelonToast: {
                    message: 'Welcome back!',
                    type: 'success',
                },
            },
        });
    }, [awaitingSession, authLoading, user, navigate, redirectTarget]);

    useEffect(() => {
        const from = routerLocation.state?.from;
        if (!from || typeof from !== 'object') return;
        const pendingAttribution = readCampaignAttributionFromSearch(
            typeof from.search === 'string' ? from.search : '',
            typeof from.pathname === 'string' ? from.pathname : '/dashboard',
        );
        if (pendingAttribution) {
            stashPendingCampaignAttribution(pendingAttribution);
        }
    }, [routerLocation.state]);

    useEffect(() => {
        const errorCode = oauthErrorCodeFromSearchParams(searchParams);
        if (!errorCode) {
            clearOAuthRecoveryAttempt();
            return;
        }
        if (consumedOAuthError.current) return;
        consumedOAuthError.current = true;
        if (isRecoverableOAuthErrorCode(errorCode) && claimOAuthRecoveryAttempt()) {
            dispatchLogin({ type: 'authStarted' });
            void signInWithGoogle(redirectTarget);
            return;
        }
        clearOAuthRecoveryAttempt();
        const msg = messageForOAuthErrorCode(errorCode);
        dispatchLogin({ type: 'authFailed', error: msg });
        watermelonToast(msg, { type: 'error' });
        setSearchParams(stripOAuthErrorParams(searchParams), { replace: true });
    }, [redirectTarget, searchParams, setSearchParams, signInWithGoogle]);

    const resolveGoogleErrorMessage = (authError) => {
        const fallbackMessage = 'Failed to sign in with Google';
        if (!authError) return fallbackMessage;
        const rawMessage = String(authError.message || '').trim();
        if (!rawMessage) return fallbackMessage;
        if (isNetworkError(authError)) return NETWORK_ERROR_MESSAGE;
        return rawMessage;
    };

    const handleGoogleSignIn = async () => {
        clearOAuthRecoveryAttempt();
        dispatchLogin({ type: 'authStarted' });
        try {
            const { error: signInError } = await signInWithGoogle(redirectTarget);
            if (signInError) {
                const msg = resolveGoogleErrorMessage(signInError);
                dispatchLogin({ type: 'authFailed', error: msg });
                watermelonToast(msg, { type: 'error' });
            }
        } catch {
            const msg = NETWORK_ERROR_MESSAGE;
            dispatchLogin({ type: 'authFailed', error: msg });
            watermelonToast(msg, { type: 'error' });
        } finally {
            dispatchLogin({ type: 'authFinished' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        dispatchLogin({ type: 'authStarted' });
        try {
            const { error: signInError } = await signIn(email.trim(), password);
            if (signInError) {
                if (isWrongCredentialsError(signInError)) {
                    dispatchLogin({ type: 'authFailed', error: WRONG_CREDENTIALS_MESSAGE, wrongCredentials: true });
                } else {
                    const msg = isNetworkError(signInError) ? NETWORK_ERROR_MESSAGE : signInError.message;
                    dispatchLogin({ type: 'authFailed', error: msg });
                }
            } else {
                setAwaitingSession(true);
            }
        } catch {
            dispatchLogin({ type: 'authFailed', error: 'Something went wrong. Please try again.' });
        } finally {
            dispatchLogin({ type: 'authFinished' });
        }
    };

    return (
        <AuthLayout
            panelTitle="Pick up where you left off."
            panelSubtitle="Your lessons, quiz scores and review schedule are waiting."
            panel={(
                <>
                    <PreviewLesson />
                    <PreviewTutor />
                </>
            )}
        >
            <AuthTabs active="Log in" />
            <AuthHeading title="Welcome back" subtitle="Log in to keep studying." />

            {error ? (
                <FormAlert>
                    {error}
                    {wrongCredentials ? (
                        <>
                            {' '}
                            <Link to="/reset-password" className="font-bold underline">Reset your password</Link>
                        </>
                    ) : null}
                </FormAlert>
            ) : null}

            <GoogleButton onClick={handleGoogleSignIn} disabled={loading} />
            <AuthDivider />

            <form className="flex flex-col gap-4 sm:gap-5 [@media(max-height:820px)]:gap-3" onSubmit={handleSubmit}>
                <AuthField
                    id="email"
                    label="Email"
                    name="email"
                    autoComplete="email"
                    placeholder="student@university.edu"
                    type="email"
                    value={email}
                    onChange={(event) => dispatchLogin({ type: 'fieldChanged', field: 'email', value: event.target.value })}
                    required
                />
                <AuthField
                    id="password"
                    label="Password"
                    name="password"
                    autoComplete="current-password"
                    placeholder="Your password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    labelAside={(
                        <Link
                            to="/reset-password"
                            className="-mb-2 -mt-4 inline-flex min-h-11 items-center text-[13px] font-semibold text-[#141414] hover:underline"
                        >
                            Forgot password?
                        </Link>
                    )}
                    trailing={<ShowPasswordButton shown={showPassword} onToggle={() => dispatchLogin({ type: 'togglePassword' })} />}
                    onChange={(event) => dispatchLogin({ type: 'fieldChanged', field: 'password', value: event.target.value })}
                    required
                />
                <SubmitButton loading={loading || awaitingSession} loadingLabel="Logging in…" disabled={loading || awaitingSession}>
                    Log in
                </SubmitButton>
            </form>

            <p className="m-0 text-center text-sm text-[#6b6b70]">
                New to ChewnPour?{' '}
                <Link to="/signup" className="-my-3 inline-flex min-h-11 items-center font-bold text-[#141414] hover:underline">
                    Create a free account
                </Link>
            </p>
            <WatermelonToaster position="bottom-center" />
        </AuthLayout>
    );
};

export default Login;
