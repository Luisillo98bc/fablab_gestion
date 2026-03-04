'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Eraser, ArrowLeft, CheckCircle2, AlertCircle, FileSignature } from 'lucide-react';
import clsx from 'clsx';

export default function GroupAffidavitPage() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const params = useParams();
    const reservationId = params.id;

    const [reservation, setReservation] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    // Group Signatures State
    const [signatures, setSignatures] = useState<Record<string, string>>({});
    const [activeSigner, setActiveSigner] = useState<{ name: string, isMain: boolean } | null>(null);

    // View/Print Config
    const [viewMode, setViewMode] = useState<'individual' | 'all'>('individual');
    const [selectedMember, setSelectedMember] = useState<string>('');
    const [existingAffidavit, setExistingAffidavit] = useState<any>(null);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            router.push('/login');
        } else if (reservationId) {
            loadAllData();
        }
    }, [user, loading, reservationId]);

    const loadAllData = async () => {
        try {
            // Fetch Reservation
            const res = await api.get(`/reservations/${reservationId}`);
            setReservation(res.data);
            setSelectedMember(res.data.user.fullName);

            // Fetch Affidavit
            try {
                const affRes = await api.get(`/affidavits/${reservationId}`);
                if (affRes.data) {
                    setExistingAffidavit(affRes.data);
                    setSignatures(JSON.parse(affRes.data.studentSignatures));
                }
            } catch (e) {
                // Not found, preload main signature
                if (user?.digitalSignature) {
                    setSignatures({ [user.fullName]: user.digitalSignature });
                }
            }
        } catch (err) {
            setError('Error cargando datos');
        }
    };

    const startSignatureCapture = (name: string, isMain: boolean) => {
        setActiveSigner({ name, isMain });
    };

    const startDrawing = (e: any) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';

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

    const saveSignature = () => {
        if (!canvasRef.current || !activeSigner) return;
        const signatureData = canvasRef.current.toDataURL('image/png');
        setSignatures(prev => ({ ...prev, [activeSigner.name]: signatureData }));
        setActiveSigner(null);
    };



    const handleSubmit = async () => {
        if (!reservation) return;
        const mainUserName = reservation.user?.fullName || user?.fullName;
        const requiredNames = [mainUserName, ...(reservation.groupMembers || []).map((m: any) => m.fullName)];
        const missing = requiredNames.filter(name => !signatures[name]);

        if (missing.length > 0) {
            setError(`Faltan firmas de: ${missing.join(', ')}`);
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/affidavits', {
                reservationId: Number(reservationId),
                content: JSON.stringify({ type: 'group', members: requiredNames }),
                studentSignatures: JSON.stringify(signatures)
            });

            alert('Declaración Jurada guardada.');
            window.location.reload();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al guardar');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || !reservation) return <div className="p-12 text-center text-lg">Cargando...</div>;

    const allMembers = [
        reservation.user,
        ...(reservation.groupMembers || []).map((m: any) => ({
            fullName: m.fullName,
            career: 'N/A',
            dni: m.dni,
            email: m.email
        }))
    ];

    const activeMemberData = allMembers.find(m => m.fullName === selectedMember) || allMembers[0];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 p-4 text-black">

            {/* Controls */}
            <div className="w-full max-w-[210mm] flex flex-col gap-4 mb-6 no-print">
                <div className="flex justify-between items-center">
                    <Button variant="outline" onClick={() => router.back()}>
                        <ArrowLeft className="w-4 h-4 mr-2" /> Volver
                    </Button>
                    <div className="flex gap-2">
                        {existingAffidavit ? (
                            <Button onClick={() => window.print()} className="bg-blue-600 text-white">
                                <FileSignature className="w-4 h-4 mr-2" /> Imprimir
                            </Button>
                        ) : (
                            <Button onClick={handleSubmit} disabled={submitting} className="bg-orange-600 text-white">
                                Finalizar y Guardar
                            </Button>
                        )}
                    </div>
                </div>

                <div className="bg-card p-4 rounded-xl shadow-sm border border-border flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
                        <button onClick={() => setViewMode('individual')} className={clsx("px-4 py-1.5 text-xs font-bold rounded-md transition-colors", viewMode === 'individual' ? "bg-white shadow-sm text-blue-600" : "text-gray-500")}>Individual</button>
                        {existingAffidavit && (
                            <button onClick={() => setViewMode('all')} className={clsx("px-4 py-1.5 text-xs font-bold rounded-md transition-colors", viewMode === 'all' ? "bg-white shadow-sm text-blue-600" : "text-gray-500")}>Imprimir Todos</button>
                        )}
                    </div>
                    {viewMode === 'individual' && allMembers.length > 1 && (
                        <select
                            value={selectedMember}
                            onChange={(e) => setSelectedMember(e.target.value)}
                            className="text-sm border rounded-lg p-2 max-w-[300px] w-full bg-background text-foreground"
                        >
                            {allMembers.map(m => <option key={m.fullName} value={m.fullName}>{m.fullName}</option>)}
                        </select>
                    )}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                        @media print {
                            @page { size: A4 portrait; margin: 0; }
                            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; background: white !important; }
                            .no-print { display: none !important; }
                            .print-break { page-break-after: always; }
                        }
                    `}} />

            {/* Paper rendering logic */}
            {viewMode === 'all' ? (
                <div className="bg-white text-black w-full max-w-[210mm] mx-auto flex flex-col print:shadow-none print:w-[210mm] print:m-0">
                    {/* We map in chunks of 2 (two members per A4 page) */}
                    {Array.from({ length: Math.ceil(allMembers.length / 2) }).map((_, pageIndex) => (
                        <div key={pageIndex} className="w-[210mm] h-[296mm] flex flex-col print:h-[296mm] print-break relative bg-white border border-gray-200 print:border-none shadow-xl print:shadow-none mb-8 print:mb-0 box-border overflow-hidden">
                            {/* Top Half (First Member) */}
                            {allMembers[pageIndex * 2] && (
                                <div className="h-[148mm] w-full py-4 px-16 md:py-6 border-b-2 border-dashed border-gray-300 flex flex-col justify-between box-border overflow-hidden">
                                    <AffidavitContent
                                        member={allMembers[pageIndex * 2]}
                                        reservation={reservation}
                                        existingAffidavit={existingAffidavit}
                                        signatures={signatures}
                                    />
                                </div>
                            )}
                            {/* Bottom Half (Second Member) */}
                            {allMembers[pageIndex * 2 + 1] && (
                                <div className="h-[148mm] w-full py-4 px-16 md:py-6 flex flex-col justify-between box-border overflow-hidden">
                                    <AffidavitContent
                                        member={allMembers[pageIndex * 2 + 1]}
                                        reservation={reservation}
                                        existingAffidavit={existingAffidavit}
                                        signatures={signatures}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-white text-black w-[210mm] min-h-[297mm] p-12 shadow-2xl flex flex-col font-sans relative border border-gray-200 print:shadow-none print:w-[210mm] print:h-[297mm] print:m-0 print:border-0 print:p-8">
                    <AffidavitContent
                        member={activeMemberData}
                        reservation={reservation}
                        existingAffidavit={existingAffidavit}
                        signatures={signatures}
                        fullPage
                        onSign={() => startSignatureCapture(activeMemberData.fullName, activeMemberData.fullName === allMembers[0].fullName)}
                    />
                </div>
            )}

            {activeSigner && (
                <div className="fixed inset-0 z-[100] bg-black/80 flex items-center justify-center p-6 no-print">
                    <div className="bg-card rounded-3xl p-10 w-full max-w-2xl shadow-2xl space-y-6">
                        <h3 className="text-2xl font-black">Firma de: <span className="text-blue-600">{activeSigner.name}</span></h3>
                        <div className="bg-gray-50 border-4 border-dashed rounded-2xl overflow-hidden h-72 relative">
                            <canvas ref={canvasRef} width={800} height={300} className="w-full h-full cursor-crosshair touch-none" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing} />
                            <button onClick={clearCanvas} className="absolute top-4 right-4 bg-card p-3 rounded-full shadow-xl"><Eraser className="w-6 h-6 text-red-600" /></button>
                        </div>
                        <div className="flex justify-end gap-4">
                            <Button variant="outline" onClick={() => setActiveSigner(null)}>CANCELAR</Button>
                            <Button onClick={saveSignature} className="bg-black text-white px-10">GUARDAR FIRMA</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Subcomponent to render exactly ONE student's affidavit content (Half A4 size or Full if specified)
function AffidavitContent({
    member,
    reservation,
    existingAffidavit,
    signatures,
    fullPage = false,
    onSign
}: {
    member: any,
    reservation: any,
    existingAffidavit: any,
    signatures: Record<string, string>,
    fullPage?: boolean,
    onSign?: () => void
}) {
    if (!member || !reservation) return null;

    return (
        <div className={clsx("flex flex-col h-full", fullPage ? "p-4" : "p-0")}>
            {/* Header Content */}
            <div className={clsx("flex flex-col items-center", fullPage ? "mb-10" : "mb-2")}>
                {/* Logo Section */}
                <div className={clsx("flex items-center justify-center w-full pb-2", fullPage ? "mb-6" : "mb-1")}>
                    <img
                        src="/logo_continental.png"
                        alt="Universidad Continental"
                        className={clsx("object-contain", fullPage ? "h-32" : "h-[88px]")}
                        onError={(e) => {
                            // Fallback to text if image fails to load (e.g., path incorrect)
                            e.currentTarget.style.display = 'none';
                            const fallback = document.createElement('div');
                            fallback.className = 'w-12 h-12 border-4 border-black flex items-center justify-center font-black text-2xl';
                            fallback.textContent = 'UC';
                            e.currentTarget.parentElement?.appendChild(fallback);
                        }}
                    />
                </div>

                {/* Titles & N° Block */}
                <div className="w-full flex justify-between items-start">
                    <div className="flex-1" />

                    <div className="text-center space-y-0 flex-1 relative right-12">
                        <h3 className={clsx("font-black uppercase", fullPage ? "text-lg" : "text-[12px] tracking-wide")}>LABORATORIOS Y TALLERES</h3>
                        <h3 className={clsx("font-black uppercase", fullPage ? "text-lg" : "text-[12px] tracking-wide")}>ÁREA DE INGENIERÍA</h3>
                        <h2 className={clsx("font-black uppercase inline-block mt-0", fullPage ? "text-3xl px-8" : "text-[16px] tracking-widest")}>DECLARACIÓN JURADA</h2>
                    </div>

                    <div className="flex-1 flex justify-end">
                        <div className={clsx("flex items-start", fullPage ? "mt-2" : "mt-0")}>
                            <span className="text-red-500 font-bold text-xs mr-2">N°</span>
                            <div className={clsx("border border-red-500", fullPage ? "w-32 h-8" : "w-24 h-5")} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Body Text */}
            <div className={clsx("leading-tight text-justify", fullPage ? "text-lg space-y-6" : "text-[11px] space-y-2")}>
                <p>
                    Yo <span className={clsx("border-b border-black font-semibold px-2 inline-block text-center", fullPage ? "min-w-[500px]" : "min-w-[420px]")}>{member.fullName}</span>, identificado
                    con N° de DNI <span className={clsx("border-b border-black font-semibold px-2 inline-block text-center", fullPage ? "min-w-[250px]" : "min-w-[150px]")}>{member.dni || '-'}</span>, estudiante de la Escuela Académica
                    Profesional de <span className={clsx("border-b border-black font-semibold px-2 inline-block text-center", fullPage ? "min-w-[380px]" : "min-w-[280px]")}>{reservation.user?.career || '-'}</span>
                    asignatura <span className={clsx("border-b border-black font-semibold px-2 inline-block text-center", fullPage ? "min-w-[450px]" : "min-w-[320px]")}>{reservation.course}</span>, NRC <span className={clsx("border-b border-black font-semibold px-2 inline-block text-center", fullPage ? "min-w-[150px]" : "min-w-[80px]")}>{reservation.nrc}</span>;
                    he recibido la inducción correspondiente y el Reglamento Interno de LABORATORIOS Y
                    TALLERES entregado en formato digital.
                </p>
                <p>Me comprometo en pleno a tomar conocimiento de su contenido y acatar fielmente
                    todas las disposiciones descritas en él; a utilizar adecuadamente los <span className="text-red-500 font-bold border-b border-red-500">EPP's</span> como
                    prevención de accidentes.</p>

                <div className={clsx("flex items-end font-semibold", fullPage ? "pt-6" : "pt-2")}>
                    FECHA: <div className={clsx("border-b border-black text-center font-bold px-4 flex-1 max-w-xs ml-2")}>
                        {new Date(existingAffidavit?.signedAt || new Date()).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </div>
                </div>
            </div>

            {/* Signatures & Footer Area */}
            <div className={clsx("flex justify-between items-end", fullPage ? "mt-20 pb-4" : "mt-10 pb-1")}>

                {/* User Area Tag */}
                <div className={clsx("text-red-500 font-bold mb-2", fullPage ? "text-sm" : "text-[10px]")}>ÁREA - USUARIO</div>

                {/* Student Signature Line */}
                <div className="flex flex-col items-center justify-end relative">
                    <div className={clsx("flex flex-col items-center justify-end", fullPage ? "min-h-[80px]" : "min-h-[40px]")}>
                        {signatures[member.fullName] ? (
                            <img src={signatures[member.fullName]} className={clsx(fullPage ? "max-h-20 mb-2" : "max-h-12 mb-1")} />
                        ) : (
                            !existingAffidavit && onSign && (
                                <Button onClick={onSign} className="bg-black hover:bg-gray-800 transition-colors text-white text-xs h-8 mb-2 px-6 rounded shadow-lg">
                                    FIRMAR AQUÍ
                                </Button>
                            )
                        )}
                    </div>
                    <div className={clsx("border-t border-black w-48 text-center pt-1 font-semibold text-gray-700 relative", fullPage ? "text-sm" : "text-[10px]")}>
                        Firma del Estudiante
                        {signatures[member.fullName] && !existingAffidavit && onSign && (
                            <button onClick={onSign} className="absolute -right-6 md:-right-12 top-0 text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 hover:bg-blue-100">
                                EDITAR
                            </button>
                        )}
                    </div>
                </div>

                {/* Fingerprint Box */}
                <div className="flex flex-col items-center justify-end">
                    <div className={clsx("border border-black text-gray-200 flex items-center justify-center mb-1", fullPage ? "w-20 h-28 text-xs" : "w-10 h-14 text-[8px]")}>
                    </div>
                    <div className={clsx("font-semibold text-gray-700", fullPage ? "text-sm" : "text-[10px]")}>
                        Huella Digital
                    </div>
                </div>

            </div>
        </div>
    );
}
