'use client';

import React from 'react';
import { AlertTriangle, Package } from 'lucide-react';
import Link from 'next/link';

interface LowStockResource {
    id: number;
    name: string;
    totalStock: number;
    minStock: number;
    unitOfMeasure: string;
    stockPercentage: number;
}

interface Props {
    resources: LowStockResource[];
}

export default function LowStockAlerts({ resources }: Props) {
    if (resources.length === 0) {
        return (
            <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-green-500" />
                    Alertas de Stock Bajo
                </h3>
                <div className="text-center py-8 text-[var(--muted)]">
                    <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>✅ Todos los recursos tienen stock suficiente</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                Alertas de Stock Bajo ({resources.length})
            </h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {resources.map((resource) => {
                    const criticality = resource.stockPercentage <= 50 ? 'critical' : 'warning';

                    return (
                        <div
                            key={resource.id}
                            className={`p-4 rounded-xl transition-all hover:shadow-md ${criticality === 'critical'
                                ? 'bg-red-50 dark:bg-red-500/10'
                                : 'bg-yellow-50 dark:bg-yellow-500/10'
                                }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                    <h4 className="font-bold text-sm">{resource.name}</h4>
                                    <p className="text-xs text-[var(--muted)] mt-1">
                                        Stock actual: <span className="font-bold">{resource.totalStock}</span> {resource.unitOfMeasure}
                                    </p>
                                    <p className="text-xs text-[var(--muted)]">
                                        Mínimo requerido: <span className="font-bold">{resource.minStock}</span> {resource.unitOfMeasure}
                                    </p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-bold ${criticality === 'critical'
                                    ? 'bg-red-500 text-white'
                                    : 'bg-yellow-500 text-white'
                                    }`}>
                                    {Math.round(resource.stockPercentage)}%
                                </div>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                <div
                                    className={`h-full transition-all ${criticality === 'critical' ? 'bg-red-500' : 'bg-yellow-500'
                                        }`}
                                    style={{ width: `${Math.min(resource.stockPercentage, 100)}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
            <Link
                href="/dashboard/resources"
                className="mt-4 block text-center text-sm text-blue-500 hover:text-blue-600 font-medium"
            >
                Ver todos los recursos →
            </Link>
        </div>
    );
}
