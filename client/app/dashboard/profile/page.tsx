'use client';

import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Save, Eraser, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ProfilePage() {
    const { user, refreshUser } = useAuth();
    const [isLoading, setIsLoading] = useState(false);
    const [dni, setDni] = useState('');
    const [career, setCareer] = useState('');
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasSignature, setHasSignature] = useState(false);

    const [activeTab, setActiveTab] = useState<'personal' | 'security'>('personal');
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        if (user) {
            setDni(user.dni || '');
            setCareer(user.career || '');
            if (user.digitalSignature) {
                loadSignature(user.digitalSignature);
            }
        }
    }, [user]);

    const loadSignature = (signatureUrl: string) => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = () => {
                ctx?.clearRect(0, 0, canvas.width, canvas.height);
                ctx?.drawImage(img, 0, 0);
                setHasSignature(true);
            };
            img.src = signatureUrl;
        }
    }

    const startDrawing = (e: any) => {
        if (activeTab !== 'personal') return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

        ctx.beginPath();
        ctx.moveTo(x, y);
        setIsDrawing(true);
    };

    const draw = (e: any) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const rect = canvas.getBoundingClientRect();
        const x = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
        const y = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

        ctx.lineTo(x, y);
        ctx.stroke();
        setHasSignature(true);
    };

    const stopDrawing = () => setIsDrawing(false);

    const clearSignature = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0, 0, canvas.width, canvas.height);
            setHasSignature(false);
        }
    };

    const handleSave = async () => {
        if (!user) return;

        // Password Verification
        if (activeTab === 'security') {
            if (passwords.newPassword && passwords.newPassword !== passwords.confirmPassword) {
                toast.error('Las nuevas contraseñas no coinciden');
                return;
            }
            if (!passwords.currentPassword) {
                toast.error('Debe ingresar su contraseña actual para realizar cambios de seguridad');
                return;
            }
        }

        setIsLoading(true);
        try {
            const payload: any = {};

            if (activeTab === 'personal') {
                payload.dni = dni;
                payload.career = career;
                if (canvasRef.current) {
                    payload.digitalSignature = canvasRef.current.toDataURL('image/png');
                }
            }

            if (activeTab === 'security') {
                payload.currentPassword = passwords.currentPassword;
                payload.newPassword = passwords.newPassword;
            }

            await api.patch(`/users/${user.id}`, payload);
            await refreshUser();
            toast.success('Perfil actualizado correctamente');

            if (activeTab === 'security') {
                setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
            }
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.message || 'Error al guardar el perfil');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold font-[outfit]">Mi Perfil</h1>

            <div className="flex gap-4 border-b border-border">
                <button
                    onClick={() => setActiveTab('personal')}
                    className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === 'personal' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-foreground'}`}
                >
                    Información Personal
                    {activeTab === 'personal' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400"></div>}
                </button>
                <button
                    onClick={() => setActiveTab('security')}
                    className={`pb-3 text-sm font-medium transition-colors relative ${activeTab === 'security' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 hover:text-foreground'}`}
                >
                    Seguridad
                    {activeTab === 'security' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 dark:bg-blue-400"></div>}
                </button>
            </div>

            <div className="bg-card p-6 rounded-2xl shadow-sm space-y-6 border border-gray-100 dark:border-zinc-800">
                {activeTab === 'personal' ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Nombre Completo</label>
                                <div className="p-3 bg-muted rounded-xl font-medium text-foreground">{user?.fullName}</div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Correo Electrónico</label>
                                <div className="p-3 bg-muted rounded-xl font-medium text-foreground">{user?.email}</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">DNI</label>
                                <input
                                    type="text"
                                    value={dni}
                                    onChange={(e) => setDni(e.target.value)}
                                    className="w-full p-3 border border-border rounded-xl bg-background text-foreground focus:ring-2 focus:ring-orange-500 outline-none transition-all placeholder:text-muted-foreground"
                                    placeholder="Ingrese su DNI"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">Escuela Académica</label>
                                <input
                                    type="text"
                                    value={career}
                                    onChange={(e) => setCareer(e.target.value)}
                                    className="w-full p-3 border border-border rounded-xl bg-background text-foreground focus:ring-2 focus:ring-orange-500 outline-none transition-all placeholder:text-muted-foreground"
                                    placeholder="Ej. Ingeniería de Sistemas"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="block text-sm font-medium text-foreground">Firma Digital</label>
                            <div className="relative bg-background border border-border rounded-2xl overflow-hidden touch-none">
                                <canvas
                                    ref={canvasRef}
                                    width={600}
                                    height={200}
                                    className="w-full h-48 cursor-crosshair bg-background"
                                    onMouseDown={startDrawing}
                                    onMouseMove={draw}
                                    onMouseUp={stopDrawing}
                                    onMouseLeave={stopDrawing}
                                    onTouchStart={startDrawing}
                                    onTouchMove={draw}
                                    onTouchEnd={stopDrawing}
                                />
                                <button
                                    onClick={clearSignature}
                                    className="absolute top-3 right-3 p-2 bg-gray-100 dark:bg-zinc-800 rounded-full hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
                                    title="Borrar Firma"
                                >
                                    <Eraser className="w-4 h-4 text-red-500" />
                                </button>
                            </div>
                            <p className="text-xs text-gray-400 italic">
                                * Dibuje su firma en el recuadro. Se guardará automáticamente para sus declaraciones juradas.
                            </p>
                        </div>
                    </>
                ) : (
                    <div className="space-y-6 max-w-lg">
                        <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl mb-6">
                            <h4 className="text-sm font-semibold text-yellow-800 dark:text-yellow-500 mb-1">Cambio de Contraseña</h4>
                            <p className="text-xs text-yellow-700 dark:text-yellow-400">
                                Para su seguridad, se requiere ingresar su contraseña actual antes de poder establecer una nueva.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">Contraseña Actual</label>
                            <input
                                type="password"
                                value={passwords.currentPassword}
                                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                                className="w-full p-3 border border-border rounded-xl bg-background text-foreground focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-muted-foreground"
                                placeholder="••••••••"
                            />
                        </div>

                        <hr className="border-gray-100 dark:border-zinc-800" />

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">Nueva Contraseña</label>
                            <input
                                type="password"
                                value={passwords.newPassword}
                                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                className="w-full p-3 border border-border rounded-xl bg-background text-foreground focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-muted-foreground"
                                placeholder="Nueva contraseña"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">Confirmar Nueva Contraseña</label>
                            <input
                                type="password"
                                value={passwords.confirmPassword}
                                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                className="w-full p-3 border border-border rounded-xl bg-background text-foreground focus:ring-2 focus:ring-blue-500 outline-none transition-all placeholder:text-muted-foreground"
                                placeholder="Confirme la nueva contraseña"
                            />
                        </div>
                    </div>
                )}

                <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-zinc-800">
                    <Button onClick={handleSave} disabled={isLoading} className="bg-orange-500 hover:bg-orange-600 text-white px-8 h-12 rounded-xl text-base font-semibold">
                        {isLoading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
                        Guardar Cambios
                    </Button>
                </div>
            </div>
        </div>
    );
}
