import React, { useEffect, useState } from 'react';
import api from '../../services/api';

interface Resource {
    id: number;
    name: string;
    description: string;
    totalStock: number;
}

export default function TechnicianDashboard() {
    const [resources, setResources] = useState<Resource[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchResources();
    }, []);

    const fetchResources = async () => {
        try {
            const res = await api.get('/resources');
            setResources(res.data);
        } catch (error) {
            console.error("Error fetching resources:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-card shadow-sm rounded-lg p-6 border border-border">
            <h2 className="text-2xl font-bold mb-4 text-foreground">Panel de Técnico</h2>
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-foreground mb-2">Inventario de Laboratorio</h3>
                {loading ? (
                    <p className="text-muted-foreground">Cargando inventario...</p>
                ) : (
                    <div className="overflow-hidden border border-border rounded-lg">
                        <ul className="divide-y divide-border bg-card">
                            {resources.map((resource) => (
                                <li key={resource.id} className="p-4 hover:bg-muted/50 flex justify-between items-center transition-colors">
                                    <div>
                                        <p className="font-medium text-foreground">{resource.name}</p>
                                        <p className="text-sm text-muted-foreground">{resource.description}</p>
                                    </div>
                                    <div className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                                        Stock: {resource.totalStock}
                                    </div>
                                </li>
                            ))}
                            {resources.length === 0 && (
                                <li className="p-4 text-muted-foreground text-center">No hay items en el inventario.</li>
                            )}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

