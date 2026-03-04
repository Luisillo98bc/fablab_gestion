"use client";

import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useRouter, usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    Users,
    TestTube,
    Package,
    Settings,
    LogOut,
    Menu,
    X,
    Moon,
    Sun,
    Calendar,
    FileSignature,
    ClipboardCheck,
    RefreshCw,
    FileText,
    History
} from 'lucide-react';
import clsx from 'clsx';
import { NotificationBell } from '../NotificationBell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    const navItems = [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'TECHNICIAN', 'STUDENT'] },
        { label: 'Laboratorios', href: '/dashboard/labs', icon: TestTube, roles: ['ADMIN'] },
        { label: 'Recursos', href: '/dashboard/resources', icon: Package, roles: ['ADMIN', 'TECHNICIAN'] },
        { label: 'Usuarios', href: '/dashboard/users', icon: Users, roles: ['ADMIN'] },
        { label: 'Reservaciones', href: '/dashboard/reservations', icon: Calendar, roles: ['ADMIN', 'TECHNICIAN'] },
        { label: 'Nueva Reserva', href: '/dashboard/reservations/create', icon: Calendar, roles: ['STUDENT'] },
        { label: 'Mis Reservas', href: '/dashboard/reservations', icon: Calendar, roles: ['STUDENT'] },
        { label: 'Declaraciones', href: '/dashboard/affidavits', icon: FileSignature, roles: ['STUDENT'] },
        { label: 'Fichas de Atención', href: '/dashboard/sheets', icon: ClipboardCheck, roles: ['TECHNICIAN', 'ADMIN'] },
        { label: 'Kardex', href: '/dashboard/kardex', icon: History, roles: ['ADMIN', 'TECHNICIAN'] },
        { label: 'Reportes', href: '/dashboard/reports', icon: FileText, roles: ['ADMIN'] },
        { label: 'Ciclos Académicos', href: '/dashboard/cycles', icon: RefreshCw, roles: ['ADMIN'] },
        { label: 'Mi Perfil', href: '/dashboard/profile', icon: Users, roles: ['ADMIN', 'TECHNICIAN', 'STUDENT'] },
    ];

    const filteredNavItems = navItems.filter(item => user && item.roles.includes(user.role as any));

    return (
        <div className="min-h-screen bg-background text-foreground flex theme-transition">
            {/* Sidebar */}
            <aside
                className={clsx(
                    "flex flex-col fixed inset-y-0 left-0 z-50 w-64 bg-sidebar border-r border-border dark:border-transparent transform transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0 print:hidden",
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="flex items-center justify-between h-16 px-6 border-b border-border dark:border-transparent shrink-0">
                    <span className="text-2xl font-bold text-primary">
                        Fab Lab
                    </span>
                    <button onClick={toggleSidebar} className="lg:hidden text-muted-foreground hover:text-foreground theme-transition">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {filteredNavItems.length === 0 && (
                        <div className="text-sm text-gray-500 p-4">
                            No menu items found.
                        </div>
                    )}
                    {filteredNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <button
                                key={item.label}
                                onClick={() => router.push(item.href)}
                                className={clsx(
                                    "flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg shrink-0",
                                    isActive
                                        ? "bg-primary text-primary-foreground shadow-md"
                                        : "sidebar-item text-muted-foreground hover:bg-muted"
                                )}
                            >
                                <Icon className="w-5 h-5 mr-3 shrink-0" />
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-border dark:border-transparent shrink-0">
                    <button
                        onClick={logout}
                        className="flex items-center w-full px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 rounded-lg shrink-0"
                    >
                        <LogOut className="w-5 h-5 mr-3 shrink-0" />
                        Cerrar Sesión
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden print:overflow-visible print:bg-white">
                {/* Topbar */}
                <header className="flex items-center justify-between h-16 px-6 bg-card border-b border-border dark:border-transparent backdrop-blur-md sticky top-0 z-40 theme-transition print:hidden">
                    <div className="flex items-center">
                        <button onClick={toggleSidebar} className="lg:hidden text-muted-foreground hover:text-foreground mr-4 theme-transition">
                            <Menu className="w-6 h-6" />
                        </button>
                        <h2 className="text-lg font-semibold text-card-foreground">
                            {/*  {filteredNavItems.find(i => i.href === pathname)?.label || 'Dashboard'} */}
                            Panel de Control
                        </h2>
                    </div>

                    <div className="flex items-center space-x-4">
                        <NotificationBell />
                        <button
                            onClick={toggleTheme}
                            className="p-2 text-muted-foreground hover:bg-muted rounded-full theme-transition"
                            title="Cambiar Tema"
                        >
                            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </button>

                        <div className="flex items-center space-x-3 pl-4 border-l border-border dark:border-transparent">
                            <div className="hidden md:flex flex-col text-right">
                                <span className="text-sm font-medium text-foreground">{user?.fullName}</span>
                                <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
                            </div>
                            <button
                                onClick={() => router.push('/dashboard/profile')}
                                className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shadow-sm hover:opacity-80 transition-opacity cursor-pointer"
                                title="Ir a Mi Perfil"
                            >
                                {user?.fullName?.charAt(0)}
                            </button>
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6 bg-[var(--background)] print:overflow-visible print:p-0 print:bg-white text-foreground">
                    {children}
                </main>
            </div>
        </div>
    );
}
