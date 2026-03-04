'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function AnalyticsTab() {
    const [consumptionByCategory, setConsumptionByCategory] = useState<any[]>([]);
    const [cycleComparison, setCycleComparison] = useState<any[]>([]);
    const [heatmapData, setHeatmapData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const [categoryRes, cycleRes, heatmapRes] = await Promise.all([
                api.get('/stats/consumption-by-category'),
                api.get('/stats/cycle-comparison'),
                api.get('/stats/heatmap')
            ]);

            setConsumptionByCategory(categoryRes.data);
            setCycleComparison(cycleRes.data);
            setHeatmapData(heatmapRes.data);
        } catch (error) {
            console.error("Error fetching analytics:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-8 text-muted-foreground">Cargando análisis...</div>;
    }

    return (
        <div className="space-y-8">
            {/* Consumption by Category */}
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xl font-bold mb-6 text-foreground">Consumo por Categoría</h3>
                {consumptionByCategory.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={consumptionByCategory}
                                dataKey="totalConsumed"
                                nameKey="category"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                label
                            >
                                {consumptionByCategory.map((entry, index) => (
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
                ) : (
                    <p className="text-center text-muted-foreground py-8">No hay datos de consumo disponibles</p>
                )}
            </div>

            {/* Cycle Comparison */}
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xl font-bold mb-6 text-foreground">Comparación entre Ciclos</h3>
                {cycleComparison.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={cycleComparison}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis dataKey="cycleName" stroke="var(--muted-foreground)" style={{ fontSize: '12px' }} />
                            <YAxis stroke="var(--muted-foreground)" style={{ fontSize: '12px' }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'var(--card)',
                                    border: '1px solid var(--border)',
                                    borderRadius: '8px',
                                    color: 'var(--foreground)'
                                }}
                            />
                            <Legend />
                            <Bar dataKey="reservations" fill="#3B82F6" name="Reservas" />
                            <Bar dataKey="consumption" fill="#10B981" name="Consumo" />
                            <Bar dataKey="activeUsers" fill="#F59E0B" name="Usuarios Activos" />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-center text-muted-foreground py-8">No hay datos de ciclos disponibles</p>
                )}
            </div>

            {/* Heatmap */}
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h3 className="text-xl font-bold mb-6 text-foreground">Mapa de Calor de Reservas</h3>
                {heatmapData.length > 0 ? (
                    <div className="overflow-x-auto">
                        <p className="text-sm text-muted-foreground mb-4">
                            Horarios más solicitados (días de semana vs horas del día)
                        </p>
                        <div className="grid grid-cols-11 gap-1 text-xs">
                            <div></div>
                            {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(hour => (
                                <div key={hour} className="text-center font-bold text-muted-foreground">{hour}h</div>
                            ))}
                            {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map(day => (
                                <React.Fragment key={day}>
                                    <div className="font-bold text-muted-foreground pr-2">{day}</div>
                                    {[8, 9, 10, 11, 12, 13, 14, 15, 16, 17].map(hour => {
                                        const cell = heatmapData.find(d => d.day === day && d.hour === hour);
                                        const count = cell?.count || 0;
                                        const intensity = Math.min(count / 5, 1);
                                        return (
                                            <div
                                                key={`${day}-${hour}`}
                                                className="h-8 rounded flex items-center justify-center transition-all hover:scale-105"
                                                style={{
                                                    backgroundColor: `rgba(59, 130, 246, ${intensity * 0.8})`,
                                                    color: intensity > 0.5 ? 'white' : 'var(--foreground)',
                                                    border: intensity === 0 ? '1px solid var(--border)' : 'none'
                                                }}
                                                title={`${day} ${hour}:00 - ${count} reservas`}
                                            >
                                                {count > 0 ? count : ''}
                                            </div>
                                        );
                                    })}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-8">No hay datos de heatmap disponibles</p>
                )}
            </div>
        </div>
    );
}

