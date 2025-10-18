/**
 * Confirmation Modal Component
 *
 * Custom confirmation modal to replace browser default confirm() dialogs
 */

'use client';

import React from 'react';
import { Button } from './Button';
import { Modal } from './Modal';
import { AlertTriangle, CheckCircle, XCircle, Info } from 'lucide-react';

export interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  type?: 'danger' | 'warning' | 'info' | 'success';
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
}

export function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'warning',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  isLoading = false,
}: ConfirmationModalProps) {
  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <XCircle className="h-6 w-6 text-destructive" />;
      case 'warning':
        return (
          <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
        );
      case 'info':
        return <Info className="h-6 w-6 text-blue-600 dark:text-blue-400" />;
      case 'success':
        return (
          <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
        );
      default:
        return (
          <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
        );
    }
  };

  const getConfirmButtonVariant = () => {
    switch (type) {
      case 'danger':
        return 'destructive' as const;
      case 'warning':
        return 'default' as const;
      case 'info':
        return 'default' as const;
      case 'success':
        return 'default' as const;
      default:
        return 'default' as const;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="sm">
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">{getIcon()}</div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {title}
            </h3>
            <p className="text-muted-foreground mb-6">{message}</p>
            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={onClose} disabled={isLoading}>
                {cancelText}
              </Button>
              <Button
                variant={getConfirmButtonVariant()}
                onClick={onConfirm}
                disabled={isLoading}
                className="min-w-[100px]"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Loading...
                  </div>
                ) : (
                  confirmText
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// Hook for easy confirmation modal usage
export function useConfirmation(): {
  confirm: (title: string, message: string, options?: any) => Promise<boolean>;
  ConfirmationModal: React.ReactElement;
} {
  const [modalState, setModalState] = React.useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: 'danger' | 'warning' | 'info' | 'success';
    onConfirm: (() => void) | null;
    confirmText?: string;
    cancelText?: string;
  }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'warning',
    onConfirm: null,
  });

  const [isLoading, setIsLoading] = React.useState(false);

  const confirm = React.useCallback(
    (
      title: string,
      message: string,
      options?: {
        type?: 'danger' | 'warning' | 'info' | 'success';
        confirmText?: string;
        cancelText?: string;
      }
    ): Promise<boolean> => {
      return new Promise((resolve) => {
        setModalState({
          isOpen: true,
          title,
          message,
          type: options?.type || 'warning',
          onConfirm: () => {
            setIsLoading(true);
            resolve(true);
          },
          confirmText: options?.confirmText,
          cancelText: options?.cancelText,
        });
      });
    },
    []
  );

  const handleClose = React.useCallback(() => {
    setModalState((prev) => ({ ...prev, isOpen: false }));
    setIsLoading(false);
  }, []);

  const handleConfirm = React.useCallback(async () => {
    if (modalState.onConfirm) {
      await modalState.onConfirm();
      handleClose();
    }
  }, [modalState.onConfirm, handleClose]);

  const ConfirmationModalElement = React.useMemo(
    () => (
      <ConfirmationModal
        isOpen={modalState.isOpen}
        onClose={handleClose}
        onConfirm={handleConfirm}
        title={modalState.title}
        message={modalState.message}
        type={modalState.type}
        confirmText={modalState.confirmText}
        cancelText={modalState.cancelText}
        isLoading={isLoading}
      />
    ),
    [modalState, handleClose, handleConfirm, isLoading]
  );

  return {
    confirm,
    ConfirmationModal: ConfirmationModalElement,
  };
}
