"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { Button } from '../../../components/ui/Button';
import { Plus, Edit, Trash, Package, Box } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Resource {
    id: number;
    name: string;
    description: string;
    totalStock: number;
    minStock?: number;
    labId?: number;
    type: 'CONSUMABLE' | 'EQUIPMENT';
    status: 'AVAILABLE' | 'MAINTENANCE';
    unitOfMeasure?: string;
}

export default function ResourcesPage() {
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const res = await api.get('/resources');
            setResources(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('¿Estás seguro de eliminar este recurso?')) {
            try {
                await api.delete(`/resources/${id}`);
                setResources(resources.filter(r => r.id !== id));
            } catch (error) {
                alert('Error eliminando recurso');
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-foreground">Gestión de Recursos</h1>
                <Button onClick={() => router.push('/dashboard/resources/create')} className="flex items-center">
                    <Plus className="w-4 h-4 mr-2" />
                    Nuevo Recurso
                </Button>
            </div>

            {loading ? (
                <p className="text-muted-foreground">Cargando...</p>
            ) : (
                <div className="bg-card rounded-xl shadow-sm border border-border overflow-hidden">
                    <table className="min-w-full divide-y divide-border">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Recurso</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Tipo/Estado</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Stock</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Lab ID</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="bg-card divide-y divide-border">
                            {resources.map((resource) => {
                                const isLowStock = resource.minStock !== undefined && resource.totalStock <= resource.minStock;
                                return (
                                    <tr key={resource.id} className={`hover:bg-muted/50 transition-colors ${isLowStock ? 'bg-destructive/5 hover:bg-destructive/10' : ''}`}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className={`flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${isLowStock ? 'bg-destructive/20 text-destructive' : 'bg-primary/20 text-primary'}`}>
                                                    <Package className="w-5 h-5" />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-foreground">
                                                        {resource.name}
                                                        {isLowStock && <span className="ml-2 text-xs text-destructive font-bold">(Bajo Stock)</span>}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">{resource.description}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col gap-1">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full w-fit ${resource.type === 'CONSUMABLE'
                                                    ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300'
                                                    : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                    }`}>
                                                    {resource.type}
                                                </span>
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full w-fit ${resource.status === 'MAINTENANCE'
                                                    ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                                    : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                                    }`}>
                                                    {resource.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${isLowStock
                                                ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                                }`}>
                                                {resource.totalStock} {resource.unitOfMeasure || 'u'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                            {resource.labId ? `Lab #${resource.labId}` : 'Global'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end space-x-2">
                                                <button onClick={() => handleDelete(resource.id)} className="text-destructive hover:opacity-80 transition-opacity">
                                                    <Trash className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table >
                </div >
            )}
        </div >
    );
}
