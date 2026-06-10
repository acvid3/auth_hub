import { ERROR_MESSAGES, MIN_PASSWORD_LENGTH, VERIFICATION_CODE_LENGTH } from './constants';

export function validateEmail(email: string): string | null {
    if (!email || email.trim().length === 0) {
        return 'Email is required.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
        return ERROR_MESSAGES.INVALID_EMAIL;
    }
    return null;
}

export function validatePassword(password: string): string | null {
    if (!password || password.length === 0) {
        return 'Password is required.';
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
        return ERROR_MESSAGES.INVALID_PASSWORD;
    }
    return null;
}

export function validateVerificationCode(code: string): string | null {
    if (!code || code.trim().length === 0) {
        return ERROR_MESSAGES.VERIFICATION_CODE_REQUIRED;
    }
    const cleaned = code.trim();
    if (cleaned.length !== VERIFICATION_CODE_LENGTH) {
        return `Code must be ${VERIFICATION_CODE_LENGTH} digits.`;
    }
    if (!/^\d+$/.test(cleaned)) {
        return ERROR_MESSAGES.VERIFICATION_CODE_INVALID;
    }
    return null;
}

export function validateTermsAccepted(accepted: boolean): string | null {
    if (!accepted) {
        return ERROR_MESSAGES.TERMS_REQUIRED;
    }
    return null;
}

export function getPasswordStrength(password: string): { score: number; label: string; color: string } {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    if (score <= 1) return { score, label: 'Weak', color: '#e53e3e' };
    if (score <= 3) return { score, label: 'Fair', color: '#dd6b20' };
    if (score <= 4) return { score, label: 'Good', color: '#38a169' };
    return { score, label: 'Strong', color: '#2b6cb0' };
}
