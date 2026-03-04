"use client";

import React, { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { Button } from '../../components/ui/Button';
import AdminDashboard from '../../components/dashboard/AdminDashboard';
import StudentDashboard from '../../components/dashboard/StudentDashboard';
import TechnicianDashboard from '../../components/dashboard/TechnicianDashboard';

export default function DashboardPage() {
    const { user, loading, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        }
    }, [user, loading, router]);

    if (loading || !user) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>;
    }


    console.log('Current User in Dashboard:', user);

    const renderDashboard = () => {
        console.log('Rendering dashboard for role:', user.role);
        switch (user.role) {
            case 'ADMIN':
                return <AdminDashboard />;
            case 'STUDENT':
                return <StudentDashboard />;
            case 'TECHNICIAN':
                return <TechnicianDashboard />;
            default:
                return (
                    <div className="border-4 border-dashed border-border rounded-lg h-96 flex items-center justify-center">
                        <div className="text-center">
                            <h2 className="text-2xl font-bold text-gray-700 mb-2">Panel de {user.role}</h2>
                            <p className="text-muted-foreground">Rol no reconocido o sin panel configurado.</p>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">Resumen</h1>
            {renderDashboard()}
        </div>
    );
}
