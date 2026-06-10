const API_BASE_URL = '';

let accessToken: string | null = null;
let refreshTokenValue: string | null = null;
let onTokenRefresh: ((access: string) => void) | null = null;

export function setTokens(access: string, refresh?: string): void {
    accessToken = access;
    if (refresh) {
        refreshTokenValue = refresh;
    }
}

export function clearTokens(): void {
    accessToken = null;
    refreshTokenValue = null;
}

export function setOnTokenRefresh(callback: (access: string) => void): void {
    onTokenRefresh = callback;
}

export function getAccessToken(): string | null {
    return accessToken;
}

async function refreshAccessToken(): Promise<boolean> {
    if (!refreshTokenValue) {
        return false;
    }
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: refreshTokenValue }),
        });
        if (!response.ok) {
            return false;
        }
        const data = await response.json();
        accessToken = data.access_token;
        if (onTokenRefresh) {
            onTokenRefresh(data.access_token);
        }
        return true;
    } catch {
        return false;
    }
}

export async function refreshTokenFromCookie(): Promise<boolean> {
    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
        });
        if (!response.ok) {
            return false;
        }
        const data = await response.json();
        accessToken = data.access_token;
        if (onTokenRefresh) {
            onTokenRefresh(data.access_token);
        }
        return true;
    } catch {
        return false;
    }
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };

    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }

    let response = await fetch(url, {
        ...options,
        headers,
    });

    if (response.status === 401 && refreshTokenValue) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
            headers['Authorization'] = `Bearer ${accessToken}`;
            response = await fetch(url, {
                ...options,
                headers,
            });
        }
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'An error occurred' }));
        throw new Error(errorData.detail || `HTTP error ${response.status}`);
    }

    return response.json();
}

export async function registerUser(email: string, password: string, termsAccepted: boolean): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, terms_accepted: termsAccepted }),
    });
}

export async function verifyRegistration(email: string, code: string): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/api/auth/verify-code', {
        method: 'POST',
        body: JSON.stringify({ email, code, purpose: 'email_verification' }),
    });
}

export async function verifyLoginCode(email: string, code: string): Promise<{ access_token: string; refresh_token: string; user_id: string }> {
    const data = await apiRequest<{ access_token: string; refresh_token: string; user_id: string }>('/api/auth/verify-code', {
        method: 'POST',
        body: JSON.stringify({ email, code, purpose: 'login' }),
    });
    setTokens(data.access_token, data.refresh_token);
    return data;
}

export async function loginUser(email: string, password: string): Promise<{ message: string; email: string }> {
    return apiRequest<{ message: string; email: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
}

export async function logoutUser(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/api/auth/logout', {
        method: 'POST',
    });
}

export async function getProfile(): Promise<import('@/types').User> {
    return apiRequest<import('@/types').User>('/api/auth/profile');
}
