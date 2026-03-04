'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { FileSignature, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DashboardAffidavitsPage() {
    const { user } = useAuth();
    const [reservations, setReservations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetchReservations();
    }, []);

    const fetchReservations = async () => {
        try {
            const res = await api.get('/reservations/me');
            setReservations(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Cargando declaraciones juradas...</div>;

    const pendingAt = reservations.filter(r => !r.affidavit);
    const completedAt = reservations.filter(r => r.affidavit);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold">Declaraciones Juradas</h1>

            <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <Clock className="w-5 h-5 text-orange-500" />
                    Pendientes de Firma
                </h2>
                {pendingAt.length === 0 ? (
                    <p className="text-[var(--muted)] bg-[var(--card-bg)] p-10 rounded-2xl border border-dashed border-[var(--card-border)] text-center">
                        No tienes declaraciones juradas pendientes.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pendingAt.map(res => (
                            <div key={res.id} className="bg-[var(--card-bg)] p-5 rounded-2xl border border-[var(--card-border)] shadow-sm hover:shadow-md transition-all">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="text-[10px] font-bold text-orange-500 bg-orange-500/10 px-2 py-1 rounded uppercase tracking-wider">
                                        Requiere Firma
                                    </span>
                                    <Calendar className="w-4 h-4 text-[var(--muted)]" />
                                </div>
                                <h3 className="font-bold text-[var(--foreground)] text-lg mb-1">{res.lab.name}</h3>
                                <p className="text-sm text-[var(--muted)] mb-6">Práctica: {new Date(res.date).toLocaleDateString()}</p>
                                <Button
                                    onClick={() => router.push(`/dashboard/reservations/${res.id}/affidavit`)}
                                    className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl py-6"
                                >
                                    <FileSignature className="w-4 h-4 mr-2" />
                                    Firmar Ahora
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    Historial de Declaraciones
                </h2>
                <div className="bg-card rounded-2xl border border-border shadow-sm overflow-x-auto">
                    {completedAt.length === 0 ? (
                        <p className="p-10 text-muted-foreground text-center">No has firmado declaraciones recientemente.</p>
                    ) : (
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-muted/50 border-b border-border">
                                <tr>
                                    <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider text-[10px]">Laboratorio</th>
                                    <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider text-[10px]">Práctica</th>
                                    <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider text-[10px]">Solicitante</th>
                                    <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider text-[10px]">Estado</th>
                                    <th className="px-6 py-4 font-bold text-muted-foreground uppercase tracking-wider text-[10px] text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {completedAt.map(res => (
                                    <tr key={res.id} className="hover:bg-muted/30 transition-colors group">
                                        <td className="px-6 py-4">
                                            <p className="font-bold text-foreground">{res.lab.name}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-foreground font-medium">{res.course}</p>
                                            <p className="text-xs text-muted-foreground truncate max-w-[200px]">{res.practiceTopic}</p>
                                            <p className="text-xs text-muted-foreground mt-1">{new Date(res.date).toLocaleDateString()}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="text-foreground font-medium">{res.user?.fullName}</p>
                                            <p className="text-xs text-muted-foreground">{res.user?.email}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-emerald-600 dark:text-emerald-500 font-bold flex items-center gap-1.5 text-xs bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-full w-fit">
                                                <CheckCircle2 className="w-3.5 h-3.5" /> Firmada
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="outline" onClick={() => router.push(`/dashboard/reservations/${res.id}/affidavit`)} className="rounded-lg border-border hover:bg-muted font-medium">
                                                Ver Documento
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </section>
        </div>
    );
}
