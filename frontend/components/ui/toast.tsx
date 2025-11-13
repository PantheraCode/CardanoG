'use client';

import { useEffect, useState } from 'react';
import { Icons } from './icons';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastItemProps {
  toast: Toast;
  onDismiss: (id: string) => void;
}

function ToastItem({ toast, onDismiss }: ToastItemProps) {
  const [progress, setProgress] = useState(100);
  const [isExiting, setIsExiting] = useState(false);
  const duration = toast.duration || 5000;

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        handleDismiss();
      }
    }, 16);

    return () => clearInterval(interval);
  }, [duration]);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => {
      onDismiss(toast.id);
    }, 300);
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <Icons.Check className="w-5 h-5 text-green-400" />;
      case 'error':
        return <span className="text-red-400 text-xl">✕</span>;
      case 'warning':
        return <span className="text-yellow-400 text-xl">⚠</span>;
      case 'info':
        return <Icons.Sparkles className="w-5 h-5 text-purple-400" />;
    }
  };

  const getColors = () => {
    switch (toast.type) {
      case 'success':
        return {
          bg: 'bg-green-900/20',
          border: 'border-green-500/30',
          glow: 'shadow-[0_0_20px_rgba(34,197,94,0.3)]',
          progress: 'bg-green-500',
        };
      case 'error':
        return {
          bg: 'bg-red-900/20',
          border: 'border-red-500/30',
          glow: 'shadow-[0_0_20px_rgba(239,68,68,0.3)]',
          progress: 'bg-red-500',
        };
      case 'warning':
        return {
          bg: 'bg-yellow-900/20',
          border: 'border-yellow-500/30',
          glow: 'shadow-[0_0_20px_rgba(234,179,8,0.3)]',
          progress: 'bg-yellow-500',
        };
      case 'info':
        return {
          bg: 'bg-purple-900/20',
          border: 'border-purple-500/30',
          glow: 'shadow-[0_0_20px_rgba(168,85,247,0.3)]',
          progress: 'bg-purple-500',
        };
    }
  };

  const colors = getColors();

  return (
    <div
      className={`
        relative overflow-hidden rounded-xl glass border ${colors.border} ${colors.glow}
        backdrop-blur-xl transition-all duration-300 ease-out
        ${isExiting ? 'translate-x-[120%] opacity-0' : 'translate-x-0 opacity-100'}
        hover:scale-[1.02] group
      `}
      style={{
        animation: isExiting ? 'none' : 'slideInRight 0.3s ease-out',
      }}
    >
      {/* Progress Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gray-800/50">
        <div
          className={`h-full ${colors.progress} transition-all duration-100 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="p-4 pt-5 flex items-start gap-3 min-w-[320px] max-w-[420px]">
        {/* Icon */}
        <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
          {getIcon()}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h4 className="font-display font-semibold text-white text-sm tracking-tight mb-1">
            {toast.title}
          </h4>
          {toast.message && (
            <p className="text-sm text-gray-400 leading-relaxed">
              {toast.message}
            </p>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="flex-shrink-0 w-6 h-6 rounded-md hover:bg-white/10 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Dismiss"
        >
          <span className="text-gray-400 text-sm">✕</span>
        </button>
      </div>
    </div>
  );
}

interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem toast={toast} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}

// Toast Store (simple implementation)
let toastListeners: Array<(toasts: Toast[]) => void> = [];
let toasts: Toast[] = [];

function emitChange() {
  toastListeners.forEach((listener) => listener(toasts));
}

export const toast = {
  success: (title: string, message?: string, duration?: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    toasts = [...toasts, { id, type: 'success', title, message, duration }];
    emitChange();
  },
  error: (title: string, message?: string, duration?: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    toasts = [...toasts, { id, type: 'error', title, message, duration }];
    emitChange();
  },
  warning: (title: string, message?: string, duration?: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    toasts = [...toasts, { id, type: 'warning', title, message, duration }];
    emitChange();
  },
  info: (title: string, message?: string, duration?: number) => {
    const id = Math.random().toString(36).substr(2, 9);
    toasts = [...toasts, { id, type: 'info', title, message, duration }];
    emitChange();
  },
  dismiss: (id: string) => {
    toasts = toasts.filter((t) => t.id !== id);
    emitChange();
  },
};

export function useToasts() {
  const [currentToasts, setCurrentToasts] = useState<Toast[]>([]);

  useEffect(() => {
    toastListeners.push(setCurrentToasts);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== setCurrentToasts);
    };
  }, []);

  return currentToasts;
}
