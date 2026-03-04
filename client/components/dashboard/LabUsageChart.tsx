'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface LabUsage {
    labName: string;
    totalHours: number;
    reservedHours: number;
    occupancyRate: number;
}

interface Props {
    data: LabUsage[];
}

export default function LabUsageChart({ data }: Props) {
    // Color based on occupancy rate
    const getColor = (rate: number) => {
        if (rate >= 80) return '#EF4444'; // Red - high usage
        if (rate >= 50) return '#F59E0B'; // Orange - medium usage
        return '#10B981'; // Green - low usage
    };

    return (
        <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
            <h3 className="font-bold text-lg mb-6">Ocupación de Laboratorios</h3>
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                        dataKey="labName"
                        stroke="var(--muted)"
                        style={{ fontSize: '12px' }}
                        angle={-45}
                        textAnchor="end"
                        height={80}
                    />
                    <YAxis
                        stroke="var(--muted)"
                        style={{ fontSize: '12px' }}
                        tickFormatter={(value) => `${value}%`}
                        label={{ value: '% Ocupación', angle: -90, position: 'insideLeft' }}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'var(--card)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px'
                        }}
                        formatter={(value: number | undefined) => value !== undefined ? [`${value}%`, 'Ocupación'] : ['', '']}
                    />
                    <Bar dataKey="occupancyRate" radius={[8, 8, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getColor(entry.occupancyRate)} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 flex justify-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-[var(--muted)]">Bajo (&lt;50%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="text-[var(--muted)]">Medio (50-80%)</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-[var(--muted)]">Alto (&gt;80%)</span>
                </div>
            </div>
        </div>
    );
}
