// src/components/ui/toaster.tsx
import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

interface ToastContextValue {
  toast: (opts: Omit<Toast, 'id'>) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id)), []);

  const toast = useCallback((opts: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev.slice(-3), { ...opts, id }]);
    setTimeout(() => remove(id), 4000);
  }, [remove]);

  const success = useCallback((title: string, description?: string) =>
    toast({ type: 'success', title, description }), [toast]);
  const error = useCallback((title: string, description?: string) =>
    toast({ type: 'error', title, description }), [toast]);
  const info = useCallback((title: string, description?: string) =>
    toast({ type: 'info', title, description }), [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, error, info }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 w-80">
        {toasts.map((t) => (
          <div key={t.id} className={cn(
            'flex items-start gap-3 p-4 rounded-xl shadow-lg border text-sm',
            'animate-in slide-in-from-right-full',
            t.type === 'success' && 'bg-green-50 border-green-200',
            t.type === 'error' && 'bg-red-50 border-red-200',
            t.type === 'info' && 'bg-blue-50 border-blue-200',
          )}>
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />}
            <div className="flex-1 min-w-0">
              <p className={cn('font-medium',
                t.type === 'success' && 'text-green-800',
                t.type === 'error' && 'text-red-800',
                t.type === 'info' && 'text-blue-800',
              )}>{t.title}</p>
              {t.description && <p className="text-xs text-gray-600 mt-0.5">{t.description}</p>}
            </div>
            <button onClick={() => remove(t.id)} className="text-gray-400 hover:text-gray-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function Toaster() {
  return null; // Actual rendering is in ToastProvider
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
}
