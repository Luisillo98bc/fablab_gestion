"use client";

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import Link from 'next/link';
import Image from 'next/image';
import GoogleLoginBtn from '../../components/GoogleLoginBtn';
import { Modal } from '../../components/ui/Modal';

export default function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [modalMessage, setModalMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login({ email, password });
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors duration-200">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">
                    Iniciar Sesión
                </h2>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                    Sistema de Gestión de Laboratorios
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-card py-8 px-4 shadow-sm border border-border sm:rounded-lg sm:px-10">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <Input
                            label="Correo Electrónico"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <Input
                            label="Contraseña"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />

                        {error && (
                            <div className="text-red-500 text-sm text-center">{error}</div>
                        )}

                        <div>
                            <Button type="submit" className="w-full" isLoading={loading}>
                                Ingresar
                            </Button>
                        </div>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-input" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-card text-muted-foreground">
                                    O continúa con
                                </span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <GoogleLoginBtn onLoginError={(msg) => {
                                setModalMessage(msg);
                                setModalOpen(true);
                            }} />
                        </div>
                    </div>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-input" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-card text-muted-foreground">
                                    ¿No tienes cuenta?
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-3">
                            <Link href="/register" className="w-full flex justify-center py-2 px-4 border border-border rounded-md shadow-sm text-sm font-medium text-primary bg-card hover:bg-muted transition-colors">
                                Registrarse como Estudiante
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Acceso Restringido"
                type="error"
                primaryActionLabel="Entendido"
            >
                <div className="flex flex-col gap-2">
                    <p className="font-medium text-foreground">
                        {modalMessage}
                    </p>
                    <p className="text-sm">
                        Solo los estudiantes y personal con correo institucional
                        <span className="font-semibold text-blue-600 dark:text-blue-400"> @continental.edu.pe </span>
                        pueden acceder mediante esta opción.
                    </p>
                </div>
            </Modal>
        </div>
    );
}
