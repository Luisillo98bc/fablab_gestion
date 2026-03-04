"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../../context/AuthContext';
import api from '../../../../services/api';
import { Button } from '../../../../components/ui/Button';

interface Lab {
    id: number;
    name: string;
    capacity: number;
}

interface Resource {
    id: number;
    name: string;
    totalStock: number;
}

export default function CreateReservationPage() {
    const { user, loading } = useAuth();
    const router = useRouter();

    const [labs, setLabs] = useState<Lab[]>([]);
    const [resources, setResources] = useState<Resource[]>([]);

    // Form States
    const [labId, setLabId] = useState('');
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [course, setCourse] = useState('');
    const [nrc, setNrc] = useState('');
    const [teacherName, setTeacherName] = useState('');
    const [practiceTopic, setPracticeTopic] = useState('');
    const [groupMembers, setGroupMembers] = useState<{ fullName: string; dni: string; email: string }[]>([]);
    const [selectedResources, setSelectedResources] = useState<{ resourceId: number, quantity: number }[]>([]);

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        } else if (user && user.role !== 'STUDENT') {
            router.push('/dashboard');
        }
    }, [user, loading, router]);

    useEffect(() => {
        const fetchLabs = async () => {
            try {
                const labsRes = await api.get('/labs');
                setLabs(labsRes.data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchLabs();
    }, []);

    useEffect(() => {
        const fetchResources = async () => {
            if (!labId) {
                setResources([]);
                return;
            }
            try {
                const res = await api.get(`/resources?labId=${labId}`);
                setResources(res.data);
            } catch (err) {
                console.error('Error fetching resources:', err);
            }
        };
        fetchResources();
        // Clear selected resources when lab changes to prevent invalid selections
        setSelectedResources([]);
    }, [labId]);

    const handleResourceChange = (resourceId: number, quantity: number) => {
        if (quantity <= 0) {
            setSelectedResources(prev => prev.filter(r => r.resourceId !== resourceId));
        } else {
            setSelectedResources(prev => {
                const existing = prev.find(r => r.resourceId === resourceId);
                if (existing) {
                    return prev.map(r => r.resourceId === resourceId ? { ...r, quantity } : r);
                } else {
                    return [...prev, { resourceId, quantity }];
                }
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            // Combine date and time
            const startDateTime = new Date(`${date}T${startTime}`);
            const endDateTime = new Date(`${date}T${endTime}`);

            // Validate Institutional Emails
            const invalidEmails = groupMembers.filter(m => !m.email.endsWith('@continental.edu.pe') && m.email.trim() !== '');
            if (invalidEmails.length > 0) {
                setError(`Los siguientes correos no son institucionales: ${invalidEmails.map(m => m.email).join(', ')}`);
                setSubmitting(false);
                return;
            }

            // Filter out empty members if they basically typed nothing
            const validGroupMembers = groupMembers.filter(m => m.fullName.trim() !== '' || m.dni.trim() !== '' || m.email.trim() !== '');

            await api.post('/reservations', {
                labId,
                date: new Date(date),
                startTime: startDateTime,
                endTime: endDateTime,
                course,
                nrc,
                teacherName,
                practiceTopic,
                groupMembers: validGroupMembers,
                resources: selectedResources
            });

            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al crear la reserva');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !user) return <div>Loading...</div>;

    return (
        <div className="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-foreground">
                    Nueva Reserva de Laboratorio
                </h2>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
                <div className="bg-card py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-border">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && <div className="text-red-500 text-sm">{error}</div>}

                        {/* Lab Selection */}
                        <div>
                            <label className="block text-sm font-medium text-foreground">Laboratorio</label>
                            <select
                                required
                                value={labId}
                                onChange={(e) => setLabId(e.target.value)}
                                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-border bg-background text-foreground focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                            >
                                <option value="">Seleccione un laboratorio</option>
                                {labs.map(lab => (
                                    <option key={lab.id} value={lab.id}>{lab.name} (Capacidad: {lab.capacity})</option>
                                ))}
                            </select>
                        </div>

                        {/* Date and Time */}
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-3">
                            <div>
                                <label className="block text-sm font-medium text-foreground">Fecha</label>
                                <input
                                    type="date"
                                    required
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground">Hora Inicio</label>
                                <input
                                    type="time"
                                    required
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground">Hora Fin</label>
                                <input
                                    type="time"
                                    required
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* Course Info */}
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium text-foreground">Curso / Asignatura</label>
                                <input
                                    type="text"
                                    required
                                    value={course}
                                    onChange={(e) => setCourse(e.target.value)}
                                    className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground">NRC</label>
                                <input
                                    type="text"
                                    required
                                    value={nrc}
                                    onChange={(e) => setNrc(e.target.value)}
                                    className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Docente Responsable</label>
                            <input
                                type="text"
                                required
                                value={teacherName}
                                onChange={(e) => setTeacherName(e.target.value)}
                                className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground">Tema de Práctica</label>
                            <input
                                type="text"
                                required
                                value={practiceTopic}
                                onChange={(e) => setPracticeTopic(e.target.value)}
                                className="mt-1 block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-foreground">Integrantes Adicionales</label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setGroupMembers([...groupMembers, { fullName: '', dni: '', email: '' }])}
                                >
                                    + Agregar Integrante
                                </Button>
                            </div>
                            {groupMembers.length === 0 && (
                                <p className="text-sm text-muted-foreground italic mb-4">No hay integrantes adicionales. Haz clic en "Agregar Integrante" si tu equipo tiene más estudiantes.</p>
                            )}
                            <div className="space-y-4">
                                {groupMembers.map((member, index) => (
                                    <div key={index} className="flex flex-col md:flex-row gap-4 p-4 border border-border rounded-md bg-muted/50 relative">
                                        <button
                                            type="button"
                                            onClick={() => setGroupMembers(groupMembers.filter((_, i) => i !== index))}
                                            className="absolute -top-2 -right-2 bg-red-100 text-red-600 rounded-full w-6 h-6 flex items-center justify-center font-bold hover:bg-red-200"
                                        >
                                            &times;
                                        </button>
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-muted-foreground mb-1">Apellidos y Nombres</label>
                                            <input
                                                type="text"
                                                required
                                                value={member.fullName}
                                                onChange={(e) => {
                                                    const newMembers = [...groupMembers];
                                                    newMembers[index].fullName = e.target.value;
                                                    setGroupMembers(newMembers);
                                                }}
                                                className="block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                            />
                                        </div>
                                        <div className="w-full md:w-32">
                                            <label className="block text-xs font-medium text-muted-foreground mb-1">DNI</label>
                                            <input
                                                type="text"
                                                required
                                                value={member.dni}
                                                onChange={(e) => {
                                                    const newMembers = [...groupMembers];
                                                    newMembers[index].dni = e.target.value;
                                                    setGroupMembers(newMembers);
                                                }}
                                                className="block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-muted-foreground mb-1">Correo (@continental.edu.pe)</label>
                                            <input
                                                type="email"
                                                required
                                                value={member.email}
                                                onChange={(e) => {
                                                    const newMembers = [...groupMembers];
                                                    newMembers[index].email = e.target.value;
                                                    setGroupMembers(newMembers);
                                                }}
                                                className="block w-full border border-border bg-background text-foreground rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Resources */}
                        <div>
                            <h3 className="text-lg font-medium text-foreground mb-2">Recursos Necesarios</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto border border-border p-4 rounded-md">
                                {resources.map(resource => (
                                    <div key={resource.id} className="flex items-center justify-between">
                                        <label className="text-sm text-foreground">{resource.name} (Stock: {resource.totalStock})</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max={resource.totalStock}
                                            placeholder="0"
                                            className="w-20 border border-border bg-background text-foreground rounded-md shadow-sm py-1 px-2 text-sm"
                                            onChange={(e) => handleResourceChange(resource.id, parseInt(e.target.value) || 0)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <Button type="submit" className="w-full" disabled={submitting}>
                                {submitting ? 'Creando Reserva...' : 'Confirmar Reserva'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
