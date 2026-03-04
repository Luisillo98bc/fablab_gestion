'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, User, Save } from 'lucide-react';
import api from '@/services/api';

export default function EditUserPage() {
    const router = useRouter();
    const params = useParams();
    const { id } = params;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [labs, setLabs] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        fullName: '',
        dni: '',
        email: '',
        role: '',
        labId: '', // Select binding usually needs string/num
        password: '', // Only if changing
    });

    useEffect(() => {
        const loadData = async () => {
            try {
                const [labsRes, userRes] = await Promise.all([
                    api.get('/labs'),
                    api.get(`/users/${id}`)
                ]);
                setLabs(labsRes.data);

                const user = userRes.data;
                setFormData({
                    fullName: user.fullName || '',
                    dni: user.dni || '',
                    email: user.email || '',
                    role: user.role || 'STUDENT',
                    labId: user.lab?.id || '',
                    password: ''
                });
            } catch (err: any) {
                console.error(err);
                setError('Error loading user data');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            const payload: any = {
                fullName: formData.fullName,
                dni: formData.dni,
                email: formData.email,
                role: formData.role,
                labId: formData.labId || null
            };

            // Only send password if provided
            if (formData.password) {
                payload.newPassword = formData.password;
            }

            await api.patch(`/users/${id}`, payload);

            router.push('/dashboard/users');
            router.refresh();
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Error updating user');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-[#27272a] rounded-full transition-colors text-[var(--sidebar-text)]"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <h1 className="text-2xl font-bold text-[var(--foreground)]">Edit User</h1>
            </div>

            <div className="bg-[var(--card-bg)] border border-border dark:border-border rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-border dark:border-border bg-gray-50 dark:bg-[#1f1f1f]">
                    <h2 className="text-lg font-medium text-[var(--foreground)] flex items-center gap-2">
                        <User className="w-5 h-5 text-[var(--primary)]" />
                        Edit User Information
                    </h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">Full Name</label>
                            <input
                                type="text"
                                name="fullName"
                                required
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">ID Number (DNI/Code)</label>
                            <input
                                type="text"
                                name="dni"
                                required
                                value={formData.dni}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            >
                                <option value="TECHNICIAN">Technician</option>
                                <option value="ADMIN">Administrator</option>
                                <option value="STUDENT">Student</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">Assigned Laboratory</label>
                            <select
                                name="labId"
                                value={formData.labId}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                            >
                                <option value="">No Laboratory (Global/None)</option>
                                {labs.map((lab) => (
                                    <option key={lab.id} value={lab.id}>
                                        {lab.name} ({lab.code})
                                    </option>
                                ))}
                            </select>
                            <p className="text-xs text-[var(--muted)]">Assigning a lab allows this user to manage its inventory.</p>
                        </div>

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">New Password (Optional)</label>
                            <input
                                type="password"
                                name="password"
                                minLength={6}
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="Leave blank to keep current password"
                            />
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-6 py-2 text-sm font-medium text-[var(--sidebar-text)] hover:bg-gray-100 dark:hover:bg-[#27272a] rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors disabled:opacity-50"
                        >
                            <Save className="w-4 h-4" />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
