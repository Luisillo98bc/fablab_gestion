'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus, Save } from 'lucide-react';
import api from '@/services/api';

export default function CreateUserPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        fullName: '',
        dni: '', // DNI/Code
        email: '',
        password: '',
        role: 'TECHNICIAN', // Default to Technician
        labId: '', // Added labId
    });

    const [labs, setLabs] = useState<any[]>([]);

    useEffect(() => {
        fetchLabs();
    }, []);

    const fetchLabs = async () => {
        try {
            const res = await api.get('/labs');
            setLabs(res.data);
        } catch (error) {
            console.error('Error fetching labs', error);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/users', formData);
            router.push('/dashboard/users');
            router.refresh();
        } catch (err: any) {
            console.error(err);
            setError(err.response?.data?.message || 'Error creating user');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-4 mb-8">
                <button
                    onClick={() => router.back()}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-[#27272a] rounded-full transition-colors text-[var(--sidebar-text)]"
                >
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <h1 className="text-2xl font-bold text-[var(--foreground)]">Create New User</h1>
            </div>

            <div className="bg-[var(--card-bg)] border border-border dark:border-border rounded-xl shadow-sm overflow-hidden">
                <div className="p-6 border-b border-border dark:border-border bg-muted">
                    <h2 className="text-lg font-medium text-[var(--foreground)] flex items-center gap-2">
                        <UserPlus className="w-5 h-5 text-[var(--primary)]" />
                        User Information
                    </h2>
                    <p className="text-sm text-[var(--muted)] mt-1">
                        Register a new Administrator or Laboratory Technician.
                    </p>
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
                                placeholder="John Doe"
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
                                placeholder="12345678"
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
                                placeholder="john@continental.edu.pe"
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
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">Assigned Laboratory</label>
                            <select
                                name="labId"
                                value={formData.labId || ''}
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
                            <p className="text-xs text-[var(--muted)]">Technicians should be assigned to a lab to manage its inventory.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-[var(--foreground)]">Password</label>
                            <input
                                type="password"
                                name="password"
                                required
                                minLength={6}
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-lg border border-input dark:border-border bg-card dark:bg-background text-[var(--foreground)] focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                                placeholder="••••••••"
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
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2 text-sm font-medium text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] rounded-lg transition-colors disabled:opacity-50"
                        >
                            <Save className="w-4 h-4" />
                            {loading ? 'Creating...' : 'Create User'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
