"use client";

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle, CheckCircle, Info } from 'lucide-react';
import clsx from 'clsx';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    type?: 'info' | 'success' | 'warning' | 'error';
    primaryActionLabel?: string;
    onPrimaryAction?: () => void;
}

export function Modal({ isOpen, onClose, title, children, type = 'info', primaryActionLabel, onPrimaryAction }: ModalProps) {
    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (isOpen) {
            setVisible(true);
        } else {
            const timer = setTimeout(() => setVisible(false), 300); // Wait for exit animation
            return () => clearTimeout(timer);
        }
    }, [isOpen]);

    if (!mounted) return null;
    if (!visible && !isOpen) return null;

    const Icon = {
        info: Info,
        success: CheckCircle,
        warning: AlertCircle,
        error: AlertCircle
    }[type];

    const typeStyles = {
        info: "text-primary bg-primary/10",
        success: "text-green-600 dark:text-green-400 bg-green-500/10",
        warning: "text-yellow-600 dark:text-yellow-400 bg-yellow-500/10",
        error: "text-destructive bg-destructive/10"
    };

    const modalContent = (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" aria-modal="true" role="dialog">
            {/* Backdrop */}
            <div
                className={clsx(
                    "absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ease-out",
                    isOpen ? "opacity-100" : "opacity-0"
                )}
                onClick={onClose}
            ></div>

            {/* Modal Panel */}
            <div
                className={clsx(
                    "relative w-full max-w-lg transform overflow-hidden rounded-2xl bg-card border border-border shadow-2xl transition-all duration-300 ease-out",
                    isOpen ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"
                )}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                    <div className="flex items-center gap-3">
                        <div className={clsx("p-2 rounded-full", typeStyles[type])}>
                            <Icon size={20} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-muted-foreground hover:text-foreground p-1 rounded-full hover:bg-muted transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-6 text-muted-foreground leading-relaxed">
                    {children}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-muted/30 flex flex-col sm:flex-row-reverse gap-3 sm:gap-2 border-t border-border">
                    <button
                        type="button"
                        onClick={onPrimaryAction || onClose}
                        className={clsx(
                            "w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 rounded-xl text-sm font-medium text-primary-foreground shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all transform active:scale-95",
                            type === 'error'
                                ? "bg-destructive hover:bg-destructive/90 focus:ring-destructive shadow-sm"
                                : "bg-primary hover:bg-primary/90 focus:ring-primary shadow-sm"
                        )}
                    >
                        {primaryActionLabel || 'Aceptar'}
                    </button>
                    {onPrimaryAction && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 rounded-xl text-sm font-medium text-foreground bg-background border border-input hover:bg-accent hover:text-accent-foreground focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring transition-all active:scale-95"
                        >
                            Cancelar
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
}
