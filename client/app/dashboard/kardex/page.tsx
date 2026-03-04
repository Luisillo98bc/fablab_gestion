'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { ArrowLeft, ArrowRight, ArrowRightLeft, Calendar, Plus } from 'lucide-react';
import * as XLSX from 'xlsx';
import ManualTransactionModal from '../../../components/ManualTransactionModal';

interface Transaction {
    id: number;
    type: 'IN' | 'OUT' | 'ADJUSTMENT';
    quantity: number;
    balanceAfter: number;
    date: string;
    description: string;
    resource: {
        name: string;
        code?: string;
    };
    user: {
        fullName: string;
    };
    reservation?: {
        id: number;
        course: string;
    };
}

export default function KardexPage() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await api.get('/kardex');
            setTransactions(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTransactions = transactions.filter(t => {
        const matchText = t.resource.name.toLowerCase().includes(filter.toLowerCase()) ||
            t.description?.toLowerCase().includes(filter.toLowerCase()) ||
            t.user?.fullName.toLowerCase().includes(filter.toLowerCase());

        const tDate = new Date(t.date);
        const matchStart = startDate ? tDate >= new Date(startDate) : true;
        const matchEnd = endDate ? tDate <= new Date(endDate + 'T23:59:59') : true;

        return matchText && matchStart && matchEnd;
    });

    const exportToExcel = () => {
        const wb = XLSX.utils.book_new();
        const data = filteredTransactions.map(t => ({
            Fecha: new Date(t.date).toLocaleString(),
            Tipo: t.type === 'IN' ? 'ENTRADA' : t.type === 'OUT' ? 'SALIDA' : 'AJUSTE',
            Recurso: t.resource.name,
            Cantidad: t.quantity,
            'Saldo Final': t.balanceAfter,
            Usuario: t.user?.fullName || 'Sistema',
            Detalle: t.description || (t.reservation ? `Reserva #${t.reservation.id} - ${t.reservation.course}` : '')
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        XLSX.utils.book_append_sheet(wb, ws, "Kardex");
        XLSX.writeFile(wb, "Reporte_Kardex.xlsx");
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'IN': return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
            case 'OUT': return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
            default: return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'IN': return <ArrowRight className="w-4 h-4" />;
            case 'OUT': return <ArrowLeft className="w-4 h-4" />;
            default: return <ArrowRightLeft className="w-4 h-4" />;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Kardex de Movimientos</h1>
                    <p className="text-muted-foreground text-sm">Historial de entradas, salidas y ajustes de inventario.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" /> Registrar Movimiento
                    </button>
                    <button
                        onClick={exportToExcel}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <Calendar className="w-4 h-4" /> Exportar a Excel
                    </button>
                </div>
            </div>

            <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                <div className="p-4 border-b border-border flex flex-col md:flex-row gap-4 items-end">
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Buscar</label>
                        <input
                            type="text"
                            placeholder="Buscar por recurso, usuario o detalle..."
                            className="w-full px-4 py-2 rounded-lg border border-input dark:border-[#444] dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Fecha Inicio</label>
                        <input
                            type="date"
                            className="w-full px-4 py-2 rounded-lg border border-input dark:border-[#444] dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-muted-foreground mb-1 uppercase">Fecha Fin</label>
                        <input
                            type="date"
                            className="w-full px-4 py-2 rounded-lg border border-input dark:border-[#444] dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase bg-muted dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Fecha</th>
                                <th className="px-6 py-3">Tipo</th>
                                <th className="px-6 py-3">Recurso</th>
                                <th className="px-6 py-3 text-right">Cantidad</th>
                                <th className="px-6 py-3 text-right">Saldo</th>
                                <th className="px-6 py-3">Usuario</th>
                                <th className="px-6 py-3">Detalle</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-[#333]">
                            {loading ? (
                                <tr><td colSpan={7} className="text-center py-8">Cargando historial...</td></tr>
                            ) : filteredTransactions.length === 0 ? (
                                <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">No hay movimientos registrados.</td></tr>
                            ) : filteredTransactions.map((t) => (
                                <tr key={t.id} className="bg-card hover:bg-gray-50 dark:hover:bg-[#262626]">
                                    <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                                        {new Date(t.date).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(t.type)}`}>
                                            {getTypeIcon(t.type)}
                                            {t.type === 'IN' ? 'ENTRADA' : t.type === 'OUT' ? 'SALIDA' : 'AJUSTE'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-foreground">
                                        {t.resource.name}
                                    </td>
                                    <td className="px-6 py-4 text-right font-mono font-medium text-gray-900 dark:text-gray-100">
                                        {t.quantity > 0 && t.type === 'IN' ? '+' : t.type === 'OUT' ? '-' : ''}{t.quantity}
                                    </td>
                                    <td className="px-6 py-4 text-right font-mono text-muted-foreground">
                                        {t.balanceAfter}
                                    </td>
                                    <td className="px-6 py-4 text-muted-foreground">
                                        {t.user?.fullName || 'Sistema'}
                                    </td>
                                    <td className="px-6 py-4 text-muted-foreground max-w-xs truncate" title={t.description || ''}>
                                        {t.description || (t.reservation ? `Reserva #${t.reservation.id}` : '-')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <ManualTransactionModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={fetchHistory}
            />
        </div>
    );
}
