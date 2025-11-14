/**
 * Generic Drag and Drop Component
 * 
 * A flexible drag and drop component for file uploads and item reordering
 */

import React, { useState, useCallback, useRef } from 'react';
import { Upload, X, File, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface DragDropFile {
  id: string;
  file: File;
  preview?: string;
  progress?: number;
  status?: 'uploading' | 'success' | 'error';
}

export interface GenericDragDropProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number; // in MB
  maxFiles?: number;
  onFilesSelected?: (files: File[]) => void;
  onFileRemove?: (fileId: string) => void;
  showPreview?: boolean;
  showProgress?: boolean;
  variant?: 'default' | 'minimal' | 'cards';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GenericDragDrop: React.FC<GenericDragDropProps> = ({
  accept = '*/*',
  multiple = false,
  maxSize = 10,
  maxFiles = 5,
  onFilesSelected,
  onFileRemove,
  showPreview = true,
  showProgress = true,
  variant = 'default',
  size = 'md',
  className,
}) => {
  const [files, setFiles] = useState<DragDropFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sizeClasses = {
    sm: {
      area: 'h-32 p-4',
      preview: 'h-16 w-16',
    },
    md: {
      area: 'h-40 p-6',
      preview: 'h-20 w-20',
    },
    lg: {
      area: 'h-48 p-8',
      preview: 'h-24 w-24',
    },
  };

  const variantClasses = {
    default: 'border-2 border-dashed border-gray-300 bg-gray-50',
    minimal: 'border border-dashed border-gray-200 bg-transparent',
    cards: 'border-2 border-dashed border-blue-300 bg-blue-50',
  };

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const processFiles = (fileList: FileList | null) => {
    if (!fileList) return;

    const newFiles: File[] = Array.from(fileList);
    const validFiles = newFiles.filter((file) => {
      if (file.size > maxSize * 1024 * 1024) {
        alert(`File ${file.name} exceeds maximum size of ${maxSize}MB`);
        return false;
      }
      return true;
    });

    if (files.length + validFiles.length > maxFiles) {
      alert(`Maximum ${maxFiles} files allowed`);
      return;
    }

    const dragDropFiles: DragDropFile[] = validFiles.map((file) => {
      const id = `${Date.now()}-${Math.random()}`;
      let preview: string | undefined;

      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      }

      return {
        id,
        file,
        preview,
        status: 'uploading',
        progress: 0,
      };
    });

    setFiles((prev) => [...prev, ...dragDropFiles]);
    onFilesSelected?.(validFiles);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      processFiles(e.dataTransfer.files);
    },
    [files.length, maxFiles, maxSize]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
  };

  const handleRemove = (fileId: string) => {
    setFiles((prev) => {
      const file = prev.find((f) => f.id === fileId);
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter((f) => f.id !== fileId);
    });
    onFileRemove?.(fileId);
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <ImageIcon className="h-8 w-8 text-blue-600" />;
    }
      return <File className="h-8 w-8 text-gray-600" />;
  };

  return (
    <div className={cn('w-full space-y-4', className)}>
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'rounded-lg transition-colors cursor-pointer',
          sizeClasses[size].area,
          variantClasses[variant],
          isDragging && 'border-blue-500 bg-blue-100',
          'flex flex-col items-center justify-center space-y-2'
        )}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload className={cn('text-gray-400', isDragging && 'text-blue-600')} />
        <div className="text-center">
          <p className="text-gray-600 font-medium">
            {isDragging ? 'Drop files here' : 'Drag and drop files here'}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            or click to browse (Max {maxSize}MB, {maxFiles} files)
          </p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileInput}
          className="hidden"
        />
      </div>

      {/* File Preview */}
      {showPreview && files.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {files.map((fileItem) => (
            <div
              key={fileItem.id}
              className="relative group border border-gray-200 rounded-lg overflow-hidden"
            >
              {fileItem.preview ? (
                <img
                  src={fileItem.preview}
                  alt={fileItem.file.name}
                  className={cn('w-full object-cover', sizeClasses[size].preview)}
                />
              ) : (
                <div className={cn('flex items-center justify-center bg-gray-100', sizeClasses[size].preview)}>
                  {getFileIcon(fileItem.file)}
                </div>
              )}
              
              {showProgress && fileItem.progress !== undefined && fileItem.progress < 100 && (
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1">
                  <div className="bg-blue-600 h-1 rounded" style={{ width: `${fileItem.progress}%` }} />
                </div>
              )}

              <button
                onClick={() => handleRemove(fileItem.id)}
                className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white text-xs p-1 truncate">
                {fileItem.file.name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GenericDragDrop;
