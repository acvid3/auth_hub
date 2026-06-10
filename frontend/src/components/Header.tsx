import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/lib/constants';
import styles from './Header.module.css';

export default function Header() {
    const { state } = useAuth();

    return (
        <header className={styles.header}>
            <div className={styles.inner}>
                <Link href={ROUTES.HOME} className={styles.logo}>
                    AuthApp
                </Link>
                <nav className={styles.nav}>
                    {state.isAuthenticated ? (
                        <>
                            <Link href={ROUTES.PROFILE} className={styles.link}>
                                Profile
                            </Link>
                            <Link href={ROUTES.LOGOUT} className={styles.link}>
                                Logout
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link href={ROUTES.LOGIN} className={styles.link}>
                                Login
                            </Link>
                            <Link href={ROUTES.REGISTER} className={styles.link}>
                                Register
                            </Link>
                        </>
                    )}
                    <Link href={ROUTES.TERMS} className={styles.link}>
                        Terms
                    </Link>
                </nav>
            </div>
        </header>
    );
}
