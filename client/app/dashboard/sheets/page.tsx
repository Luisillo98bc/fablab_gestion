'use client';

import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useRouter } from 'next/navigation';
import { FileText, Search, Calendar, User, Eye, ClipboardCheck, FileSignature } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ServiceSheet {
    id: number;
    reservation: {
        id: number;
        lab: { name: string };
        user: { fullName: string; email: string };
        date: string;
    };
    technician: { fullName: string };
    createdAt: string;
    resourcesReturned: boolean;
}

export default function ServiceSheetsPage() {
    const [sheets, setSheets] = useState<ServiceSheet[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const router = useRouter();

    useEffect(() => {
        fetchSheets();
    }, []);

    const fetchSheets = async () => {
        try {
            const res = await api.get('/service-sheets');
            setSheets(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredSheets = sheets.filter(sheet =>
        sheet.reservation.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sheet.technician.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sheet.reservation.lab.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <ClipboardCheck className="w-8 h-8 text-primary" />
                        Fichas de Atención
                    </h1>
                    <p className="text-muted-foreground">Historial de atenciones y devoluciones de laboratorio.</p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-64">
                    <input
                        type="text"
                        placeholder="Buscar por usuario, técnico..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-foreground focus:ring-2 focus:ring-primary outline-none"
                    />
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                </div>
            </div>

            {loading ? (
                <div className="text-center py-12">
                    <p className="text-muted-foreground">Cargando fichas...</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredSheets.length === 0 ? (
                        <div className="text-center py-12 bg-card rounded-xl border border-border dark:border-border">
                            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                            <p className="text-muted-foreground">No se encontraron fichas de atención.</p>
                        </div>
                    ) : (
                        filteredSheets.map((sheet) => (
                            <div key={sheet.id} className="bg-card p-5 rounded-xl shadow-sm border border-border dark:border-border hover:shadow-md transition-shadow">
                                <div className="flex flex-col md:flex-row justify-between gap-4">
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200">
                                                #{sheet.id} - Reserva #{sheet.reservation.id}
                                            </span>
                                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                                                <Calendar className="w-4 h-4" />
                                                {new Date(sheet.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <h3 className="font-semibold text-lg text-foreground">{sheet.reservation.lab.name}</h3>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                            <p className="text-muted-foreground flex items-center gap-2">
                                                <User className="w-4 h-4" />
                                                <span className="font-medium text-foreground">Estudiante:</span> {sheet.reservation.user.fullName}
                                            </p>
                                            <p className="text-muted-foreground flex items-center gap-2">
                                                <ClipboardCheck className="w-4 h-4" />
                                                <span className="font-medium text-foreground">Atendido por:</span> {sheet.technician.fullName}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-center gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => router.push(`/dashboard/sheets/${sheet.id}`)}
                                            className="w-full md:w-auto text-blue-600 hover:text-blue-700 border-blue-200 hover:bg-blue-50 dark:border-blue-900/50 dark:hover:bg-blue-900/20"
                                        >
                                            <Eye className="w-4 h-4 mr-2" />
                                            Ver Ficha de Atención
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => router.push(`/dashboard/reservations/${sheet.reservation.id}/affidavit`)}
                                            className="w-full md:w-auto text-orange-600 hover:text-orange-700 border-orange-200 hover:bg-orange-50 dark:border-orange-900/50 dark:hover:bg-orange-900/20"
                                        >
                                            <FileSignature className="w-4 h-4 mr-2" />
                                            Ver Declaraciones Juradas
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
