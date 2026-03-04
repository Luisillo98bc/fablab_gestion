'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ReservationTrend {
    month: string;
    pending: number;
    approved: number;
    completed: number;
    rejected: number;
}

interface Props {
    data: ReservationTrend[];
}

export default function ReservationsTrendChart({ data }: Props) {
    // Format month labels (e.g., "2024-01" -> "Ene 2024")
    const formattedData = data.map(item => ({
        ...item,
        monthLabel: formatMonth(item.month)
    }));

    function formatMonth(monthStr: string) {
        const [year, month] = monthStr.split('-');
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        return `${months[parseInt(month) - 1]} ${year}`;
    }

    return (
        <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
            <h3 className="font-bold text-lg mb-6">Tendencia de Reservas (Últimos 6 Meses)</h3>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={formattedData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                        dataKey="monthLabel"
                        stroke="var(--muted)"
                        style={{ fontSize: '12px' }}
                    />
                    <YAxis
                        stroke="var(--muted)"
                        style={{ fontSize: '12px' }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px'
                        }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="pending"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        name="Pendientes"
                        dot={{ fill: '#F59E0B' }}
                    />
                    <Line
                        type="monotone"
                        dataKey="approved"
                        stroke="#10B981"
                        strokeWidth={2}
                        name="Aprobadas"
                        dot={{ fill: '#10B981' }}
                    />
                    <Line
                        type="monotone"
                        dataKey="completed"
                        stroke="#3B82F6"
                        strokeWidth={2}
                        name="Completadas"
                        dot={{ fill: '#3B82F6' }}
                    />
                    <Line
                        type="monotone"
                        dataKey="rejected"
                        stroke="#EF4444"
                        strokeWidth={2}
                        name="Rechazadas"
                        dot={{ fill: '#EF4444' }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
