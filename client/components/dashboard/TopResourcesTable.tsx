'use client';

import React from 'react';
import { TrendingUp, Package } from 'lucide-react';

interface TopResource {
    resourceName: string;
    totalConsumed: number;
    unit: string;
    type: string;
}

interface Props {
    resources: TopResource[];
}

export default function TopResourcesTable({ resources }: Props) {
    if (resources.length === 0) {
        return (
            <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                    Top Recursos Consumidos
                </h3>
                <div className="text-center py-8 text-[var(--muted)]">
                    <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No hay datos de consumo disponibles</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-card p-6 rounded-xl shadow-lg border border-border">
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-500" />
                Top 10 Recursos Consumidos
            </h3>
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr className="border-b border-border/30">
                            <th className="text-left py-3 px-2 text-xs font-bold text-[var(--muted)] uppercase">#</th>
                            <th className="text-left py-3 px-2 text-xs font-bold text-[var(--muted)] uppercase">Recurso</th>
                            <th className="text-right py-3 px-2 text-xs font-bold text-[var(--muted)] uppercase">Consumido</th>
                        </tr>
                    </thead>
                    <tbody>
                        {resources.map((resource, index) => (
                            <tr
                                key={index}
                                className="border-b border-border/30 hover:bg-muted transition-colors"
                            >
                                <td className="py-3 px-2">
                                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${index === 0 ? 'bg-yellow-500 text-white' :
                                        index === 1 ? 'bg-gray-400 text-white' :
                                            index === 2 ? 'bg-orange-600 text-white' :
                                                'bg-gray-200 dark:bg-gray-700 text-[var(--foreground)]'
                                        }`}>
                                        {index + 1}
                                    </div>
                                </td>
                                <td className="py-3 px-2">
                                    <div className="font-medium text-sm">{resource.resourceName}</div>
                                    <div className="text-xs text-[var(--muted)]">{resource.type}</div>
                                </td>
                                <td className="py-3 px-2 text-right">
                                    <div className="font-bold text-sm">{resource.totalConsumed}</div>
                                    <div className="text-xs text-[var(--muted)]">{resource.unit}</div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
