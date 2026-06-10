import React from 'react';
import Link from 'next/link';
import { useAuth } from '../hooks/useAuth';
import styles from '../styles/Home.module.css';

const HomePage: React.FC = () => {
    const { user } = useAuth();

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Welcome to AuthApp</h1>
            <p className={styles.description}>
                A secure authentication system with email verification and two-factor authentication.
            </p>
            {user ? (
                <div className={styles.links}>
                    <Link href="/profile" className={styles.link}>
                        Go to Profile
                    </Link>
                </div>
            ) : (
                <div className={styles.links}>
                    <Link href="/register" className={styles.link}>
                        Register
                    </Link>
                    <Link href="/login" className={styles.link}>
                        Login
                    </Link>
                </div>
            )}
        </div>
    );
};

export default HomePage;
