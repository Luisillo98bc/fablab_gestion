'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Clock, AlertTriangle, Search, ClipboardCheck, QrCode, ScanLine, FileSignature } from 'lucide-react';
import api from '@/services/api';
import QRCode from 'react-qr-code';
import { Button } from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Reservation {
    id: number;
    lab: { name: string; location: string };
    user: { fullName: string; email: string; dni: string };
    date: string;
    startTime: string;
    endTime: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'COMPLETED';
    rejectionReason?: string;
    adminObservation?: string;
    groupMembers?: any[];
    course: string;
    teacherName: string;
    practiceTopic: string;
    resources: any[];
    entryTime?: string;
}

export default function ReservationsPage() {
    const { user } = useAuth();
    const router = useRouter();
    const queryClient = useQueryClient();

    const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
    const [searchTerm, setSearchTerm] = useState('');

    // Review Modal State
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedReservation, setSelectedReservation] = useState<Reservation | null>(null);
    const [adminObservation, setAdminObservation] = useState('');

    // QR Modal State
    const [showQRModal, setShowQRModal] = useState(false);
    const [qrReservation, setQrReservation] = useState<Reservation | null>(null);

    const { data: reservations = [], isLoading: loading, error } = useQuery<Reservation[]>({
        queryKey: ['reservations', user?.role],
        queryFn: async () => {
            const endpoint = (user?.role === 'ADMIN' || user?.role === 'TECHNICIAN')
                ? '/reservations'
                : '/reservations/me';
            const res = await api.get(endpoint);
            return res.data;
        },
        enabled: !!user // Only run query when user is loaded
    });

    const statusMutation = useMutation({
        mutationFn: async ({ id, status, reason, adminObservation }: { id: number, status: string, reason?: string, adminObservation?: string }) => {
            await api.patch(`/reservations/${id}/status`, { status, rejectionReason: reason, adminObservation });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
            setShowReviewModal(false);
            setAdminObservation('');
            setSelectedReservation(null);
        },
        onError: (err) => {
            console.error(err);
            toast.error('Error updating status');
        }
    });

    const checkInMutation = useMutation({
        mutationFn: async (id: number) => {
            await api.post(`/reservations/${id}/checkin`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
            toast.success('Check-in exitoso');
        },
        onError: (error) => {
            console.error(error);
            toast.error('Error en check-in');
        }
    });

    const handleStatusUpdate = async (id: number, status: 'APPROVED' | 'REJECTED' | 'COMPLETED', reason?: string, adminObservation?: string) => {
        statusMutation.mutate({ id, status, reason, adminObservation });
    };

    const handleCheckIn = async (id: number) => {
        if (!confirm('¿Confirmar entrada del alumno?')) return;
        checkInMutation.mutate(id);
    };

    const openReviewModal = (reservation: Reservation) => {
        setSelectedReservation(reservation);
        setAdminObservation('');
        setShowReviewModal(true);
    };

    const openQRModal = (reservation: Reservation) => {
        setQrReservation(reservation);
        setShowQRModal(true);
    };

    const filteredReservations = reservations.filter((r) => {
        const matchesStatus = filterStatus === 'ALL' || r.status === filterStatus;
        const searchString = searchTerm.toLowerCase();
        const matchesSearch =
            (r.user?.fullName || '').toLowerCase().includes(searchString) ||
            (r.user?.email || '').toLowerCase().includes(searchString) ||
            (r.lab?.name || '').toLowerCase().includes(searchString) ||
            (r.course || '').toLowerCase().includes(searchString);
        return matchesStatus && matchesSearch;
    });

    if (loading) return <div className="p-8 text-center">Loading reservations...</div>;

    // Access is allowed for students too now (for My Reservations view logic merged if desired, but code above handles endpoint)
    // However, the original code had a restricted access block. I'll modify it to allow students if they are viewing their own page logic,
    // but here we are in /dashboard/reservations which seemed to be the management page.
    // If I want to reuse this page for students:
    // Ensure "user" check allows STUDENT.

    if (!user) return <div className="p-8 text-red-500">Please login</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    {user.role === 'STUDENT' ? 'Mis Reservas' : 'Gestión de Reservas'}
                </h1>
                {(user.role === 'ADMIN' || user.role === 'TECHNICIAN') && (
                    <Button onClick={() => router.push('/dashboard/reservations/calendar')} className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Ver Calendario
                    </Button>
                )}
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 bg-card p-4 rounded-lg shadow-sm border border-border">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Buscar por usuario, laboratorio o curso..."
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-card dark:text-gray-200 dark:border-gray-600"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilterStatus(status)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filterStatus === status
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700'
                                }`}
                        >
                            {status.charAt(0) + status.slice(1).toLowerCase()}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid gap-4">
                {filteredReservations.map((reservation) => (
                    <div
                        key={reservation.id}
                        className="bg-card p-5 rounded-lg shadow-sm border border-border hover:shadow-md transition-shadow"
                    >
                        <div className="flex flex-col md:flex-row justify-between gap-4">
                            <div className="flex-1 space-y-2">
                                <div className="flex items-center gap-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold
                        ${reservation.status === 'APPROVED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                            reservation.status === 'REJECTED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                reservation.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                                        {reservation.status}
                                    </span>
                                    {reservation.entryTime && (
                                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 flex items-center gap-1">
                                            <CheckCircle className="w-3 h-3" /> Check-in: {new Date(reservation.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    )}
                                    <span className="text-muted-foreground text-sm flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        {new Date(reservation.date).toLocaleDateString()} • {new Date(reservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(reservation.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>

                                <h3 className="font-semibold text-lg text-foreground">{reservation.lab.name}</h3>

                                <div className="grid md:grid-cols-2 gap-x-8 gap-y-1 text-sm text-muted-foreground">
                                    <p><span className="font-medium">Usuario:</span> {reservation.user?.fullName} ({reservation.user?.email})</p>
                                    <p><span className="font-medium">Curso:</span> {reservation.course}</p>
                                    <p><span className="font-medium">Docente:</span> {reservation.teacherName}</p>
                                    <p><span className="font-medium">Tema:</span> {reservation.practiceTopic}</p>
                                </div>

                                {reservation.rejectionReason && reservation.status === 'REJECTED' && (
                                    <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-md mt-2 text-sm text-red-700 dark:text-red-400 flex items-start gap-2">
                                        <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                                        <p><strong>Motivo de rechazo:</strong> {reservation.rejectionReason}</p>
                                    </div>
                                )}
                                {reservation.adminObservation && reservation.status !== 'REJECTED' && (
                                    <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md mt-2 text-sm text-blue-700 dark:text-blue-400 flex items-start gap-2">
                                        <ClipboardCheck className="w-4 h-4 mt-0.5 shrink-0" />
                                        <p><strong>Observación de admin:</strong> {reservation.adminObservation}</p>
                                    </div>
                                )}

                                <div className="flex gap-2 mt-2">
                                    {/* Actions for APPROVED reservations */}
                                    {reservation.status === 'APPROVED' && (
                                        <>
                                            <button
                                                onClick={() => openQRModal(reservation)}
                                                className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md flex items-center gap-2 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                                            >
                                                <QrCode className="w-4 h-4" />
                                                Ver QR
                                            </button>

                                            {(user.role === 'ADMIN' || user.role === 'TECHNICIAN') && !reservation.entryTime && (
                                                <button
                                                    onClick={() => handleCheckIn(reservation.id)}
                                                    className="text-sm bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-md flex items-center gap-2"
                                                >
                                                    <ScanLine className="w-4 h-4" />
                                                    Check-in
                                                </button>
                                            )}

                                            {(user.role === 'ADMIN' || user.role === 'TECHNICIAN') && (
                                                <button
                                                    onClick={() => router.push(`/dashboard/sheets/create/${reservation.id}`)}
                                                    className="text-sm text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium flex items-center gap-1"
                                                >
                                                    <ClipboardCheck className="w-4 h-4" />
                                                    Generar Ficha
                                                </button>
                                            )}

                                            {(user.role === 'ADMIN' || user.role === 'TECHNICIAN') && (
                                                <button
                                                    onClick={() => router.push(`/dashboard/reservations/${reservation.id}/affidavit`)}
                                                    className="text-sm text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 font-medium flex items-center gap-1"
                                                >
                                                    <FileSignature className="w-4 h-4" />
                                                    Declaraciones
                                                </button>
                                            )}

                                            {(user.role === 'ADMIN' || user.role === 'TECHNICIAN') && (
                                                <button
                                                    onClick={() => {
                                                        if (confirm('¿Finalizar reserva? Se descontarán los materiales del inventario.')) {
                                                            handleStatusUpdate(reservation.id, 'COMPLETED');
                                                        }
                                                    }}
                                                    className="text-sm bg-gray-800 hover:bg-black text-white px-3 py-1.5 rounded-md flex items-center gap-2 dark:bg-gray-600 dark:hover:bg-gray-500"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                    Finalizar
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>

                            {(user.role === 'ADMIN' || user.role === 'TECHNICIAN') && reservation.status === 'PENDING' && (
                                <div className="flex flex-col justify-center gap-2 min-w-[140px]">
                                    <button
                                        onClick={() => openReviewModal(reservation)}
                                        className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm"
                                    >
                                        <ClipboardCheck className="w-4 h-4" /> Revisar Reserva
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {filteredReservations.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground bg-card rounded-lg border border-border">
                        <p>No se encontraron reservas.</p>
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {showReviewModal && selectedReservation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm overflow-y-auto">
                    <div className="bg-card rounded-xl shadow-xl max-w-2xl w-full p-6 border border-border my-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-foreground">Detalles de la Reserva</h3>
                            <button onClick={() => setShowReviewModal(false)} className="text-muted-foreground hover:text-foreground">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-sm text-foreground border-b border-border pb-1 mb-2">Información General</h4>
                                    <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Laboratorio:</span> {selectedReservation.lab.name}</p>
                                    <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Fecha:</span> {new Date(selectedReservation.date).toLocaleDateString()} {new Date(selectedReservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(selectedReservation.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                                    <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Solicitante:</span> {selectedReservation.user.fullName}</p>
                                    <p className="text-sm text-muted-foreground"><span className="font-medium text-foreground">Curso:</span> {selectedReservation.course}</p>
                                </div>

                                <div>
                                    <h4 className="font-semibold text-sm text-foreground border-b border-border pb-1 mb-2">Integrantes Adicionales</h4>
                                    {Array.isArray(selectedReservation.groupMembers) && selectedReservation.groupMembers.length > 0 ? (
                                        <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-4">
                                            {selectedReservation.groupMembers.map((m: any, i: number) => (
                                                <li key={i}>{m.fullName} - {m.dni}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-muted-foreground italic">No hay integrantes adicionales</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h4 className="font-semibold text-sm text-foreground border-b border-border pb-1 mb-2">Recursos Solicitados</h4>
                                {selectedReservation.resources && selectedReservation.resources.length > 0 ? (
                                    <ul className="text-sm text-muted-foreground space-y-1 list-disc pl-4">
                                        {selectedReservation.resources.map((r: any, i: number) => (
                                            <li key={i}>{r.quantity}x {r.resource?.name || 'Recurso Desconocido'}</li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-muted-foreground italic">No se solicitaron recursos</p>
                                )}
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-sm font-semibold text-foreground border-b border-border pb-1 mb-2">Observación (Opcional para aprobar, obligatoria para rechazar)</label>
                            <textarea
                                className="w-full border rounded-lg p-3 h-24 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-background text-foreground border-border resize-none"
                                placeholder="Añade un comentario u observación (ej. todo está en orden, falta traer la guía, etc.)..."
                                value={adminObservation}
                                onChange={(e) => setAdminObservation(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-border">
                            <button
                                onClick={() => handleStatusUpdate(selectedReservation.id, 'REJECTED', adminObservation, adminObservation)}
                                disabled={!adminObservation.trim()}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                <XCircle className="w-4 h-4" /> Rechazar
                            </button>
                            <button
                                onClick={() => handleStatusUpdate(selectedReservation.id, 'APPROVED', undefined, adminObservation)}
                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center gap-2"
                            >
                                <CheckCircle className="w-4 h-4" /> Aprobar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* QR Modal */}
            {showQRModal && qrReservation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-card rounded-xl shadow-xl max-w-sm w-full p-6 border border-border relative">
                        <button
                            onClick={() => setShowQRModal(false)}
                            className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
                        >
                            <XCircle className="w-6 h-6" />
                        </button>
                        <h3 className="text-xl font-bold mb-6 text-center text-foreground">Código de Acceso</h3>
                        <div className="flex justify-center mb-6 bg-card p-4 rounded-lg">
                            <QRCode
                                value={JSON.stringify({
                                    id: qrReservation.id,
                                    user: qrReservation.user.email,
                                    lab: qrReservation.lab.name,
                                    date: qrReservation.date
                                })}
                                size={200}
                                level='H'
                            />
                        </div>
                        <div className="text-center space-y-2 text-sm text-muted-foreground">
                            <p className="font-semibold">{qrReservation.lab.name}</p>
                            <p>{new Date(qrReservation.date).toLocaleDateString()} • {new Date(qrReservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                            <p className="text-xs text-gray-400 mt-4">Muestra este código al técnico para ingresar.</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
