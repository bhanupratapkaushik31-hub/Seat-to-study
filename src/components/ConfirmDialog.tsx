import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#193B32]/45 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="animate-modal-in w-full max-w-md rounded-2xl border border-[#E5E0D5] bg-white p-6 text-[#193B32] shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                variant === 'danger'
                  ? 'bg-[#C87972]/15 text-[#C87972]'
                  : 'bg-[#DCE7DC] text-[#193B32]'
              }`}
            >
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </div>
            <h3 id="confirm-dialog-title" className="font-editorial text-lg font-semibold text-[#193B32]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-lg p-1 text-[#777B75] hover:bg-[#F7F5EF] hover:text-[#193B32]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#777B75]">{description}</p>
        {details && (
          <div className="mt-3 rounded-xl border border-[#E5E0D5] bg-[#F7F5EF] p-3 text-xs text-[#30483B]">
            {details}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="tactile-btn rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-semibold text-[#30483B] hover:bg-[#F7F5EF]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`tactile-btn rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs ${
              variant === 'danger'
                ? 'bg-[#C87972] hover:bg-[#B4645D]'
                : 'bg-[#193B32] hover:bg-[#30483B]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
