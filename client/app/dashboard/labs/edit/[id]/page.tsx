'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '../../../../../services/api';
import { Button } from '../../../../../components/ui/Button';

export default function EditLabPage() {
    const router = useRouter();
    const params = useParams();
    const { id } = params;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        location: '',
        description: '',
        capacity: '',
        imageUrl: '',
        isMaintenance: false
    });

    useEffect(() => {
        const fetchLab = async () => {
            try {
                const res = await api.get(`/labs`);
                // Since getLabs returns all labs, we find the one we match. 
                // Alternatively we could strictly use api.get('/labs/:id') if implemented, 
                // but checking lab.controller.ts, getLabs returns all. 
                // WAIT: lab.controller.ts does not seem to have 'getLabById' exported in the view I saw earlier? 
                // Let's check if there is a getLabById in the routes or controller.
                // The view earlier showed getLabs, createLab, updateLab, deleteLab. 
                // It does NOT look like there is a specific getLabById. 
                // However, usually REST APIs implement GET /labs/:id.
                // If not, I'll filter from list or implementing it would be better.
                // For now, I will try to fetch all and find. If that fails, I might need to fix backend.
                // Actually, let's look at the routes file if possible. 
                // But to be safe and quick, I'll fetch all and find.
                // Better yet, I should check if the backend route GET /labs/:id exists.
                // In schema.prisma or routes we might see.
                // Let's assume consistent REST and try to fetch specific first, if error, fallback or specific logic.
                // Actually, looking at previous steps... I saw lab.controller.ts. 
                // It had getLabs (findMany). 
                // Let's implement finding from the list for now to be safe without touching backend read logic yet if not needed.
                const allLabs = res.data;
                const lab = allLabs.find((l: any) => l.id === Number(id));

                if (lab) {
                    setFormData({
                        name: lab.name,
                        code: lab.code,
                        location: lab.location,
                        description: lab.description || '',
                        capacity: lab.capacity.toString(),
                        imageUrl: lab.imageUrl || '',
                        isMaintenance: lab.isMaintenance
                    });
                } else {
                    setError('Laboratorio no encontrado');
                }
            } catch (err) {
                console.error(err);
                setError('Error al cargar datos del laboratorio');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchLab();
        }
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            await api.put(`/labs/${id}`, formData);
            router.push('/dashboard/labs');
            router.refresh();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al actualizar laboratorio');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8">Cargando...</div>;

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 text-foreground">Editar Laboratorio</h1>

            <div className="bg-card shadow-md rounded-lg p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <div className="text-red-500 text-sm">{error}</div>}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-foreground">Nombre</label>
                            <input
                                type="text"
                                name="name"
                                required
                                value={formData.name}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-foreground">Código</label>
                            <input
                                type="text"
                                name="code"
                                required
                                value={formData.code}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-foreground">Ubicación</label>
                        <input
                            type="text"
                            name="location"
                            required
                            value={formData.location}
                            onChange={handleChange}
                            className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-foreground">Descripción</label>
                        <textarea
                            name="description"
                            rows={3}
                            value={formData.description}
                            onChange={handleChange}
                            className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-foreground">Capacidad</label>
                            <input
                                type="number"
                                name="capacity"
                                required
                                value={formData.capacity}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-foreground">URL Imagen (Opcional)</label>
                            <input
                                type="text"
                                name="imageUrl"
                                value={formData.imageUrl}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <Button variant="outline" type="button" onClick={() => router.back()}>Cancelar</Button>
                        <Button type="submit" disabled={saving}>
                            {saving ? 'Guardando...' : 'Guardar Cambios'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
