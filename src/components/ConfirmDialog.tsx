import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  details?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  details,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202B36]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="animate-modal-in w-full max-w-md rounded-2xl border border-[#E2DDD2] bg-white text-[#111416] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#EAE6DC] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {variant === 'danger' && (
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#D86D6D]" aria-hidden="true" />
            )}
            <h3 id="confirm-dialog-title" className="font-heading text-base font-bold text-[#111416]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg bg-[#FAF8F3] p-1.5 text-[#5C666B] hover:bg-[#F5F2EA]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-6 py-4 text-sm text-[#414B50]">
          <p>{description}</p>
          {details && (
            <div className="rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] p-3.5 text-xs text-[#111416]">
              {details}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 rounded-b-2xl border-t border-[#EAE6DC] bg-[#FAF8F3] px-6 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="tactile-btn rounded-lg border border-[#E2DDD2] bg-white px-4 py-2 font-heading text-xs font-semibold text-[#202629] hover:bg-[#F5F2EA]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`tactile-btn rounded-lg px-4 py-2 font-heading text-xs font-bold text-white shadow-xs ${
              variant === 'danger'
                ? 'bg-[#D86D6D] hover:bg-[#C55B5B]'
                : 'bg-[#111416] hover:bg-[#202629]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
