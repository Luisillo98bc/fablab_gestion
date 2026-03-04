'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, CheckCircle, Save, AlertTriangle, Eraser } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useRef } from 'react';

export default function CreateServiceSheetPage() {
    const { reservationId } = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const [reservation, setReservation] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [isDrawing, setIsDrawing] = useState(false);

    const [form, setForm] = useState({
        observations: '',
        resourcesReturned: true,
        studentSignature: '',
        technicianSignature: '',
    });

    // Resource Management State
    const [currentResources, setCurrentResources] = useState<any[]>([]);
    const [availableResources, setAvailableResources] = useState<any[]>([]);
    const [newResource, setNewResource] = useState({ resourceId: '', quantity: 1 });
    const [savingResources, setSavingResources] = useState(false);

    useEffect(() => {
        // Load available resources
        const fetchResources = async () => {
            try {
                const res = await api.get('/resources');
                setAvailableResources(res.data);
            } catch (err) {
                console.error('Error fetching resources:', err);
            }
        };
        fetchResources();
    }, []);

    useEffect(() => {
        if (reservationId) {
            fetchReservation();
        }
    }, [reservationId]);

    // Pre-fill technician signature
    useEffect(() => {
        if (user) {
            setForm(prev => ({
                ...prev,
                technicianSignature: user.digitalSignature || user.fullName
            }));
        }
    }, [user]);

    const startDrawing = (e: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        ctx.beginPath();
        ctx.moveTo(clientX - rect.left, clientY - rect.top);
        setIsDrawing(true);
    };

    const draw = (e: any) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX);
        const clientY = e.clientY || (e.touches && e.touches[0].clientY);
        ctx.lineTo(clientX - rect.left, clientY - rect.top);
        ctx.stroke();
    };

    const stopDrawing = () => setIsDrawing(false);

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        ctx?.clearRect(0, 0, canvas!.width, canvas!.height);
    };

    const fetchReservation = async () => {
        try {
            const res = await api.get(`/reservations/${reservationId}`);
            setReservation(res.data);
            if (res.data.resources) {
                setCurrentResources(res.data.resources.map((r: any) => ({
                    resourceId: r.resourceId,
                    quantity: r.quantity,
                    resource: r.resource
                })));
            }
        } catch (err) {
            console.error(err);
            setError('Error loading reservation');
        } finally {
            setLoading(false);
        }
    };

    const handleSaveResources = async () => {
        setSavingResources(true);
        try {
            await api.put(`/reservations/${reservationId}/resources`, {
                resources: currentResources.map(r => ({
                    resourceId: r.resourceId,
                    quantity: r.quantity
                }))
            });
            alert('Recursos actualizados correctamente');
        } catch (error) {
            console.error(error);
            alert('Error al actualizar recursos');
        } finally {
            setSavingResources(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        const studentSignatureData = canvasRef.current?.toDataURL('image/png');
        if (!studentSignatureData || studentSignatureData.length < 1000) { // arbitrary small size for empty canvas
            setError('Se requiere la firma del estudiante.');
            setSubmitting(false);
            return;
        }

        try {
            await api.post('/service-sheets', {
                reservationId: Number(reservationId),
                ...form,
                studentSignature: studentSignatureData
            });
            router.push('/dashboard/sheets');
        } catch (err) {
            console.error(err);
            setError('Error Creating Service Sheet');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Cargando...</div>;
    if (!reservation) return <div className="p-8 text-center text-red-500">Reserva no encontrada</div>;

    return (
        <div className="max-w-3xl mx-auto p-6">
            <button
                onClick={() => router.back()}
                className="flex items-center text-[var(--muted)] hover:text-[var(--foreground)] mb-6 transition-colors"
            >
                <ArrowLeft className="w-5 h-5 mr-1" />
                Volver
            </button>

            <div className="bg-[var(--card-bg)] rounded-xl shadow-sm border border-border dark:border-border overflow-hidden">
                <div className="p-6 border-b border-border dark:border-border bg-gray-50 dark:bg-[#27272a]">
                    <h1 className="text-xl font-bold text-[var(--foreground)]">Generar Ficha de Atención</h1>
                    <p className="text-sm text-[var(--muted)]">Reserva #{reservation.id} - {reservation.lab.name}</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    {/* Reservation Summary */}
                    <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 dark:bg-[#1f1f1f] p-4 rounded-lg">
                        <div>
                            <span className="block text-[var(--muted)]">Estudiante:</span>
                            <span className="font-medium text-[var(--foreground)]">{reservation.user.fullName}</span>
                        </div>
                        <div>
                            <span className="block text-[var(--muted)]">Fecha/Hora:</span>
                            <span className="font-medium text-[var(--foreground)]">
                                {new Date(reservation.date).toLocaleDateString()} | {new Date(reservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>

                    {/* Resources Check */}
                    <div className="space-y-4">
                        <label className="flex items-center space-x-3 p-4 border rounded-lg border-border dark:border-border cursor-pointer hover:bg-gray-50 dark:hover:bg-[#27272a] transition-colors">
                            <input
                                type="checkbox"
                                checked={form.resourcesReturned}
                                onChange={(e) => setForm({ ...form, resourcesReturned: e.target.checked })}
                                className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <div>
                                <span className="font-medium text-[var(--foreground)]">Recursos Devueltos Completos</span>
                                <p className="text-xs text-[var(--muted)]">Marcar si el estudiante devolvió todos los materiales en buen estado.</p>
                            </div>
                        </label>
                    </div>

                    {/* Live Resource Management */}
                    <div className="bg-card border border-border dark:border-[#333] rounded-lg p-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold text-gray-800 dark:text-white">Gestión de Recursos Utilizados</h3>
                            <Button type="button" onClick={handleSaveResources} disabled={savingResources} variant="outline">
                                <Save className="w-4 h-4 mr-2" />
                                {savingResources ? 'Guardando...' : 'Actualizar Recursos'}
                            </Button>
                        </div>

                        <div className="space-y-3">
                            {/* List of current resources */}
                            {currentResources.map((res: any, index: number) => (
                                <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-[#262626] rounded-md">
                                    <div className="flex-1">
                                        <p className="font-medium text-sm text-foreground">{res.resource.name}</p>
                                        <div className="flex gap-2">
                                            <span className="text-xs text-muted-foreground">{res.resource.type === 'CONSUMABLE' ? 'Consumible' : 'Equipo'}</span>
                                            <span className="text-xs text-muted-foreground">Stock: {res.resource.totalStock}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <label className="text-xs text-muted-foreground">Cant:</label>
                                        <input
                                            type="number"
                                            min="1"
                                            className="w-16 p-1 border rounded text-sm dark:bg-[#333] dark:border-[#444] dark:text-white"
                                            value={res.quantity}
                                            onChange={(e) => {
                                                const newResources = [...currentResources];
                                                newResources[index].quantity = parseInt(e.target.value) || 0;
                                                setCurrentResources(newResources);
                                            }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const newResources = [...currentResources];
                                                newResources.splice(index, 1);
                                                setCurrentResources(newResources);
                                            }}
                                            className="text-red-500 hover:text-red-700 p-1"
                                        >
                                            <Eraser className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {/* Add New Resource */}
                            <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-[#333]">
                                <select
                                    className="flex-1 p-2 border rounded text-sm dark:bg-[#333] dark:border-[#444] dark:text-white"
                                    value={newResource.resourceId}
                                    onChange={(e) => setNewResource({ ...newResource, resourceId: e.target.value })}
                                >
                                    <option value="">Agregar recurso...</option>
                                    {availableResources.filter(ar => !currentResources.find((cr: any) => cr.resourceId === ar.id)).map((r: any) => (
                                        <option key={r.id} value={r.id}>{r.name} ({r.totalStock})</option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    min="1"
                                    className="w-16 p-2 border rounded text-sm dark:bg-[#333] dark:border-[#444] dark:text-white"
                                    value={newResource.quantity}
                                    onChange={(e) => setNewResource({ ...newResource, quantity: parseInt(e.target.value) || 1 })}
                                />
                                <Button
                                    type="button"
                                    onClick={() => {
                                        if (!newResource.resourceId) return;
                                        const resourceToAdd = availableResources.find(r => r.id === Number(newResource.resourceId));
                                        if (resourceToAdd) {
                                            setCurrentResources([...currentResources, {
                                                resourceId: resourceToAdd.id,
                                                quantity: newResource.quantity,
                                                resource: resourceToAdd
                                            }]);
                                            setNewResource({ resourceId: '', quantity: 1 });
                                        }
                                    }}
                                >
                                    Agregar
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Observations */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-[var(--foreground)]">Observaciones</label>
                        <textarea
                            className="w-full p-3 rounded-lg border border-input dark:border-border bg-[var(--input-bg)] text-[var(--foreground)] focus:ring-2 focus:ring-[var(--primary)] outline-none min-h-[100px]"
                            placeholder="Notas sobre el estado del laboratorio, incidentes, etc..."
                            value={form.observations}
                            onChange={(e) => setForm({ ...form, observations: e.target.value })}
                        />
                    </div>

                    {/* Signatures */}
                    <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-border dark:border-border">
                        <div className="space-y-4">
                            <label className="text-sm font-medium text-[var(--foreground)]">Firma Técnico</label>
                            {user?.digitalSignature ? (
                                <div className="border border-border dark:border-border rounded-xl p-2 bg-card flex flex-col items-center">
                                    <img src={user.digitalSignature} className="h-20 object-contain" alt="Firma Técnico" />
                                    <p className="text-[10px] text-gray-400 uppercase mt-1">Firma Digital Registrada</p>
                                </div>
                            ) : (
                                <div className="p-4 border border-dashed rounded-xl text-center text-xs text-orange-500">
                                    No tienes una firma guardada en tu perfil. <br />
                                    Se usará tu nombre: <span className="font-bold">{user?.fullName}</span>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-[var(--foreground)]">Firma Estudiante (Conformidad)</label>
                                <button type="button" onClick={clearCanvas} className="text-red-500 text-xs flex items-center gap-1 hover:underline">
                                    <Eraser className="w-3 h-3" /> Borrar
                                </button>
                            </div>
                            <div className="border-2 border-dashed border-border rounded-xl bg-muted overflow-hidden touch-none h-32 relative">
                                <canvas
                                    ref={canvasRef}
                                    width={400}
                                    height={150}
                                    className="w-full h-full cursor-crosshair"
                                    onMouseDown={startDrawing}
                                    onMouseMove={draw}
                                    onMouseUp={stopDrawing}
                                    onMouseLeave={stopDrawing}
                                    onTouchStart={startDrawing}
                                    onTouchMove={draw}
                                    onTouchEnd={stopDrawing}
                                />
                            </div>
                            <p className="text-xs text-[var(--muted)]">El estudiante debe firmar en el recuadro superior.</p>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-6">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => router.back()}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            isLoading={submitting}
                            className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white"
                        >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Finalizar y Guardar Ficha
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
