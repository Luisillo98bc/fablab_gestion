"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { Button } from '../../../components/ui/Button';
import { Plus, Edit, Trash, MapPin, Hash } from 'lucide-react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Lab {
    id: number;
    name: string;
    code: string;
    location: string;
    description: string;
    capacity: number;
    imageUrl?: string;
    isMaintenance: boolean;
}

export default function LabsPage() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data: labs = [], isLoading: loading } = useQuery<Lab[]>({
        queryKey: ['labs'],
        queryFn: async () => {
            const res = await api.get('/labs');
            return res.data;
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/labs/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['labs'] });
            toast.success('Laboratorio eliminado');
        },
        onError: () => {
            toast.error('Error eliminando laboratorio');
        }
    });

    const updateMaintenanceMutation = useMutation({
        mutationFn: async (lab: Lab) => {
            const updatedLab = { ...lab, isMaintenance: !lab.isMaintenance };
            await api.put(`/labs/${lab.id}`, updatedLab);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['labs'] });
            toast.success('Estado de mantenimiento actualizado');
        },
        onError: () => {
            toast.error('Error updating maintenance status');
        }
    });

    const handleDelete = async (id: number) => {
        if (confirm('¿Estás seguro de eliminar este laboratorio?')) {
            deleteMutation.mutate(id);
        }
    };

    const toggleMaintenance = async (lab: Lab) => {
        updateMaintenanceMutation.mutate(lab);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Gestión de Laboratorios</h1>
                <Button onClick={() => router.push('/dashboard/labs/create')} className="flex items-center">
                    <Plus className="w-4 h-4 mr-2" />
                    Nuevo Laboratorio
                </Button>
            </div>

            {loading ? (
                <p>Cargando...</p>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {labs.map((lab) => (
                        <div key={lab.id} className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl dark:shadow-slate-900/50 transition-all hover:-translate-y-1 shadow-sm">
                            <div className="h-32 bg-gradient-to-br from-blue-600 to-indigo-700 relative">
                                {lab.imageUrl && (
                                    <img src={lab.imageUrl} alt={lab.name} className="w-full h-full object-cover mix-blend-overlay opacity-60 dark:opacity-50" />
                                )}
                                <div className="absolute top-4 right-4">
                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${lab.isMaintenance ? 'bg-red-500 text-white' : 'bg-green-500 text-white'}`}>
                                        {lab.isMaintenance ? 'MANTENIMIENTO' : 'OPERATIVO'}
                                    </span>
                                </div>
                                <div className="absolute bottom-4 left-4 text-white">
                                    <h3 className="text-xl font-bold tracking-tight">{lab.name}</h3>
                                    <div className="flex items-center text-[10px] uppercase font-bold opacity-80 mt-1 tracking-widest">
                                        <Hash className="w-3 h-3 mr-1" /> {lab.code}
                                    </div>
                                </div>
                            </div>
                            <div className="p-5">
                                <div className="flex items-center text-muted-foreground text-sm mb-3 font-medium">
                                    <MapPin className="w-4 h-4 mr-1.5 text-blue-500" />
                                    {lab.location}
                                </div>
                                <p className="text-card-foreground/80 dark:text-muted-foreground text-sm mb-6 line-clamp-2 leading-relaxed">
                                    {lab.description}
                                </p>
                                <div className="flex justify-between items-center border-t border-border pt-4">
                                    <span className="text-xs font-bold px-3 py-1 bg-blue-500/10 text-blue-500 rounded-full">
                                        Capacidad: {lab.capacity}
                                    </span>
                                    <div className="flex space-x-1">
                                        <button
                                            onClick={() => toggleMaintenance(lab)}
                                            className={`p-2 rounded-lg transition-all ${lab.isMaintenance ? 'text-green-500 hover:bg-green-500/10' : 'text-orange-500 hover:bg-orange-500/10'}`}
                                            title={lab.isMaintenance ? "Marcar Operativo" : "Marcar Mantenimiento"}
                                        >
                                            <div className="w-4 h-4 font-bold">M</div>
                                        </button>
                                        <button
                                            onClick={() => router.push(`/dashboard/labs/edit/${lab.id}`)}
                                            className="p-2 text-muted-foreground hover:text-blue-500 hover:bg-blue-500/10 dark:hover:bg-blue-500/20 rounded-lg transition-all"
                                            title="Editar"
                                        >
                                            <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(lab.id)}
                                            className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20 rounded-lg transition-all"
                                            title="Eliminar"
                                        >
                                            <Trash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
