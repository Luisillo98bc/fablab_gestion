'use client';

import React, { useEffect, useState } from 'react';
import api from '../../../services/api';
import { Clock, User, Package, Calendar as CalIcon } from 'lucide-react';

interface Activity {
    id: string;
    type: 'RESERVATION' | 'RESOURCE' | 'USER';
    action: string;
    description: string;
    user: { fullName: string; role: string };
    createdAt: string;
    metadata: any;
}

export default function ActivityTab() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActivity();
    }, []);

    const fetchActivity = async () => {
        try {
            const res = await api.get('/stats/recent-activity');
            setActivities(res.data);
        } catch (error) {
            console.error("Error fetching activity:", error);
        } finally {
            setLoading(false);
        }
    };

    const getActivityIcon = (type: string) => {
        switch (type) {
            case 'RESERVATION': return CalIcon;
            case 'RESOURCE': return Package;
            case 'USER': return User;
            default: return Clock;
        }
    };

    const getActivityColor = (type: string) => {
        switch (type) {
            case 'RESERVATION': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
            case 'RESOURCE': return 'bg-green-500/10 text-green-600 dark:text-green-400';
            case 'USER': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
            default: return 'bg-muted text-muted-foreground';
        }
    };

    const getRelativeTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Justo ahora';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours}h`;
        return `Hace ${diffDays}d`;
    };

    if (loading) {
        return <div className="text-center py-8 text-muted-foreground">Cargando actividad...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="bg-card p-6 rounded-xl shadow-sm border border-border">
                <h2 className="text-2xl font-bold mb-6 text-foreground">Actividad Reciente</h2>
                <div className="space-y-4">
                    {activities.map((activity) => {
                        const Icon = getActivityIcon(activity.type);
                        return (
                            <div
                                key={activity.id}
                                className="flex items-start gap-4 p-4 rounded-xl hover:bg-muted/50 transition-colors"
                            >
                                <div className={`p-3 rounded-xl ${getActivityColor(activity.type)}`}>
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="flex-1">
                                    <p className="font-medium text-foreground">{activity.description}</p>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        Por {activity.user.fullName} • {activity.user.role}
                                    </p>
                                </div>
                                <span className="text-xs text-muted-foreground whitespace-nowrap">
                                    {getRelativeTime(activity.createdAt)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

