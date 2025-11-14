/**
 * Generic Reusable File Management System
 * 
 * A comprehensive, production-ready file management system that can be used in any project.
 * 
 * Components:
 * - GenericFileUploader: Drag & drop file upload with progress tracking
 * - GenericFileManager: File browser and organization system
 * - GenericImageEditor: Image editing with crop, resize, filters
 * - GenericDocumentViewer: PDF, Office docs, image viewer
 * - GenericFileSharing: Share links with permissions and analytics
 * 
 * Usage:
 * import { GenericFileUploader, GenericFileManager, GenericImageEditor, GenericDocumentViewer, GenericFileSharing } from '@/components/file-management';
 */

// ============================================================================
// MAIN COMPONENTS
// ============================================================================

export { default as GenericFileUploader } from './GenericFileUploader';
export { default as GenericFileManager } from './GenericFileManager';
export { default as GenericImageEditor } from './GenericImageEditor';
export { default as GenericDocumentViewer } from './GenericDocumentViewer';
export { default as GenericFileSharing } from './GenericFileSharing';
export { default as GenericFileLocking } from './GenericFileLocking';
export { default as GenericFileNotifications } from './GenericFileNotifications';
export { default as GenericFileWorkflow } from './GenericFileWorkflow';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type {
  FileItem,
  UploadConfig,
  FileUploaderProps
} from './GenericFileUploader';

export type {
  FileSystemItem,
  FileManagerConfig,
  FileManagerProps
} from './GenericFileManager';

export type {
  ImageEditorConfig,
  ImageEditorProps,
  FilterPreset
} from './GenericImageEditor';

export type {
  DocumentViewerConfig,
  DocumentViewerProps,
  ViewerState
} from './GenericDocumentViewer';

export type {
  SharePermission,
  ShareSettings,
  ShareLink,
  FileSharingConfig,
  FileSharingProps
} from './GenericFileSharing';

// ============================================================================
// PRESETS & CONFIGURATIONS
// ============================================================================

export {
  FileUploaderPresets
} from './GenericFileUploader';

export {
  FileManagerPresets
} from './GenericFileManager';

export {
  ImageEditorPresets,
  FilterPresets
} from './GenericImageEditor';

export {
  DocumentViewerPresets
} from './GenericDocumentViewer';

export {
  FileSharingPresets,
  SharePermissions
} from './GenericFileSharing';

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

export const FileManagementUtils = {
  // File size formatting
  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // File type detection
  getFileType: (file: File | string): string => {
    if (typeof file === 'string') {
      const extension = file.split('.').pop()?.toLowerCase();
      return extension || '';
    }
    
    const extension = file.name.split('.').pop()?.toLowerCase();
    return extension || '';
  },

  // MIME type detection
  getMimeType: (file: File | string): string => {
    if (typeof file === 'string') {
      return 'application/octet-stream';
    }
    return file.type;
  },

  // File category detection
  getFileCategory: (file: File | string): 'image' | 'video' | 'audio' | 'document' | 'archive' | 'code' | 'other' => {
    const mimeType = typeof file === 'string' ? 'application/octet-stream' : file.type;
    const extension = typeof file === 'string' ? file.split('.').pop()?.toLowerCase() : file.name.split('.').pop()?.toLowerCase();
    
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'document';
    if (mimeType.includes('zip') || mimeType.includes('rar') || mimeType.includes('tar')) return 'archive';
    
    const codeExtensions = ['js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'sass', 'less', 'py', 'java', 'cpp', 'c', 'cs', 'php', 'rb', 'go', 'rs', 'swift', 'kt', 'dart', 'vue', 'svelte', 'astro'];
    if (extension && codeExtensions.includes(extension)) return 'code';
    
    return 'other';
  },

  // File icon mapping
  getFileIcon: (file: File | string) => {
    const category = FileManagementUtils.getFileCategory(file);
    
    const iconMap = {
      image: '🖼️',
      video: '🎥',
      audio: '🎵',
      document: '📄',
      archive: '📦',
      code: '💻',
      other: '📁'
    };
    
    return iconMap[category];
  },

  // Generate file preview
  generatePreview: async (file: File): Promise<string> => {
    return new Promise((resolve) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
      } else {
        resolve('');
      }
    });
  },

  // Validate file
  validateFile: (file: File, config: {
    maxSize?: number;
    allowedTypes?: string[];
    allowedExtensions?: string[];
  }): { isValid: boolean; error?: string } => {
    const { maxSize, allowedTypes, allowedExtensions } = config;
    
    // Check file size
    if (maxSize && file.size > maxSize) {
      return {
        isValid: false,
        error: `File size exceeds ${FileManagementUtils.formatFileSize(maxSize)} limit`
      };
    }
    
    // Check MIME type
    if (allowedTypes && !allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: `File type ${file.type} is not allowed`
      };
    }
    
    // Check file extension
    if (allowedExtensions) {
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || !allowedExtensions.includes(extension)) {
        return {
          isValid: false,
          error: `File extension .${extension} is not allowed`
        };
      }
    }
    
    return { isValid: true };
  },

  // Generate unique file ID
  generateFileId: (): string => {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  },

  // Format date
  formatDate: (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  },

  // Generate share link
  generateShareLink: (fileId: string, baseUrl?: string): string => {
    const base = baseUrl || window.location.origin;
    return `${base}/share/${fileId}`;
  },

  // Parse share link
  parseShareLink: (url: string): { fileId: string; isValid: boolean } => {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/');
      const fileId = pathParts[pathParts.length - 1] || '';
      
      return {
        fileId,
        isValid: fileId.length > 0
      };
    } catch {
      return {
        fileId: '',
        isValid: false
      };
    }
  }
};

