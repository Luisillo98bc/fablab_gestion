'use client';

import React, { useState } from 'react';
import { LayoutDashboard, Activity, BarChart3, Bell } from 'lucide-react';
import OverviewTab from './tabs/OverviewTab';
import ActivityTab from './tabs/ActivityTab';
import AnalyticsTab from './tabs/AnalyticsTab';
import AlertsTab from './tabs/AlertsTab';

const tabs = [
    { id: 'overview', label: 'Resumen', icon: LayoutDashboard },
    { id: 'activity', label: 'Actividad', icon: Activity },
    { id: 'analytics', label: 'Análisis', icon: BarChart3 },
    { id: 'alerts', label: 'Alertas', icon: Bell }
];

export default function TabbedAdminDashboard() {
    const [activeTab, setActiveTab] = useState('overview');

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return <OverviewTab />;
            case 'activity':
                return <ActivityTab />;
            case 'analytics':
                return <AnalyticsTab />;
            case 'alerts':
                return <AlertsTab />;
            default:
                return <OverviewTab />;
        }
    };

    return (
        <div className="space-y-6">
            {/* Tab Navigation */}
            <div className="bg-card rounded-xl border border-border p-1 shadow-sm">
                <div className="flex gap-1">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${isActive
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                <span className="hidden sm:inline">{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tab Content */}
            <div className="animate-in fade-in duration-300">
                {renderTabContent()}
            </div>
        </div>
    );
}

