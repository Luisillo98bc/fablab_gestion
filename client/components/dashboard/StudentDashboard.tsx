import React, { useEffect, useState } from 'react';
import api from '../../services/api';

interface Reservation {
    id: number;
    lab: { name: string };
    date: string;
    startTime: string;
    endTime: string;
    status: string;
}

export default function StudentDashboard() {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const res = await api.get('/reservations/me');
            setReservations(res.data);
        } catch (error) {
            console.error("Error fetching reservations:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-card shadow-sm rounded-xl p-6 border border-border transition-colors">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-foreground">Panel de Estudiante</h2>
                <a href="/dashboard/reservations/create" className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg shadow hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring">
                    Nueva Reserva
                </a>
            </div>

            <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-4">Mis Reservas</h3>
                {loading ? (
                    <p className="text-muted-foreground">Cargando reservas...</p>
                ) : (
                    <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="min-w-full divide-y divide-border">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Lab</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Fecha</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Horario</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="bg-card divide-y divide-border">
                                {reservations.map((reservation) => (
                                    <tr key={reservation.id} className="hover:bg-muted/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{reservation.lab?.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                                            {new Date(reservation.date).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                                            {new Date(reservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -
                                            {new Date(reservation.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                            <span className={`px-2.5 py-0.5 inline-flex text-xs font-medium rounded-full 
                                                ${reservation.status === 'APPROVED' ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' :
                                                    reservation.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' :
                                                        'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'}`}>
                                                {reservation.status}
                                            </span>
                                            {reservation.status === 'PENDING' && (
                                                <a href={`/dashboard/reservations/${reservation.id}/affidavit`} className="text-primary hover:text-primary/80 text-xs font-semibold underline ml-2 transition-colors">
                                                    Firmar Declaración
                                                </a>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {reservations.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="px-6 py-12 text-center text-sm text-muted-foreground">
                                            No tienes reservas activas.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

