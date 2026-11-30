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
      <div className="animate-modal-in w-full max-w-md rounded-md border border-[#E1E6EB] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#E1E6EB] px-5 py-4">
          <div className="flex items-center gap-2.5">
            {variant === 'danger' && (
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#B95B5B]" aria-hidden="true" />
            )}
            <h3 id="confirm-dialog-title" className="text-base font-semibold text-[#202B36]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded p-1 text-[#687586] hover:bg-[#F7F8FA] hover:text-[#202B36]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4 text-sm text-[#687586]">
          <p>{description}</p>
          {details && (
            <div className="rounded border border-[#E1E6EB] bg-[#F7F8FA] p-3 text-xs text-[#202B36]">
              {details}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E1E6EB] bg-[#F7F8FA] px-5 py-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-[#E1E6EB] bg-white px-3.5 py-2 text-sm font-medium text-[#202B36] transition-colors hover:bg-[#F7F8FA]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded px-4 py-2 text-sm font-medium text-white transition-colors ${
              variant === 'danger'
                ? 'bg-[#B95B5B] hover:bg-[#9E4949]'
                : 'bg-[#17324D] hover:bg-[#10253A]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
