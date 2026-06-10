import React, { createContext, useReducer, useEffect, useCallback, ReactNode } from 'react';
import { AuthState, AuthAction, User } from '@/types';
import { setTokens, clearTokens, setOnTokenRefresh, getProfile, logoutUser, refreshTokenFromCookie } from '@/lib/api';

const initialState: AuthState = {
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
    switch (action.type) {
        case 'AUTH_START':
            return { ...state, isLoading: true, error: null };
        case 'AUTH_SUCCESS':
            return {
                ...state,
                user: action.payload.user,
                accessToken: action.payload.accessToken,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            };
        case 'AUTH_FAILURE':
            return {
                ...state,
                user: null,
                accessToken: null,
                isAuthenticated: false,
                isLoading: false,
                error: action.payload,
            };
        case 'LOGOUT':
            return {
                ...state,
                user: null,
                accessToken: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
            };
        case 'SET_USER':
            return { ...state, user: action.payload };
        case 'CLEAR_ERROR':
            return { ...state, error: null };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        default:
            return state;
    }
}

interface AuthContextType {
    state: AuthState;
    login: (accessToken: string, user: User) => void;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
    clearError: () => void;
}

export const AuthContext = createContext<AuthContextType>({
    state: initialState,
    login: () => {},
    logout: async () => {},
    refreshUser: async () => {},
    clearError: () => {},
});

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [state, dispatch] = useReducer(authReducer, initialState);

    const login = useCallback((access: string, user: import('@/types').User) => {
        setTokens(access);
        dispatch({ type: 'AUTH_SUCCESS', payload: { user, accessToken: access } });
    }, []);

    const logout = useCallback(async () => {
        try {
            await logoutUser();
        } catch {
            // Continue with local logout even if API call fails
        }
        clearTokens();
        dispatch({ type: 'LOGOUT' });
    }, []);

    const refreshUser = useCallback(async () => {
        try {
            const user = await getProfile();
            dispatch({ type: 'SET_USER', payload: user });
        } catch {
            dispatch({ type: 'AUTH_FAILURE', payload: 'Failed to refresh user data.' });
        }
    }, []);

    const clearError = useCallback(() => {
        dispatch({ type: 'CLEAR_ERROR' });
    }, []);

    useEffect(() => {
        setOnTokenRefresh((access: string) => {
            setTokens(access);
        });

        const initializeAuth = async () => {
            try {
                await refreshTokenFromCookie();
                const user = await getProfile();
                dispatch({ type: 'AUTH_SUCCESS', payload: { user, accessToken: '' } });
            } catch {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        };

        initializeAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ state, login, logout, refreshUser, clearError }}>
            {children}
        </AuthContext.Provider>
    );
}
