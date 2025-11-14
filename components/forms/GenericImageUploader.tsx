/**
 * Generic Image Uploader Component
 * 
 * Image upload component with preview
 */

import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface GenericImageUploaderProps {
  value?: File | string;
  onChange?: (file: File | null) => void;
  onRemove?: () => void;
  multiple?: boolean;
  maxSize?: number; // in MB
  accept?: string;
  aspectRatio?: number;
  showPreview?: boolean;
  showRemove?: boolean;
  className?: string;
}

export const GenericImageUploader: React.FC<GenericImageUploaderProps> = ({
  value,
  onChange,
  onRemove,
  multiple = false,
  maxSize = 5,
  accept = 'image/*',
  aspectRatio,
  showPreview = true,
  showRemove = true,
  className,
}) => {
  const [preview, setPreview] = useState<string | null>(
    typeof value === 'string' ? value : null
  );
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (file: File) => {
    setError(null);

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`);
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    onChange?.(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemove = () => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onChange?.(null);
    onRemove?.();
  };

  return (
    <div className={cn('w-full', className)}>
      {!preview ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={cn(
            'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer',
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
          )}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileSelect(file);
            }}
            className="hidden"
          />
          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-sm font-medium text-gray-700 mb-1">
            Click to upload or drag and drop
          </p>
          <p className="text-xs text-gray-500">
            PNG, JPG, GIF up to {maxSize}MB
          </p>
        </div>
      ) : (
        <div className="relative">
          {showPreview && (
            <div
              className="relative rounded-lg overflow-hidden border border-gray-200"
              style={aspectRatio ? { aspectRatio: `${aspectRatio}` } : {}}
            >
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          {showRemove && (
            <button
              onClick={handleRemove}
              className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="mt-2 text-sm text-red-600 flex items-center space-x-1">
          <X className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default GenericImageUploader;
