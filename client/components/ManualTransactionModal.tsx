import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import api from '../services/api';
import { Button } from './ui/Button';

interface ManualTransactionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function ManualTransactionModal({ isOpen, onClose, onSuccess }: ManualTransactionModalProps) {
    const [resources, setResources] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        resourceId: '',
        type: 'OUT',
        quantity: '',
        description: ''
    });

    useEffect(() => {
        if (isOpen) {
            fetchResources();
            setFormData({
                resourceId: '',
                type: 'OUT',
                quantity: '',
                description: ''
            });
            setError('');
        }
    }, [isOpen]);

    const fetchResources = async () => {
        setLoading(true);
        try {
            const res = await api.get('/resources');
            setResources(res.data);
        } catch (err) {
            console.error('Error fetching resources', err);
            setError('Error al cargar recursos');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await api.post('/kardex', formData);
            onSuccess();
            onClose();
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Error al registrar movimiento');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-card rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-border">
                <div className="flex justify-between items-center p-4 border-b border-border">
                    <h3 className="text-lg font-semibold text-foreground">Registrar Movimiento Manual</h3>
                    <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    {error && <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm border border-destructive/20">{error}</div>}

                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Recurso</label>
                        <select
                            required
                            className="w-full border border-input rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-ring outline-none"
                            value={formData.resourceId}
                            onChange={(e) => setFormData({ ...formData, resourceId: e.target.value })}
                        >
                            <option value="">Seleccione un recurso...</option>
                            {resources.map((r) => (
                                <option key={r.id} value={r.id}>
                                    {r.name} (Stock: {r.totalStock} {r.unitOfMeasure ? r.unitOfMeasure : 'u'})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Tipo de Movimiento</label>
                        <div className="grid grid-cols-3 gap-2">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, type: 'OUT' })}
                                className={`py-2 text-sm font-medium rounded-lg border transition-colors ${formData.type === 'OUT'
                                    ? 'bg-destructive/10 border-destructive text-destructive'
                                    : 'border-input text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                SALIDA
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, type: 'IN' })}
                                className={`py-2 text-sm font-medium rounded-lg border transition-colors ${formData.type === 'IN'
                                    ? 'bg-green-500/10 border-green-500 text-green-600 dark:text-green-400'
                                    : 'border-input text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                ENTRADA
                            </button>
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, type: 'ADJUSTMENT' })}
                                className={`py-2 text-sm font-medium rounded-lg border transition-colors ${formData.type === 'ADJUSTMENT'
                                    ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400'
                                    : 'border-input text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                AJUSTE
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Cantidad</label>
                        <input
                            type="number"
                            required
                            min="1"
                            placeholder="0"
                            className="w-full border border-input rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-ring outline-none"
                            value={formData.quantity}
                            onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-foreground mb-1">Descripción / Motivo</label>
                        <textarea
                            required
                            rows={3}
                            placeholder="Ej: Consumo interno para mantenimiento, Limpieza, Compra de lote..."
                            className="w-full border border-input rounded-lg px-3 py-2 bg-background text-foreground focus:ring-2 focus:ring-ring outline-none"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <Button variant="outline" type="button" onClick={onClose}>Cancelar</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? 'Guardando...' : 'Registrar'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
