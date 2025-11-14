/**
 * Generic File Upload Component
 * 
 * Advanced file upload with validation and theme support
 */

'use client';

import React, { useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Upload, X, File, Image, AlertCircle } from 'lucide-react';

export interface FileUploadProps {
  value?: File[];
  defaultValue?: File[];
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  readonly?: boolean;
  maxFiles?: number;
  maxSize?: number;
  showPreview?: boolean;
  showProgress?: boolean;
  validation?: {
    isValid: boolean;
    message?: string;
  };
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  theme?: 'default' | 'primary' | 'success' | 'warning' | 'error';
  className?: string;
  onChange?: (files: File[]) => void;
  onFocus?: () => void;
  onBlur?: () => void;
}

export default function GenericFileUpload({
  value,
  defaultValue = [],
  accept,
  multiple = false,
  disabled = false,
  readonly = false,
  maxFiles = 1,
  maxSize,
  showPreview = false,
  showProgress = false,
  validation,
  size = 'md',
  variant = 'default',
  theme = 'default',
  className,
  onChange,
  onFocus,
  onBlur
}: FileUploadProps) {
  const [internalValue, setInternalValue] = useState<File[]>(value !== undefined ? value : defaultValue);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentValue = value !== undefined ? value : internalValue;
  const isValid = validation ? validation.isValid : true;
  const hasError = validation && !validation.isValid;

  const sizeClasses = {
    sm: 'text-sm p-4',
    md: 'text-base p-6',
    lg: 'text-lg p-8'
  };

  const variantClasses = {
    default: 'border-gray-300 focus:border-blue-500',
    primary: 'border-blue-300 focus:border-blue-500',
    success: 'border-green-300 focus:border-green-500',
    warning: 'border-yellow-300 focus:border-yellow-500',
    error: 'border-red-300 focus:border-red-500'
  };

  const errorClasses = hasError ? 'border-red-500 focus:border-red-500' : '';
  const successClasses = isValid && !hasError ? 'border-green-500 focus:border-green-500' : '';

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    const validFiles = fileArray.filter(file => {
      if (maxSize && file.size > maxSize) return false;
      return true;
    });
    
    const newFiles = multiple ? [...currentValue, ...validFiles] : validFiles;
    const limitedFiles = maxFiles ? newFiles.slice(0, maxFiles) : newFiles;
    
    setInternalValue(limitedFiles);
    onChange?.(limitedFiles);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled || readonly) return;
    
    const files = e.dataTransfer.files;
    handleFileSelect(files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleClick = () => {
    if (disabled || readonly) return;
    fileInputRef.current?.click();
  };

  const handleRemove = (index: number) => {
    if (disabled || readonly) return;
    
    const newFiles = currentValue.filter((_, i) => i !== index);
    setInternalValue(newFiles);
    onChange?.(newFiles);
  };

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    onBlur?.();
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image className="h-4 w-4" />;
    }
    return <File className="h-4 w-4" />;
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Upload Area */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={cn(
          'border-2 border-dashed rounded-lg transition-colors cursor-pointer',
          'focus:outline-none focus:ring-2 focus:ring-opacity-20',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'readonly:cursor-default',
          sizeClasses[size],
          variantClasses[theme],
          errorClasses,
          successClasses,
          isDragOver && 'border-blue-500 bg-blue-50',
          isFocused && 'ring-2 ring-blue-500 ring-opacity-20'
        )}
      >
        <div className="text-center">
          <Upload className={cn(
            'mx-auto text-gray-400',
            size === 'sm' ? 'h-8 w-8' : size === 'md' ? 'h-12 w-12' : 'h-16 w-16'
          )} />
          <p className="mt-2 text-sm text-gray-600">
            {isDragOver ? 'Drop files here' : 'Click to upload or drag and drop'}
          </p>
          {accept && (
            <p className="text-xs text-gray-500 mt-1">
              {accept}
            </p>
          )}
          {maxSize && (
            <p className="text-xs text-gray-500 mt-1">
              Max size: {formatFileSize(maxSize)}
            </p>
          )}
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
      />

      {/* File List */}
      {currentValue.length > 0 && (
        <div className="mt-4 space-y-2">
          {currentValue.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                {getFileIcon(file)}
                <div>
                  <p className="text-sm font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <button
                onClick={() => handleRemove(index)}
                disabled={disabled || readonly}
                className="text-gray-400 hover:text-red-500 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Validation Message */}
      {validation && validation.message && (
        <div className={cn(
          'mt-2 text-sm flex items-center gap-1',
          hasError ? 'text-red-600' : 'text-green-600'
        )}>
          <AlertCircle className="h-4 w-4" />
          {validation.message}
        </div>
      )}
    </div>
  );
}