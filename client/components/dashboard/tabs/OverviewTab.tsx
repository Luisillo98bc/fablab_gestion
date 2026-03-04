'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import {
    Users,
    Calendar,
    TestTube,
    AlertTriangle,
    Activity,
    TrendingUp,
    CheckCircle,
    Clock,
    Percent
} from 'lucide-react';
import clsx from 'clsx';
import ReservationsTrendChart from '../ReservationsTrendChart';
import LabUsageChart from '../LabUsageChart';
import LowStockAlerts from '../LowStockAlerts';
import TopResourcesTable from '../TopResourcesTable';

interface DashboardStats {
    totalReservations: number;
    totalResources: number;
    lowStockCount: number;
    activeLabs: number;
    pendingReservations: number;
    trends: {
        reservations: {
            change: number;
            period: string;
        };
    };
}

interface KPIs {
    approvalRate: number;
    avgResponseTime: number;
    avgOccupancyRate: number;
    criticalResourcesRate: number;
}

export default function OverviewTab() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [kpis, setKPIs] = useState<KPIs | null>(null);
    const [reservationsTrend, setReservationsTrend] = useState<any[]>([]);
    const [labUsage, setLabUsage] = useState<any[]>([]);
    const [topResources, setTopResources] = useState<any[]>([]);
    const [lowStockResources, setLowStockResources] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAllStats();
    }, []);

    const fetchAllStats = async () => {
        try {
            const [statsRes, kpisRes, trendRes, usageRes, topRes, lowStockRes] = await Promise.all([
                api.get('/stats/'),
                api.get('/stats/kpis'),
                api.get('/stats/reservations-trend'),
                api.get('/stats/lab-usage'),
                api.get('/stats/top-resources'),
                api.get('/stats/low-stock')
            ]);

            setStats(statsRes.data);
            setKPIs(kpisRes.data);
            setReservationsTrend(trendRes.data);
            setLabUsage(usageRes.data);
            setTopResources(topRes.data);
            setLowStockResources(lowStockRes.data);
        } catch (error) {
            console.error("Error fetching dashboard stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <Activity className="w-12 h-12 mx-auto mb-4 animate-pulse text-primary" />
                    <p className="text-muted-foreground">Cargando estadísticas...</p>
                </div>
            </div>
        );
    }

    if (!stats || !kpis) {
        return (
            <div className="p-8 text-center text-destructive">
                Error al cargar datos del dashboard
            </div>
        );
    }

    const statCards = [
        {
            label: 'Reservas (Mes)',
            value: stats.totalReservations,
            icon: Calendar,
            color: 'blue',
            trend: stats.trends.reservations.change,
            trendLabel: stats.trends.reservations.period
        },
        {
            label: 'Total Recursos',
            value: stats.totalResources,
            icon: TestTube,
            color: 'purple'
        },
        {
            label: 'Laboratorios Activos',
            value: stats.activeLabs,
            icon: Activity,
            color: 'green'
        },
        {
            label: 'Stock Bajo',
            value: stats.lowStockCount,
            icon: AlertTriangle,
            color: stats.lowStockCount > 0 ? 'red' : 'green'
        }
    ];

    const kpiCards = [
        {
            label: 'Tasa de Aprobación',
            value: `${kpis.approvalRate}%`,
            icon: CheckCircle,
            color: 'green'
        },
        {
            label: 'Tiempo de Respuesta',
            value: `${kpis.avgResponseTime}h`,
            icon: Clock,
            color: 'blue'
        },
        {
            label: 'Ocupación Promedio',
            value: `${kpis.avgOccupancyRate}%`,
            icon: Percent,
            color: 'orange'
        },
        {
            label: 'Recursos Críticos',
            value: `${kpis.criticalResourcesRate}%`,
            icon: AlertTriangle,
            color: kpis.criticalResourcesRate > 20 ? 'red' : 'green'
        }
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-700 dark:to-indigo-800 p-8 rounded-2xl text-white shadow-xl">
                <div className="flex items-center gap-3 mb-2">
                    <TrendingUp className="w-8 h-8" />
                    <h2 className="text-3xl font-black">Dashboard Administrativo</h2>
                </div>
                <p className="text-blue-100 text-sm">
                    Resumen general del sistema de gestión de laboratorios
                </p>
            </div>

            {/* Main Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((card, idx) => {
                    const Icon = card.icon;
                    return (
                        <div
                            key={idx}
                            className="bg-card p-6 rounded-xl shadow-sm border border-border hover:shadow-lg transition-all hover:-translate-y-1 group"
                        >
                            <div className="flex justify-between items-start mb-4">
                                <div
                                    className={clsx(
                                        "p-3 rounded-xl transition-colors",
                                        card.color === 'blue' ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                                            card.color === 'purple' ? "bg-purple-500/10 text-purple-600 dark:text-purple-400" :
                                                card.color === 'green' ? "bg-green-500/10 text-green-600 dark:text-green-400" :
                                                    "bg-red-500/10 text-red-600 dark:text-red-400"
                                    )}
                                >
                                    <Icon className="w-6 h-6" />
                                </div>
                                {card.trend !== undefined && (
                                    <div className={clsx(
                                        "text-xs font-bold px-2 py-1 rounded-full",
                                        card.trend > 0 ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" :
                                            card.trend < 0 ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" :
                                                "bg-muted text-muted-foreground"
                                    )}>
                                        {card.trend > 0 ? '+' : ''}{card.trend}%
                                    </div>
                                )}
                            </div>
                            <h3 className="text-muted-foreground text-sm font-medium">{card.label}</h3>
                            <p className="text-3xl font-black mt-1 text-foreground">{card.value}</p>
                            {card.trendLabel && (
                                <p className="text-xs text-muted-foreground mt-2">{card.trendLabel}</p>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* KPI Cards */}
            <div>
                <h3 className="text-xl font-bold mb-4 text-foreground">Indicadores de Rendimiento (KPIs)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {kpiCards.map((card, idx) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={idx}
                                className="bg-card p-6 rounded-xl shadow-sm border border-border"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div
                                        className={clsx(
                                            "p-2 rounded-lg",
                                            card.color === 'blue' ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
                                                card.color === 'green' ? "bg-green-500/10 text-green-600 dark:text-green-400" :
                                                    card.color === 'orange' ? "bg-orange-500/10 text-orange-600 dark:text-orange-400" :
                                                        "bg-red-500/10 text-red-600 dark:text-red-400"
                                        )}
                                    >
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <h4 className="text-sm font-medium text-muted-foreground">{card.label}</h4>
                                </div>
                                <p className="text-2xl font-black text-foreground">{card.value}</p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ReservationsTrendChart data={reservationsTrend} />
                <LabUsageChart data={labUsage} />
            </div>

            {/* Tables Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <TopResourcesTable resources={topResources} />
                <LowStockAlerts resources={lowStockResources} />
            </div>

            {/* Pending Reservations Alert */}
            {stats.pendingReservations > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl shadow-sm border border-yellow-100 dark:border-yellow-900/30">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-500" />
                        <div>
                            <h3 className="font-bold text-yellow-900 dark:text-yellow-100">
                                {stats.pendingReservations} reserva{stats.pendingReservations > 1 ? 's' : ''} pendiente{stats.pendingReservations > 1 ? 's' : ''} de aprobación
                            </h3>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                Revisa las reservas pendientes para aprobar o rechazar
                            </p>
                        </div>
                        <a
                            href="/dashboard/reservations"
                            className="ml-auto px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors font-medium text-sm shadow-sm"
                        >
                            Ver Reservas
                        </a>
                    </div>
                </div>
            )}
        </div>
    );
}

