import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../hooks/useAuth';
import { apiRequest } from '../lib/api';
import styles from '../styles/Profile.module.css';

export default function ProfilePage() {
    const router = useRouter();
    const { state, logout } = useAuth();
    const [profile, setProfile] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (state.isLoading) return;
        if (!state.user) {
            router.push('/login');
            return;
        }
        const fetchProfile = async () => {
            try {
                const data = await apiRequest('/api/auth/profile');
                setProfile(data);
            } catch (err: any) {
                setError(err.message || 'Failed to fetch profile');
                console.error('Failed to fetch profile:', err);
            }
        };
        fetchProfile();
    }, [state.user, state.isLoading, router]);

    const handleLogout = async () => {
        await logout();
        router.push('/login');
    };

    if (!state.user) {
        return null;
    }

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Your Profile</h1>
                {error && <div className={styles.error}>{error}</div>}
                {profile ? (
                    <div className={styles.profileInfo}>
                        <div className={styles.field}>
                            <span className={styles.label}>Email:</span>
                            <span className={styles.value}>{profile.email}</span>
                        </div>
                        <div className={styles.field}>
                            <span className={styles.label}>Member since:</span>
                            <span className={styles.value}>
                                {new Date(profile.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <div className={styles.field}>
                            <span className={styles.label}>Email verified:</span>
                            <span className={styles.value}>
                                {profile.emailVerified ? 'Yes' : 'No'}
                            </span>
                        </div>
                    </div>
                ) : (
                    <p className={styles.loading}>Loading profile...</p>
                )}
                <button
                    onClick={handleLogout}
                    className={styles.logoutButton}
                >
                    Log Out
                </button>
            </div>
        </div>
    );
}
