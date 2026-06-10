import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../hooks/useAuth';
import styles from '../styles/Logout.module.css';

export default function LogoutPage() {
    const router = useRouter();
    const { logout } = useAuth();

    useEffect(() => {
        const performLogout = async () => {
            try {
                await logout();
            } catch (err) {
                console.error('Logout failed:', err);
            } finally {
                router.push('/login');
            }
        };
        performLogout();
    }, [logout, router]);

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <h1 className={styles.title}>Logging Out</h1>
                <p className={styles.description}>
                    Please wait while we securely log you out...
                </p>
                <div className={styles.spinner}></div>
            </div>
        </div>
    );
}
