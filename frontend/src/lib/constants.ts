export const VERIFICATION_CODE_LENGTH = 6;
export const VERIFICATION_CODE_EXPIRY_MINUTES = 10;
export const MAX_VERIFICATION_ATTEMPTS = 5;
export const RESEND_COOLDOWN_SECONDS = 60;
export const RATE_LIMIT_CODES_PER_HOUR = 5;
export const RATE_LIMIT_CODES_PER_DAY = 20;
export const ACCESS_TOKEN_EXPIRY_MINUTES = 15;
export const REFRESH_TOKEN_EXPIRY_DAYS = 30;
export const ACCOUNT_EXPIRY_HOURS = 24;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;

export const ROUTES = {
    HOME: '/',
    REGISTER: '/register',
    VERIFY_REGISTRATION: '/verify-registration',
    LOGIN: '/login',
    VERIFY_LOGIN: '/verify-login',
    FORGOT_PASSWORD: '/forgot-password',
    LOGOUT: '/logout',
    TERMS: '/terms',
    PROFILE: '/profile',
} as const;

export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    INVALID_PASSWORD: 'Password must be at least 8 characters.',
    PASSWORDS_DO_NOT_MATCH: 'Passwords do not match.',
    TERMS_REQUIRED: 'You must accept the terms of service.',
    VERIFICATION_CODE_REQUIRED: 'Please enter the verification code.',
    VERIFICATION_CODE_INVALID: 'Invalid verification code format.',
    SESSION_EXPIRED: 'Session expired. Please log in again.',
    UNAUTHORIZED: 'Unauthorized. Please log in.',
    GENERIC_ERROR: 'An error occurred. Please try again.',
} as const;
