'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { Users, UserPlus, PieChart as PieIcon } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface ActiveUsersData {
    topUsers: Array<{
        id: number;
        fullName: string;
        email: string;
        role: string;
        activityCount: number;
    }>;
    newUsers: Array<{
        id: number;
        fullName: string;
        email: string;
        role: string;
        createdAt: string;
    }>;
    roleDistribution: Array<{
        role: string;
        count: number;
    }>;
}

const ROLE_COLORS: Record<string, string> = {
    ADMIN: '#EF4444', // Red
    TECHNICIAN: '#F59E0B', // Amber
    STUDENT: '#3B82F6' // Blue
};

export default function AlertsTab() {
    const [activeUsersData, setActiveUsersData] = useState<ActiveUsersData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActiveUsers();
    }, []);

    const fetchActiveUsers = async () => {
        try {
            const res = await api.get('/stats/active-users');
            setActiveUsersData(res.data);
        } catch (error) {
            console.error("Error fetching active users:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-8 text-muted-foreground">Cargando datos...</div>;
    }

    if (!activeUsersData) {
        return <div className="text-center py-8 text-destructive">Error al cargar datos</div>;
    }

    const roleChartData = activeUsersData.roleDistribution.map(r => ({
        name: r.role,
        value: r.count,
        color: ROLE_COLORS[r.role] || '#6B7280'
    }));

    return (
        <div className="space-y-8">
            {/* Top Active Users */}
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground">
                    <Users className="w-6 h-6 text-primary" />
                    Top 10 Usuarios Más Activos
                </h3>
                <div className="space-y-3">
                    {activeUsersData.topUsers.map((user, index) => (
                        <div
                            key={user.id}
                            className="flex items-center gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors"
                        >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-yellow-500 text-white shadow-sm' :
                                index === 1 ? 'bg-gray-400 text-white shadow-sm' :
                                    index === 2 ? 'bg-orange-600 text-white shadow-sm' :
                                        'bg-muted text-foreground'
                                }`}>
                                {index + 1}
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-foreground">{user.fullName}</p>
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-primary">{user.activityCount}</p>
                                <p className="text-xs text-muted-foreground">reservas</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* New Users This Month */}
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground">
                    <UserPlus className="w-6 h-6 text-green-500" />
                    Nuevos Usuarios (Este Mes)
                </h3>
                {activeUsersData.newUsers.length > 0 ? (
                    <div className="space-y-3">
                        {activeUsersData.newUsers.map((user) => (
                            <div
                                key={user.id}
                                className="flex items-center justify-between p-4 rounded-xl hover:bg-muted/50 transition-colors"
                            >
                                <div>
                                    <p className="font-medium text-foreground">{user.fullName}</p>
                                    <p className="text-sm text-muted-foreground">{user.email}</p>
                                </div>
                                <div className="text-right">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${user.role === 'ADMIN' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                        user.role === 'TECHNICIAN' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                                        }`}>
                                        {user.role}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-8">No hay nuevos usuarios este mes</p>
                )}
            </div>

            {/* Role Distribution */}
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-foreground">
                    <PieIcon className="w-6 h-6 text-purple-500" />
                    Distribución por Rol
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                        <Pie
                            data={roleChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            outerRadius={100}
                            label={(entry) => `${entry.name}: ${entry.value}`}
                        >
                            {roleChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                backgroundColor: 'var(--card)',
                                borderColor: 'var(--border)',
                                color: 'var(--foreground)'
                            }}
                        />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

