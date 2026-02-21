import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastProps {
    id: string;
    message: string;
    type: ToastType;
    onClose: (id: string) => void;
    duration?: number;
}

const toastConfig = {
    success: { icon: CheckCircle2, color: 'bg-green-500', text: 'text-green-500 bg-green-500/10' },
    error: { icon: AlertCircle, color: 'bg-red-500', text: 'text-red-500 bg-red-500/10' },
    warning: { icon: AlertTriangle, color: 'bg-yellow-500', text: 'text-yellow-500 bg-yellow-500/10' },
    info: { icon: Info, color: 'bg-blue-500', text: 'text-blue-500 bg-blue-500/10' },
};

const Toast: React.FC<ToastProps> = ({ id, message, type, onClose, duration = 5000 }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, duration);

        return () => clearTimeout(timer);
    }, [id, onClose, duration]);

    const { icon: Icon, color, text } = toastConfig[type];

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className="flex items-center gap-3 p-4 bg-card rounded-2xl border border-border shadow-lg min-w-[300px] pointer-events-auto"
        >
            <div className={`p-2 rounded-xl ${text}`}>
                <Icon size={20} />
            </div>
            <p className="flex-1 text-sm font-medium text-foreground">{message}</p>
            <button
                onClick={() => onClose(id)}
                className="p-1 hover:bg-foreground/5 rounded-lg transition-colors text-foreground/40 hover:text-foreground"
            >
                <X size={16} />
            </button>
            <div className={`absolute bottom-0 left-0 h-1 ${color}`} />
        </motion.div>
    );
};

export default Toast;
