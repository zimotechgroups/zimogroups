import React, { useState } from 'react';
import type { PropertyListing } from '../../../../shared/types';
import { Button } from '../../components/common/Button';
import { adminApi } from '../../api/admin';

interface ArchiveConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmed: () => void;
  property: PropertyListing | null;
}

export const ArchiveConfirmModal: React.FC<ArchiveConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirmed,
  property,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !property) return null;

  const handleArchive = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await adminApi.archiveProperty(property.id);
      if (!res.success) {
        setErrorMessage(res.error || 'Failed to archive property.');
        return;
      }
      onConfirmed();
      onClose();
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Error while archiving property.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-dialog-title"
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>
            <div>
              <h3 id="archive-dialog-title" className="text-lg font-bold text-gray-900">
                Archive Property Listing?
              </h3>
              <p className="text-xs text-gray-500 font-mono mt-0.5">{property.id}</p>
            </div>
          </div>

          <div className="mt-4">
            <p className="text-sm text-gray-600 leading-relaxed">
              Are you sure you want to archive <strong>&ldquo;{property.title}&rdquo;</strong> in{' '}
              <strong>{property.location}</strong>?
            </p>
            <p className="mt-2 text-xs text-gray-500 bg-gray-50 p-3 rounded border border-gray-100">
              This action performs a <strong>soft delete</strong>. The listing will be immediately hidden from the public
              ZIMO Estate portal, but all historical enquiry logs, audit records, and details remain securely preserved.
            </p>
          </div>

          {errorMessage && (
            <div role="alert" className="mt-4 p-3 bg-red-50 text-red-700 text-xs rounded border border-red-200">
              {errorMessage}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <button
              type="button"
              onClick={handleArchive}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center px-4 py-2 border border-transparent font-medium rounded-md text-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Archiving...' : 'Confirm Archive (Soft Delete)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchiveConfirmModal;

