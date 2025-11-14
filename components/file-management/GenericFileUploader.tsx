/**
 * Generic Reusable File Uploader Component
 * 
 * A production-ready, highly generic file uploader that can be used in any project.
 * Features: Drag & drop, multiple files, progress tracking, validation, previews
 * 
 * Usage:
 * <GenericFileUploader
 *   onUpload={handleUpload}
 *   accept="image/*"
 *   maxFiles={5}
 *   maxSize={10 * 1024 * 1024} // 10MB
 *   showPreview={true}
 * />
 */

'use client';

import React, { useState, useCallback, useRef } from 'react';
import { 
  Upload, 
  X, 
  File, 
  Image, 
  FileText, 
  Video, 
  Music,
  Archive,
  CheckCircle,
  AlertCircle,
  Loader2,
  Eye,
  Download,
  Trash2
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface FileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  preview?: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  uploadedAt?: Date;
  url?: string;
}

export interface UploadConfig {
  maxFiles?: number;
  maxSize?: number; // in bytes
  accept?: string; // MIME types
  multiple?: boolean;
  showPreview?: boolean;
  showProgress?: boolean;
  showFileInfo?: boolean;
  allowRemove?: boolean;
  allowDownload?: boolean;
  autoUpload?: boolean;
  chunkSize?: number; // for large file uploads
}

export interface FileUploaderProps {
  onUpload: (files: FileItem[]) => Promise<void> | void;
  onRemove?: (fileId: string) => void;
  onDownload?: (file: FileItem) => void;
  config?: UploadConfig;
  className?: string;
  disabled?: boolean;
  theme?: 'default' | 'minimal' | 'card' | 'modern';
  size?: 'sm' | 'md' | 'lg';
  placeholder?: string;
  errorMessage?: string;
  successMessage?: string;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return Image;
  if (type.startsWith('video/')) return Video;
  if (type.startsWith('audio/')) return Music;
  if (type.includes('pdf') || type.includes('document')) return FileText;
  if (type.includes('zip') || type.includes('rar')) return Archive;
  return File;
};

