import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useStudySpace } from '../context/StudySpaceContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useStudySpace();

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'warning' || toast.type === 'error'
              ? AlertCircle
              : Info;
        const accent =
          toast.type === 'success'
            ? 'border-l-[#3E8064] text-[#3E8064]'
            : toast.type === 'warning'
              ? 'border-l-[#B98536] text-[#B98536]'
              : toast.type === 'error'
                ? 'border-l-[#B95B5B] text-[#B95B5B]'
                : 'border-l-[#416784] text-[#416784]';

        return (
          <div
            key={toast.id}
            className={`animate-toast-in flex items-start gap-3 rounded-md border border-[#E1E6EB] border-l-4 bg-white p-3.5 shadow-md ${accent}`}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#202B36]">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs text-[#687586]">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="rounded p-0.5 text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
