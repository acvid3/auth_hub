export interface User {
    id: string;
    email: string;
    role: string;
    status: string;
    terms_accepted: boolean;
    terms_accepted_at: string | null;
    created_at: string;
    updated_at: string;
    last_login_at: string | null;
}

export interface AuthTokens {
    access_token: string;
    refresh_token: string;
    token_type: string;
}

export interface ApiError {
    detail: string;
    code?: string;
}

export interface RegisterPayload {
    email: string;
    password: string;
    terms_accepted: boolean;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface VerifyCodePayload {
    email: string;
    code: string;
}

export interface ForgotPasswordPayload {
    email: string;
}

export interface ResetPasswordPayload {
    email: string;
    code: string;
    new_password: string;
}

export interface ResendCodePayload {
    email: string;
}

export interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

export type AuthAction =
    | { type: 'AUTH_START' }
    | { type: 'AUTH_SUCCESS'; payload: { user: User; accessToken: string } }
    | { type: 'AUTH_FAILURE'; payload: string }
    | { type: 'LOGOUT' }
    | { type: 'SET_USER'; payload: User }
    | { type: 'CLEAR_ERROR' }
    | { type: 'SET_LOADING'; payload: boolean };