const generatePreview = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      resolve('');
    }
  });
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function GenericFileUploader({
  onUpload,
  onRemove,
  onDownload,
  config = {},
  className,
  disabled = false,
  theme = 'default',
  size = 'md',
  placeholder = 'Drag & drop files here or click to browse',
  errorMessage,
  successMessage
}: FileUploaderProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    maxFiles = 10,
    maxSize = 50 * 1024 * 1024, // 50MB default
    accept = '*/*',
    multiple = true,
    showPreview = true,
    showProgress = true,
    showFileInfo = true,
    allowRemove = true,
    allowDownload = true,
    autoUpload = false,
    chunkSize = 1024 * 1024 // 1MB chunks
  } = config;

  // Theme classes
  const themeClasses = {
    default: 'border-2 border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100',
    minimal: 'border border-dashed border-gray-200 bg-transparent hover:bg-gray-50',
    card: 'border-2 border-dashed border-primary/20 bg-primary/5 hover:bg-primary/10',
    modern: 'border-2 border-dashed border-gray-300 bg-gradient-to-br from-gray-50 to-gray-100 hover:from-gray-100 hover:to-gray-200'
  };

  // Size classes
  const sizeClasses = {
    sm: 'p-4 min-h-[120px]',
    md: 'p-6 min-h-[160px]',
    lg: 'p-8 min-h-[200px]'
  };

  const handleFiles = useCallback(async (fileList: FileList) => {
    const newFiles: FileItem[] = [];
    
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      
      // Validate file size
      if (file.size > maxSize) {
        const errorFile: FileItem = {
          id: Math.random().toString(36).substr(2, 9),
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'error',
          progress: 0,
          error: `File size exceeds ${formatFileSize(maxSize)} limit`
        };
        newFiles.push(errorFile);
        continue;
      }

      // Generate preview for images
      const preview = await generatePreview(file);
      
      const fileItem: FileItem = {
        id: Math.random().toString(36).substr(2, 9),
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        preview,
        status: 'pending',
        progress: 0
      };
      
      newFiles.push(fileItem);
    }

    setFiles(prev => {
      const updated = [...prev, ...newFiles];
      return updated.slice(0, maxFiles); // Limit to maxFiles
    });

    // Auto upload if enabled
    if (autoUpload && newFiles.length > 0) {
      handleUpload();
    }
  }, [maxSize, maxFiles, autoUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const droppedFiles = e.dataTransfer.files;
    handleFiles(droppedFiles);
  }, [disabled, handleFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  }, [handleFiles]);

  const handleUpload = useCallback(async () => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    
    try {
      // Update file statuses to uploading
      setFiles(prev => prev.map(file => ({
        ...file,
        status: file.status === 'pending' ? 'uploading' : file.status,
        progress: file.status === 'pending' ? 0 : file.progress
      })));

      // Simulate upload progress
      const uploadPromises = files
        .filter(file => file.status === 'pending')
        .map(async (file) => {
          // Simulate chunked upload
          const totalChunks = Math.ceil(file.file.size / chunkSize);
          
          for (let chunk = 0; chunk < totalChunks; chunk++) {
            await new Promise(resolve => setTimeout(resolve, 100)); // Simulate upload delay
            
            const progress = ((chunk + 1) / totalChunks) * 100;
            
            setFiles(prev => prev.map(f => 
              f.id === file.id 
                ? { ...f, progress }
                : f
            ));
          }
          
          // Mark as success
          setFiles(prev => prev.map(f => 
            f.id === file.id 
              ? { 
                  ...f, 
                  status: 'success', 
                  progress: 100,
                  uploadedAt: new Date(),
                  url: URL.createObjectURL(f.file) // In real app, this would be server URL
                }
              : f
          ));
        });

      await Promise.all(uploadPromises);
      
      // Call the upload callback
      await onUpload(files);
      
    } catch (error) {
      // Mark files as error
      setFiles(prev => prev.map(file => ({
        ...file,
        status: 'error',
        error: error instanceof Error ? error.message : 'Upload failed'
      })));
    } finally {
      setIsUploading(false);
    }
  }, [files, onUpload, chunkSize]);

  const handleRemove = useCallback((fileId: string) => {
    setFiles(prev => prev.filter(file => file.id !== fileId));
    onRemove?.(fileId);
  }, [onRemove]);

  const handleDownload = useCallback((file: FileItem) => {
    if (file.url) {
      const a = document.createElement('a');
      a.href = file.url;
      a.download = file.name;
      a.click();
    } else {
      onDownload?.(file);
    }
  }, [onDownload]);

  const openFileDialog = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Upload Area */}
      <div
        className={cn(
          "rounded-lg transition-all duration-200 cursor-pointer",
          themeClasses[theme],
          sizeClasses[size],
          isDragOver && "border-primary bg-primary/10",
          disabled && "opacity-50 cursor-not-allowed"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <div className="flex flex-col items-center justify-center text-center">
          <Upload className={cn(
            "text-gray-400 mb-2",
            size === 'sm' ? "h-6 w-6" : size === 'md' ? "h-8 w-8" : "h-10 w-10"
          )} />
          <p className="text-sm text-gray-600 mb-1">{placeholder}</p>
          <p className="text-xs text-gray-500">
            Max {maxFiles} files, {formatFileSize(maxSize)} each
          </p>
        </div>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleFileInput}
        className="hidden"
        disabled={disabled}
      />

      {/* File List */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium text-gray-900">
              Files ({files.length}/{maxFiles})
            </h4>
            {!autoUpload && (
              <button
                onClick={handleUpload}
                disabled={isUploading || files.every(f => f.status !== 'pending')}
                className="px-3 py-1 bg-primary text-white text-sm rounded hover:bg-primary/90 disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  'Upload All'
                )}
              </button>
            )}
          </div>

          <div className="space-y-2">
            {files.map((file) => {
              const Icon = getFileIcon(file.type);
              
              return (
                <div
                  key={file.id}
                  className="flex items-center space-x-3 p-3 bg-white border rounded-lg"
                >
                  {/* File Icon/Preview */}
                  <div className="flex-shrink-0">
                    {showPreview && file.preview ? (
                      <img
                        src={file.preview}
                        alt={file.name}
                        className="w-10 h-10 object-cover rounded"
                      />
                    ) : (
                      <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                        <Icon className="h-5 w-5 text-gray-500" />
                      </div>
                    )}
                  </div>

                  {/* File Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                    {showFileInfo && (
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.size)} • {file.type}
                      </p>
                    )}
                    
                    {/* Progress Bar */}
                    {showProgress && file.status === 'uploading' && (
                      <div className="mt-1">
                        <div className="w-full bg-gray-200 rounded-full h-1">
                          <div
                            className="bg-primary h-1 rounded-full transition-all duration-300"
                            style={{ width: `${file.progress}%` }}
                          />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {Math.round(file.progress)}% uploaded
                        </p>
                      </div>
                    )}

                    {/* Error Message */}
                    {file.status === 'error' && file.error && (
                      <p className="text-xs text-red-600 mt-1">{file.error}</p>
                    )}
                  </div>

                  {/* Status Icon */}
                  <div className="flex-shrink-0">
                    {file.status === 'success' && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                    {file.status === 'error' && (
                      <AlertCircle className="h-5 w-5 text-red-500" />
                    )}
                    {file.status === 'uploading' && (
                      <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
                    )}
                    {file.status === 'pending' && (
                      <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1">
                    {allowDownload && file.status === 'success' && (
                      <button
                        onClick={() => handleDownload(file)}
                        className="p-1 text-gray-400 hover:text-gray-600"
                        title="Download"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    )}
                    
                    {allowRemove && (
                      <button
                        onClick={() => handleRemove(file.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Messages */}
      {errorMessage && (
        <div className="flex items-center space-x-2 text-red-600 text-sm">
          <AlertCircle className="h-4 w-4" />
          <span>{errorMessage}</span>
        </div>
      )}
      
      {successMessage && (
        <div className="flex items-center space-x-2 text-green-600 text-sm">
          <CheckCircle className="h-4 w-4" />
          <span>{successMessage}</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PRESET CONFIGURATIONS
// ============================================================================

export const FileUploaderPresets = {
  // Image uploader
  imageUploader: {
    accept: 'image/*',
    maxFiles: 5,
    maxSize: 10 * 1024 * 1024, // 10MB
    showPreview: true,
    theme: 'card' as const,
    size: 'lg' as const
  },

  // Document uploader
  documentUploader: {
    accept: '.pdf,.doc,.docx,.txt,.rtf',
    maxFiles: 10,
    maxSize: 50 * 1024 * 1024, // 50MB
    showPreview: false,
    theme: 'default' as const,
    size: 'md' as const
  },

  // Media uploader
  mediaUploader: {
    accept: 'image/*,video/*,audio/*',
    maxFiles: 20,
    maxSize: 100 * 1024 * 1024, // 100MB
    showPreview: true,
    theme: 'modern' as const,
    size: 'lg' as const
  },

  // Avatar uploader
  avatarUploader: {
    accept: 'image/*',
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    showPreview: true,
    theme: 'minimal' as const,
    size: 'sm' as const,
    autoUpload: true
  },

  // Bulk file uploader
  bulkUploader: {
    accept: '*/*',
    maxFiles: 100,
    maxSize: 200 * 1024 * 1024, // 200MB
    showPreview: false,
    theme: 'default' as const,
    size: 'lg' as const,
    chunkSize: 2 * 1024 * 1024 // 2MB chunks
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

export default GenericFileUploader;