// ============================================================================
// COMMON CONFIGURATIONS
// ============================================================================

export const CommonFileConfigs = {
  // Image upload config
  imageUpload: {
    maxFiles: 10,
    maxSize: 10 * 1024 * 1024, // 10MB
    accept: 'image/*',
    showPreview: true,
    autoUpload: false
  },

  // Document upload config
  documentUpload: {
    maxFiles: 20,
    maxSize: 50 * 1024 * 1024, // 50MB
    accept: '.pdf,.doc,.docx,.txt,.rtf,.xls,.xlsx,.ppt,.pptx',
    showPreview: false,
    autoUpload: false
  },

  // Media upload config
  mediaUpload: {
    maxFiles: 50,
    maxSize: 100 * 1024 * 1024, // 100MB
    accept: 'image/*,video/*,audio/*',
    showPreview: true,
    autoUpload: false
  },

  // Avatar upload config
  avatarUpload: {
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024, // 5MB
    accept: 'image/*',
    showPreview: true,
    autoUpload: true
  },

  // Bulk upload config
  bulkUpload: {
    maxFiles: 100,
    maxSize: 200 * 1024 * 1024, // 200MB
    accept: '*/*',
    showPreview: false,
    autoUpload: false,
    chunkSize: 2 * 1024 * 1024 // 2MB chunks
  }
};

// ============================================================================
// THEME CONFIGURATIONS
// ============================================================================

export const FileManagementThemes = {
  default: {
    primary: 'bg-white border border-gray-200',
    secondary: 'bg-gray-50 border border-gray-200',
    accent: 'bg-primary text-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    hover: 'hover:bg-gray-100'
  },
  
  minimal: {
    primary: 'bg-transparent border-0',
    secondary: 'bg-transparent border-0',
    accent: 'bg-primary text-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    hover: 'hover:bg-gray-50'
  },
  
  modern: {
    primary: 'bg-gray-50 border border-gray-200 rounded-lg',
    secondary: 'bg-white border border-gray-200 rounded-lg',
    accent: 'bg-primary text-white',
    text: 'text-gray-900',
    textSecondary: 'text-gray-600',
    hover: 'hover:bg-gray-100'
  },
  
  dark: {
    primary: 'bg-gray-900 border border-gray-700',
    secondary: 'bg-gray-800 border border-gray-700',
    accent: 'bg-primary text-white',
    text: 'text-white',
    textSecondary: 'text-gray-400',
    hover: 'hover:bg-gray-800'
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

// All components, types, presets, and utilities are exported above
// No default export needed as everything is available as named exports
