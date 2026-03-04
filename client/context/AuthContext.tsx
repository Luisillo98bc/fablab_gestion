"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';
import { useRouter } from 'next/navigation';

interface User {
    id: number;
    email: string;
    fullName: string;
    role: 'ADMIN' | 'TECHNICIAN' | 'STUDENT';
    dni?: string;
    career?: string;
    digitalSignature?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (data: any) => Promise<void>;
    register: (data: any) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
    googleLogin: (token: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        checkUser();
    }, []);

    const checkUser = async () => {
        try {
            const res = await api.get('/auth/me');
            setUser(res.data);
        } catch (error) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    const login = async (data: any) => {
        await api.post('/auth/login', data);
        await checkUser();
        router.push('/dashboard');
    };

    const register = async (data: any) => {
        await api.post('/auth/register', data);
        // After register, usually redirect to login or auto-login
        router.push('/login');
    };

    const logout = async () => {
        await api.post('/auth/logout');
        setUser(null);
        router.push('/login');
    };

    const googleLogin = async (token: string) => {
        try {
            await api.post('/auth/google', { token });
            await checkUser();
            router.push('/dashboard');
        } catch (error) {
            console.error('Google login failed', error);
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: checkUser, googleLogin }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
