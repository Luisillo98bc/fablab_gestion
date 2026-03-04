'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Printer, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function ServiceSheetDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const [sheet, setSheet] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { user } = useAuth();

    const id = params?.id;

    useEffect(() => {
        if (id) {
            fetchSheet(id as string);
        }
    }, [id]);

    const fetchSheet = async (sheetId: string) => {
        try {
            const res = await api.get(`/service-sheets/${sheetId}`);
            setSheet(res.data);
        } catch (error: any) {
            console.error('Error fetching sheet:', error);
            setError(error.response?.data?.message || 'Error al cargar la ficha');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-12 text-center text-lg text-muted-foreground">Cargando ficha de atención...</div>;

    if (error) {
        return (
            <div className="p-8 text-center">
                <div className="text-red-500 text-xl font-bold mb-4">{error}</div>
                <Button onClick={() => router.back()}>Volver</Button>
            </div>
        );
    }

    if (!sheet || !sheet.reservation) {
        return <div className="p-8 text-center text-red-500">Datos de ficha incompletos.</div>;
    }

    const { reservation } = sheet;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-[#0c0a09] p-6 text-black print:bg-white print:p-0 print:m-0 print:min-h-0">
            <style dangerouslySetInnerHTML={{
                __html: `
                @media print {
                    @page { size: landscape; margin: 0; }
                    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; }
                    .no-print { display: none !important; }
                }
            `}} />

            {/* Toolbar */}
            <div className="flex justify-between items-center mb-8 max-w-[297mm] mx-auto no-print">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-gray-600 hover:text-foreground dark:hover:text-gray-100"
                >
                    <ArrowLeft className="w-5 h-5 mr-1" />
                    Volver
                </button>
                <Button onClick={() => window.print()} className="bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white">
                    <Printer className="w-5 h-5 mr-2" />
                    Imprimir (Horizontal)
                </Button>
            </div>

            <div className="w-full overflow-x-auto pb-8 print:pb-0 print:overflow-visible">
                {/* A4 Landscape Paper Layout (Approx 297mm x 210mm) */}
                <div className="bg-white text-black shadow-lg w-[297mm] h-[210mm] min-w-[297mm] mx-auto p-8 flex flex-col relative print:shadow-none print:w-[297mm] print:h-[210mm] print:p-8 print:m-0 print:border-0 border border-gray-200 shrink-0">

                    {/* Header - Full Width */}
                    <div className="flex items-start justify-between border-b-2 border-black pb-2 mb-4">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 border-2 border-black flex items-center justify-center font-bold text-2xl rounded-lg">UC</div>
                            <div>
                                <h2 className="text-sm font-bold uppercase tracking-wide">Universidad Continental</h2>
                                <h3 className="text-xs font-bold uppercase mt-1">Laboratorios y Talleres<br />Área de Ingeniería</h3>
                            </div>
                        </div>
                        <div className="text-center">
                            <h1 className="text-sm font-bold uppercase border border-black px-6 py-2 mb-1">
                                Ficha de Atención de Recursos de Laboratorios y Talleres
                            </h1>
                            <h2 className="text-xs font-bold uppercase">{reservation.lab?.name || 'LABORATORIO DE REDES Y SOFTWARE AVANZADO'}</h2>
                        </div>
                    </div>

                    {/* Main Content - Two Columns */}
                    <div className="flex flex-1 gap-6">

                        {/* LEFT COLUMN (50%) */}
                        <div className="w-1/2 flex flex-col">

                            {/* Course Info & Stamp Box */}
                            <div className="flex gap-2 mb-3">
                                <div className="flex-1 text-[10px] space-y-2 pt-1">
                                    <div className="flex items-end">
                                        <span className="font-bold w-20">ASIGNATURA:</span>
                                        <span className="flex-1 border-b border-black border-dotted px-1 h-4">{reservation.course || ''}</span>
                                    </div>
                                    <div className="flex items-end">
                                        <span className="font-bold w-20">DOCENTE:</span>
                                        <span className="flex-1 border-b border-black border-dotted px-1 h-4">{reservation.teacherName || ''}</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="flex items-end flex-1">
                                            <span className="font-bold w-20">PRÁCTICA:</span>
                                            <span className="flex-1 border-b border-black border-dotted px-1 h-4">{reservation.practiceTopic || ''}</span>
                                        </div>
                                        <div className="flex items-end w-24">
                                            <span className="font-bold w-8">NRC:</span>
                                            <span className="flex-1 border-b border-black border-dotted px-1 h-4">{reservation.nrc || ''}</span>
                                        </div>
                                    </div>
                                </div>
                                {/* Teacher Stamp Box */}
                                <div className="w-24 h-24 border-2 border-black rounded-xl flex flex-col items-center justify-end pb-2 shrink-0 relative">
                                    <span className="text-[9px] font-bold text-center leading-tight">FIRMA Y SELLO<br />DOCENTE</span>
                                </div>
                            </div>

                            {/* Compromiso */}
                            <div className="text-[9px] text-justify mb-3 leading-tight">
                                <p className="font-bold underline mb-1">COMPROMISO DEL GRUPO</p>
                                <p className="mb-0.5">Nosotros los solicitantes:</p>
                                <ul className="list-disc pl-4 space-y-0.5">
                                    <li>Nos responsabilizamos solidariamente por algún deterioro o pérdida que pueda presentarse bajo nuestra custodia, en los recursos que en la fecha nos facilita.</li>
                                    <li>Asimismo devolverlos limpios y en las mismas condiciones que se nos fueron entregados.</li>
                                    <li>Ser sancionados, sin sacar recursos; por la devolución tardía o fuera del horario establecido.</li>
                                    <li>Reportar los accidentes o incidentes que suceda con los recursos asignados (equipos, herramientas, ambientes, etc.)</li>
                                </ul>
                                <p className="font-bold italic mt-1">Caso contrario que se aplique el reglamento interno del área.</p>
                            </div>

                            {/* Resources Table (8 Rows) */}
                            <div className="flex-1">
                                <table className="w-full text-[9px] border-collapse border border-black">
                                    <thead>
                                        <tr className="bg-card">
                                            <th className="border border-black p-0.5 w-8 h-6">ITEM</th>
                                            <th className="border border-black p-0.5 w-10">CANT.</th>
                                            <th className="border border-black p-0.5">RECURSOS</th>
                                            <th className="border border-black p-0.5 w-24">OBSERVACIONES</th>
                                            <th className="border border-black p-0.5 w-6">E</th>
                                            <th className="border border-black p-0.5 w-6">D</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Must be exactly 8 rows as per image */}
                                        {Array(8).fill(null).map((_, idx) => {
                                            const res = reservation.resources?.[idx];
                                            return (
                                                <tr key={idx} className="h-6">
                                                    <td className="border border-black text-center font-bold">{idx + 1}</td>
                                                    <td className="border border-black text-center">{res?.quantity || ''}</td>
                                                    <td className="border border-black px-1 truncate">{res?.resource?.name || ''}</td>
                                                    <td className="border border-black px-1 text-center font-bold">{res ? '-' : ''}</td>
                                                    {/* E = Entregado (Always X if exists), D = Devuelto (Sheet status) */}
                                                    <td className="border border-black text-center">{res ? 'X' : ''}</td>
                                                    <td className="border border-black text-center">{res && sheet.resourcesReturned ? 'X' : ''}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Signatures Left Footer */}
                            <div className="mt-4 flex justify-between text-[10px] items-end px-4">
                                <div className="text-center w-40">
                                    <span className="block font-bold">ENTREGADO POR:</span>
                                    <div className="border-t border-black border-dotted mt-1 pt-1 min-h-[40px] flex items-center justify-center">
                                        {sheet.technicianSignature && sheet.technicianSignature.startsWith('data:image') && (
                                            <img src={sheet.technicianSignature} className="max-h-12 object-contain" alt="Firma Técnico" />
                                        )}
                                    </div>
                                    <div className="uppercase text-[8px]">{sheet.technician?.fullName}</div>
                                </div>
                                <div className="text-center w-40">
                                    <span className="block font-bold">RECIBIDO POR:</span>
                                    <div className="border-t border-black border-dotted mt-1 pt-1 min-h-[40px] flex items-center justify-center">
                                        {sheet.studentSignature && sheet.studentSignature.startsWith('data:image') && (
                                            <img src={sheet.studentSignature} className="max-h-12 object-contain" alt="Firma Estudiante" />
                                        )}
                                    </div>
                                    <div className="uppercase text-[8px]">{reservation.user?.fullName}</div>
                                </div>
                            </div>

                            {/* V°B° Footer */}
                            <div className="mt-8 text-center text-[10px]">
                                <span className="font-bold">V°B° Técnico LyT</span>
                            </div>
                        </div>

                        {/* RIGHT COLUMN (50%) */}
                        <div className="w-1/2 flex flex-col">

                            {/* Responsable Box */}
                            <div className="border border-black mb-3">
                                <div className="text-center font-bold text-[10px] border-b border-black py-0.5">RESPONSABLE DEL GRUPO</div>
                                <div className="flex h-16 text-[10px]">
                                    <div className="flex-[2] border-r border-black p-1 flex flex-col justify-center">
                                        <div className="font-bold text-[8px] mb-1">APELLIDOS Y NOMBRES</div>
                                        <div className="uppercase text-center">{reservation.user?.fullName}</div>
                                    </div>
                                    <div className="flex-[1] border-r border-black flex flex-col">
                                        <div className="flex-1 border-b border-black p-0.5 flex flex-col justify-center">
                                            <span className="font-bold text-[8px] text-center">CÓD. MATRICULA</span>
                                            <span className="text-center">-</span>
                                        </div>
                                        <div className="flex-1 p-0.5 flex flex-col justify-center">
                                            <span className="font-bold text-[8px] text-center">DNI:</span>
                                            <span className="text-center">{reservation.user?.dni}</span>
                                        </div>
                                    </div>
                                    <div className="flex-[1.5] flex flex-col items-center justify-center p-1 relative">
                                        {sheet.studentSignature && sheet.studentSignature.startsWith('data:image') && (
                                            <img src={sheet.studentSignature} className="max-h-12 object-contain" alt="Firma" />
                                        )}
                                        <span className="font-bold text-[8px] absolute bottom-1">FIRMA</span>
                                    </div>
                                </div>
                            </div>

                            {/* Integrantes Table (10 Rows) */}
                            <div className="flex-1 mb-3">
                                <table className="w-full text-[9px] border-collapse border border-black">
                                    <thead>
                                        <tr className="bg-card">
                                            <th className="border border-black p-0.5 text-center font-bold h-5" colSpan={4}>INTEGRANTES DEL GRUPO</th>
                                        </tr>
                                        <tr className="bg-card">
                                            <th className="border border-black p-0.5 w-8 h-5">N°</th>
                                            <th className="border border-black p-0.5">APELLIDOS Y NOMBRES</th>
                                            <th className="border border-black p-0.5 w-20 leading-none">COD. MATRICULA<br />/ DNI</th>
                                            <th className="border border-black p-0.5 w-20">FIRMA</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {/* Must be exactly 10 rows as per image */}
                                        {Array(10).fill(null).map((_, idx) => {
                                            const member = reservation.groupMembers?.[idx];
                                            const name = typeof member === 'object' && member !== null ? member.fullName : '';
                                            const dni = typeof member === 'object' && member !== null ? member.dni : '';

                                            // The backend stores member signatures under reservation.groupMembers and the signature inside the member object or affidavit table. 
                                            // Since we're parsing directly, we'll try to get it from groupMembers signature.
                                            // Assuming full implementation saved signatures in affidavit model linking to each member, 
                                            // but if they are nested here we render them. For now, we render the signed name or an image if available.
                                            const memberSignatureData = (reservation as any).signatures?.[name];

                                            return (
                                                <tr key={idx} className="h-[22px]">
                                                    <td className="border border-black text-center font-bold">{idx + 1}</td>
                                                    <td className="border border-black px-1 uppercase">{name}</td>
                                                    <td className="border border-black text-center">{dni}</td>
                                                    <td className="border border-black relative text-center">
                                                        {memberSignatureData && memberSignatureData.startsWith('data:image') && (
                                                            <div className="absolute inset-0 flex items-center justify-center p-0.5">
                                                                <img src={memberSignatureData} className="max-h-5 object-contain" alt="Firma" />
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {/* Date/Time Grid */}
                            <div className="border-2 border-black flex mb-3 text-[10px] h-10">
                                <div className="flex-1 border-r border-black flex flex-col justify-center text-center">
                                    <span className="font-bold text-[9px]">FECHA</span>
                                    <div>{reservation.date ? new Date(reservation.date).toLocaleDateString() : ''}</div>
                                </div>
                                <div className="flex-1 border-r border-black flex flex-col justify-center text-center">
                                    <span className="font-bold text-[9px]">HORA DE INICIO</span>
                                    <div>{reservation.startTime ? new Date(reservation.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                                </div>
                                <div className="flex-1 flex flex-col justify-center text-center">
                                    <span className="font-bold text-[9px]">HORA DE TÉRMINO</span>
                                    <div>{reservation.endTime ? new Date(reservation.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                                </div>
                            </div>

                            {/* Importante */}
                            <div className="text-[9px] italic mb-3">
                                <span className="font-bold not-italic">IMPORTANTE</span>
                                <ul className="list-none pl-0 mt-0.5 space-y-0.5">
                                    <li>- La atención se realizará con todos los DNI y/o carnet de los integrantes del grupo.</li>
                                    <li>- No se admite borrones, ni correcciones y/o ficha arrugada.</li>
                                </ul>
                            </div>

                            {/* Observations Box */}
                            <div className="mt-3">
                                <div className="font-bold text-[10px] mb-0.5 mt-2">OBSERVACIONES:</div>
                                <div className="border border-black w-full min-h-[40px] text-[10px]">
                                    <div className="border-b border-black border-dotted h-5 w-full mt-1"></div>
                                    <div className="h-5 w-full mt-1"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
