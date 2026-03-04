"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../../services/api';
import { Button } from '../../../../components/ui/Button';

export default function CreateResourcePage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [labs, setLabs] = useState<any[]>([]);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        totalStock: '',
        labId: '', // Optional
        type: 'CONSUMABLE',
        // New fields
        category: '',
        brand: '',
        model: '',
        series: '',
        patrimonyCode: '',
        observation: '',
        unitOfMeasure: 'Unidad',
        minStock: '5'
    });

    useEffect(() => {
        const fetchLabs = async () => {
            try {
                const res = await api.get('/labs');
                setLabs(res.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchLabs();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/resources', formData);
            router.push('/dashboard/resources');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear recurso');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold mb-6 text-foreground">Nuevo Recurso</h1>

            <div className="bg-card shadow-md rounded-lg p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <div className="text-red-500 text-sm">{error}</div>}

                    {/* Resource Type Selector - Top Priority */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md border border-blue-100 dark:border-blue-800 mb-6">
                        <label className="block text-sm font-medium text-foreground mb-2">Tipo de Recurso</label>
                        <select
                            name="type"
                            required
                            value={formData.type}
                            onChange={handleChange}
                            className="w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="CONSUMABLE">Material / Consumible (Se gasta: filamento, pegamento, etc.)</option>
                            <option value="EQUIPMENT">Equipo / Herramienta (Devolutivo: taladro, laptop, etc.)</option>
                        </select>
                        <p className="text-xs text-muted-foreground mt-2">
                            {formData.type === 'CONSUMABLE'
                                ? 'Los consumibles disminuyen su stock con cada uso y requieren unidad de medida.'
                                : 'Los equipos se prestan y devuelven. Su stock representa la cantidad de unidades físicas disponibles.'}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Common Fields */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-foreground">Nombre del Recurso</label>
                            <input
                                type="text"
                                name="name"
                                required
                                placeholder="Ej: Filamento PLA Blanco o Taladro Percutor"
                                value={formData.name}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-foreground">Descripción</label>
                            <textarea
                                name="description"
                                rows={2}
                                value={formData.description}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Details Group */}
                        <div>
                            <label className="block text-sm font-medium text-foreground">Categoría</label>
                            <input
                                type="text"
                                name="category"
                                placeholder="Ej: Electrónica, Carpintería"
                                value={formData.category}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Marca</label>
                            <input
                                type="text"
                                name="brand"
                                value={formData.brand}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Modelo</label>
                            <input
                                type="text"
                                name="model"
                                value={formData.model}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Serie / Nro. Parte</label>
                            <input
                                type="text"
                                name="series"
                                value={formData.series}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Inventory Group */}
                        <div>
                            <label className="block text-sm font-medium text-foreground">Stock / Cantidad Inicial</label>
                            <input
                                type="number"
                                name="totalStock"
                                required
                                min="0"
                                value={formData.totalStock}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Stock Mínimo (Alerta)</label>
                            <input
                                type="number"
                                name="minStock"
                                min="0"
                                placeholder="5"
                                value={formData.minStock}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Ubicación / Laboratorio</label>
                            <select
                                name="labId"
                                value={formData.labId}
                                onChange={handleChange}
                                className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">Global / Todos</option>
                                {labs.map(lab => (
                                    <option key={lab.id} value={lab.id}>{lab.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Conditional Fields: EQUIPMENT */}
                    {formData.type === 'EQUIPMENT' && (
                        <div className="mt-6 pt-6 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-foreground">Código Patrimonial</label>
                                <input
                                    type="text"
                                    name="patrimonyCode"
                                    placeholder="Ingrese código de activo fijo"
                                    value={formData.patrimonyCode}
                                    onChange={handleChange}
                                    className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-foreground">Observaciones</label>
                                <textarea
                                    name="observation"
                                    rows={2}
                                    placeholder="Estado del equipo, detalles adicionales..."
                                    value={formData.observation}
                                    onChange={handleChange}
                                    className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>
                    )}

                    {/* Conditional Fields: CONSUMABLE */}
                    {formData.type === 'CONSUMABLE' && (
                        <div className="mt-6 pt-6 border-t border-border">
                            <div>
                                <label className="block text-sm font-medium text-foreground">Unidad de Medida</label>
                                <select
                                    name="unitOfMeasure"
                                    value={formData.unitOfMeasure}
                                    onChange={handleChange}
                                    className="mt-1 w-full border border-border rounded-md shadow-sm py-2 px-3 bg-card text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="Unidad">Unidad (u)</option>
                                    <option value="Kilogramo">Kilogramo (kg)</option>
                                    <option value="Gramo">Gramo (g)</option>
                                    <option value="Litro">Litro (L)</option>
                                    <option value="Mililitro">Mililitro (mL)</option>
                                    <option value="Metro">Metro (m)</option>
                                    <option value="Centimetro">Centímetro (cm)</option>
                                    <option value="Rollo">Rollo</option>
                                    <option value="Caja">Caja</option>
                                    <option value="Paquete">Paquete</option>
                                    <option value="Bolsa">Bolsa</option>
                                    <option value="Botella">Botella</option>
                                    <option value="Lata">Lata</option>
                                </select>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end space-x-3 pt-4">
                        <Button variant="outline" type="button" onClick={() => router.back()}>Cancelar</Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? 'Guardando...' : 'Crear Recurso'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
