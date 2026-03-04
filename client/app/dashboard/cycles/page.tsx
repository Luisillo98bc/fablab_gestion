'use client';

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Plus, Trash2, Calendar, CheckCircle2, AlertCircle } from 'lucide-react';
import clsx from 'clsx';
import toast from 'react-hot-toast';

interface Cycle {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    status: 'ACTIVE' | 'INACTIVE';
}

export default function CyclesPage() {
    const [cycles, setCycles] = useState<Cycle[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [error, setError] = useState('');

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        startDate: '',
        endDate: '',
        status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
    });

    useEffect(() => {
        fetchCycles();
    }, []);

    const fetchCycles = async () => {
        try {
            const res = await api.get('/cycles');
            setCycles(res.data);
        } catch (err) {
            setError('Error al cargar ciclos');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/cycles', formData);
            setShowForm(false);
            setFormData({ name: '', startDate: '', endDate: '', status: 'ACTIVE' });
            fetchCycles();
            toast.success('Ciclo creado exitosamente');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear ciclo');
        }
    };

    const toggleStatus = async (cycle: Cycle) => {
        try {
            const newStatus = cycle.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
            await api.put(`/cycles/${cycle.id}`, { status: newStatus });
            fetchCycles();
            toast.success('Estado actualizado');
        } catch (err) {
            toast.error('Error al actualizar estado');
        }
    };

    const deleteCycle = async (id: number) => {
        if (!confirm('¿Estás seguro de eliminar este ciclo? Podría afectar las reservas asociadas.')) return;
        try {
            await api.delete(`/cycles/${id}`);
            fetchCycles();
            toast.success('Ciclo eliminado');
        } catch (err) {
            toast.error('Error al eliminar');
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white">Ciclos Académicos</h1>
                    <p className="text-muted-foreground text-sm">Administra los periodos (XXXX-00, XXXX-10, XXXX-20)</p>
                </div>
                <Button onClick={() => setShowForm(!showForm)}>
                    <Plus className="w-4 h-4 mr-2" />
                    {showForm ? 'Cancelar' : 'Nuevo Ciclo'}
                </Button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" />
                    {error}
                </div>
            )}

            {showForm && (
                <div className="bg-card p-6 rounded-2xl border border-border mb-8 shadow-sm">
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold mb-1">Nombre del Ciclo</label>
                            <input
                                type="text"
                                placeholder="Ej: 2026-10"
                                className="w-full p-2 rounded-lg border dark:bg-zinc-800 outline-none focus:ring-2 focus:ring-blue-500"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Fecha Inicio</label>
                            <input
                                type="date"
                                className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                                value={formData.startDate}
                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold mb-1">Fecha Fin</label>
                            <input
                                type="date"
                                className="w-full p-2 rounded-lg border dark:bg-zinc-800"
                                value={formData.endDate}
                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                required
                            />
                        </div>
                        <div className="md:col-span-2 flex justify-end">
                            <Button type="submit" className="bg-blue-600 text-white px-8">Guardar Ciclo</Button>
                        </div>
                    </form>
                </div>
            )}

            <div className="grid gap-4">
                {cycles.map((cycle) => (
                    <div key={cycle.id} className="bg-card p-5 rounded-2xl border border-border shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className={clsx(
                                "w-12 h-12 rounded-full flex items-center justify-center",
                                cycle.status === 'ACTIVE' ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-400"
                            )}>
                                <Calendar className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-foreground">{cycle.name}</h3>
                                <p className="text-xs text-muted-foreground">
                                    {new Date(cycle.startDate).toLocaleDateString()} - {new Date(cycle.endDate).toLocaleDateString()}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => toggleStatus(cycle)}
                                className={clsx(
                                    "px-4 py-1.5 rounded-full text-xs font-bold transition-all",
                                    cycle.status === 'ACTIVE' ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600 dark:bg-zinc-800"
                                )}
                            >
                                {cycle.status === 'ACTIVE' ? 'ACTIVO' : 'INACTIVO'}
                            </button>
                            <button
                                onClick={() => deleteCycle(cycle.id)}
                                className="p-2 text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}

                {!loading && cycles.length === 0 && (
                    <div className="text-center py-20 bg-muted rounded-3xl border-2 border-dashed border-border">
                        <p className="text-muted-foreground">No hay ciclos registrados aún.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
