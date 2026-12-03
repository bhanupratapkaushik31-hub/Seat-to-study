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
      <div className="animate-modal-in w-full max-w-md rounded-3xl border-2 border-[#DCE7F2] bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#EEF4F9] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {variant === 'danger' && (
              <AlertTriangle className="h-5 w-5 shrink-0 text-[#E87979]" aria-hidden="true" />
            )}
            <h3 id="confirm-dialog-title" className="font-heading text-base font-black text-[#283746]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl bg-[#F4F9FD] p-1.5 text-[#5C6F82] hover:bg-[#E7F3FC]"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 px-6 py-4 text-sm text-[#5C6F82]">
          <p>{description}</p>
          {details && (
            <div className="rounded-2xl border border-[#E5EEF6] bg-[#FAFBFD] p-3.5 text-xs text-[#283746]">
              {details}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 rounded-b-3xl border-t border-[#EEF4F9] bg-[#FAFBFD] px-6 py-3.5">
          <button
            type="button"
            onClick={onCancel}
            className="tactile-btn rounded-2xl border border-[#DCE7F2] bg-white px-4 py-2 font-heading text-xs font-bold text-[#283746] hover:bg-[#F4F9FD]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`tactile-btn rounded-2xl px-4 py-2 font-heading text-xs font-extrabold text-white shadow-sm ${
              variant === 'danger'
                ? 'bg-[#E87979] hover:bg-[#D86161]'
                : 'bg-[#356B91] hover:bg-[#2A5778]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
