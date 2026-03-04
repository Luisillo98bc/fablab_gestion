'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { Button } from '../../../components/ui/Button';
import { Download, FileText, Calendar } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#64748b'];

interface Cycle {
    id: number;
    name: string;
    startDate: string;
    endDate: string;
    status: 'ACTIVE' | 'INACTIVE';
}

export default function ReportsPage() {
    const { user } = useAuth();
    const [cycles, setCycles] = useState<Cycle[]>([]);
    const [selectedCycleId, setSelectedCycleId] = useState<number | null>(null);
    const [reportData, setReportData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCycles();
    }, []);

    const fetchCycles = async () => {
        try {
            const res = await api.get('/cycles');
            setCycles(res.data);
            if (res.data.length > 0) {
                // Default to active cycle if exists
                const active = res.data.find((c: any) => c.status === 'ACTIVE');
                setSelectedCycleId(active ? active.id : res.data[0].id);
            }
        } catch (error) {
            console.error('Error fetching cycles', error);
        }
    };

    const generateReport = async () => {
        if (!selectedCycleId) return;
        setLoading(true);
        try {
            const res = await api.get(`/reports/cycle/${selectedCycleId}`);
            setReportData(res.data);
        } catch (error) {
            console.error('Error generating report', error);
            alert('Error al generar el reporte.');
        } finally {
            setLoading(false);
        }
    };

    const exportToExcel = () => {
        if (!reportData) return;

        const wb = XLSX.utils.book_new();

        // Summary Sheet
        const summaryData = [
            ['Reporte de Cierre de Ciclo', reportData.cycle],
            ['Periodo', reportData.period],
            ['Total Reservas', reportData.totalReservations],
            ['Total Estudiantes Atendidos', reportData.totalStudentsServed],
            ['Total Horas de Uso', reportData.totalHoursOfUse],
        ];
        const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen");

        // Reservations Sheet
        const wsReservations = XLSX.utils.json_to_sheet(reportData.reservationsList);
        XLSX.utils.book_append_sheet(wb, wsReservations, "Detalle Reservas");

        XLSX.writeFile(wb, `Reporte_Ciclo_${reportData.cycle}.xlsx`);
    };

    const createPDFDoc = () => {
        if (!reportData) return null;

        const doc = new jsPDF();

        doc.setFontSize(20);
        doc.text('Reporte Académico - Fab Lab', 14, 22);

        doc.setFontSize(12);
        doc.text(`Ciclo: ${reportData.cycle}`, 14, 32);
        doc.text(`Periodo: ${reportData.period}`, 14, 38);

        doc.text(`Total Reservas: ${reportData.totalReservations}`, 14, 50);
        doc.text(`Estudiantes Atendidos: ${reportData.totalStudentsServed}`, 14, 56);
        doc.text(`Horas Totales de Uso: ${reportData.totalHoursOfUse}`, 14, 62);

        // Lab Usage Breakdown
        doc.text('Uso por Laboratorio (Horas):', 14, 75);
        let y = 82;
        Object.entries(reportData.labUsageHours).forEach(([lab, hours]: [string, any]) => {
            doc.text(`- ${lab}: ${hours.toFixed(2)} hrs`, 20, y);
            y += 6;
        });

        // Reservations Table
        doc.addPage();
        doc.text('Detalle de Prácticas', 14, 20);

        const tableColumn = ["Fecha", "Laboratorio", "Usuario", "Curso", "Horas"];
        const tableRows = reportData.reservationsList.map((r: any) => [
            new Date(r.date).toLocaleDateString(),
            r.lab,
            r.user,
            r.course,
            r.hours
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 25,
        });

        return doc;
    };

    const downloadPDF = () => {
        const doc = createPDFDoc();
        if (doc) {
            doc.save(`Reporte_Ciclo_${reportData.cycle}.pdf`);
        }
    };

    const printPDF = () => {
        const doc = createPDFDoc();
        if (doc) {
            doc.autoPrint();
            window.open(doc.output('bloburl'), '_blank');
        }
    };

    if (!user || (user.role !== 'ADMIN' && user.role !== 'TECHNICIAN')) {
        return <div className="p-8 text-red-500">Acceso Restringido</div>;
    }

    const labUsageData = reportData ? Object.entries(reportData.labUsageHours).map(([name, hours]) => ({ name, hours: Number((hours as number).toFixed(2)) })) : [];

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Reportes Académicos</h1>

            <div className="bg-card p-6 rounded-xl shadow-sm border border-border mb-8">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                    <div className="w-full md:w-1/3">
                        <label className="block text-sm font-medium text-foreground mb-2">
                            Seleccionar Ciclo Académico
                        </label>
                        <select
                            className="w-full p-2.5 border rounded-lg bg-muted dark:border-gray-600 dark:text-white"
                            value={selectedCycleId || ''}
                            onChange={(e) => setSelectedCycleId(Number(e.target.value))}
                        >
                            {cycles.map(c => (
                                <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
                            ))}
                        </select>
                    </div>
                    <Button
                        onClick={generateReport}
                        disabled={!selectedCycleId || loading}
                        className="bg-blue-600 hover:bg-blue-700"
                    >
                        {loading ? 'Generando...' : 'Generar Reporte'}
                    </Button>
                </div>
            </div>

            {reportData && (
                <div className="space-y-6 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-800">
                            <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Total Reservas</h3>
                            <p className="text-3xl font-bold text-blue-700 dark:text-blue-400 mt-2">{reportData.totalReservations}</p>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-xl border border-purple-100 dark:border-purple-800">
                            <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Estudiantes</h3>
                            <p className="text-3xl font-bold text-purple-700 dark:text-purple-400 mt-2">{reportData.totalStudentsServed}</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-xl border border-green-100 dark:border-green-800">
                            <h3 className="text-muted-foreground text-sm font-medium uppercase tracking-wider">Horas de Uso</h3>
                            <p className="text-3xl font-bold text-green-700 dark:text-green-400 mt-2">{reportData.totalHoursOfUse}</p>
                        </div>
                    </div>

                    {/* CHARTS SECTION */}
                    {labUsageData.length > 0 && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Bar Chart */}
                            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                                <h3 className="text-lg font-bold mb-6">Horas de Uso por Laboratorio</h3>
                                <div className="h-80 w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={labUsageData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                                            <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                                            <RechartsTooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Bar dataKey="hours" name="Horas" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={60} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            {/* Pie Chart */}
                            <div className="bg-card p-6 rounded-xl shadow-sm border border-border flex flex-col items-center">
                                <h3 className="text-lg font-bold w-full text-left mb-2">Distribución de Uso</h3>
                                <div className="h-80 w-full flex items-center justify-center">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={labUsageData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="hours"
                                            >
                                                {labUsageData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <FileText className="w-5 h-5 text-muted-foreground" />
                            Vista Previa del Reporte
                        </h3>

                        <div className="flex gap-4 mb-6">
                            <Button onClick={exportToExcel} variant="secondary" className="flex items-center gap-2">
                                <Download className="w-4 h-4" /> Exportar Excel
                            </Button>
                            <Button onClick={downloadPDF} variant="secondary" className="flex items-center gap-2">
                                <Download className="w-4 h-4" /> Descargar PDF
                            </Button>
                            <Button onClick={printPDF} variant="secondary" className="flex items-center gap-2">
                                <FileText className="w-4 h-4" /> Imprimir
                            </Button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Fecha</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Lab</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Usuario</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Horas</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-800">
                                    {reportData.reservationsList.slice(0, 10).map((r: any, i: number) => (
                                        <tr key={i}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{new Date(r.date).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{r.lab}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{r.user}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">{r.hours}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {reportData.reservationsList.length > 10 && (
                                <p className="text-center text-sm text-muted-foreground mt-4">Showing 10 of {reportData.reservationsList.length} records...</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
