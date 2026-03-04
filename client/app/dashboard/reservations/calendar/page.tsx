'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Calendar from '@/components/Calendar';
import api from '@/services/api';
import { useRouter } from 'next/navigation';

export default function ReservationsCalendarPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAll, setShowAll] = useState(false);

    useEffect(() => {
        if (user && (user.role === 'ADMIN' || user.role === 'TECHNICIAN')) {
            fetchReservations();
        }
    }, [user]);

    const fetchReservations = async () => {
        try {
            const res = await api.get('/reservations');
            const data = res.data.map((r: any) => ({
                id: r.id,
                title: `${r.lab.name} - ${r.course}`,
                start: r.startTime,
                end: r.endTime,
                backgroundColor: getEventColor(r.status),
                borderColor: getEventColor(r.status),
                extendedProps: {
                    user: r.user.fullName,
                    status: r.status
                }
            }));
            setEvents(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filteredEvents = showAll
        ? events
        : events.filter((e: any) => e.extendedProps.status === 'APPROVED' || e.extendedProps.status === 'COMPLETED');


    const getEventColor = (status: string) => {
        switch (status) {
            case 'APPROVED': return '#16a34a'; // green-600
            case 'REJECTED': return '#dc2626'; // red-600
            case 'PENDING': return '#ca8a04'; // yellow-600
            case 'COMPLETED': return '#2563eb'; // blue-600
            default: return '#6b7280'; // gray-500
        }
    };

    const handleEventClick = (info: any) => {
        // Navigate to details or open modal
        // For now, let's just show an alert or something simple, or navigate to detail page if we had one
        // Using existing reservations page logic, we might not have a dedicated detail page for every reservation view
        // But we can implement a simple alert for now
        alert(`Reservation for ${info.event.title}\nUser: ${info.event.extendedProps.user}\nStatus: ${info.event.extendedProps.status}`);
    };

    if (loading) return <div className="p-8">Loading calendar...</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Reservations Calendar</h1>
                <button
                    onClick={() => router.push('/dashboard/reservations')}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                >
                    List View
                </button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4 mb-4">
                <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                    <input
                        type="checkbox"
                        checked={showAll}
                        onChange={(e) => setShowAll(e.target.checked)}
                        className="rounded border-input text-blue-600 focus:ring-blue-500"
                    />
                    Mostrar Pendientes/Rechazados
                </label>
            </div>

            <div className="mb-4 flex gap-4 text-sm">
                {showAll && <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-600"></div> Pending</div>}
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-green-600"></div> Approved</div>
                {showAll && <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-red-600"></div> Rejected</div>}
                <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-600"></div> Completed</div>
            </div>

            <Calendar events={filteredEvents} onEventClick={handleEventClick} />
        </div>
    );
}
