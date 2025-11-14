/**
 * Generic Reusable Document Viewer Component
 * 
 * A production-ready document viewer that can be used in any project.
 * Features: PDF viewer, Office docs, image viewer, text files, code files
 * 
 * Usage:
 * <GenericDocumentViewer
 *   file={file}
 *   type="pdf"
 *   onDownload={handleDownload}
 *   onPrint={handlePrint}
 * />
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Download,
  Printer,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  Fullscreen,
  Minimize2,
  Search,
  BookOpen,
  FileText,
  Image,
  Code,
  File as FileIcon,
  ChevronLeft,
  ChevronRight,
  Settings,
  Eye,
  EyeOff,
  Maximize,
  Minimize
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface DocumentViewerConfig {
  type?: 'pdf' | 'image' | 'text' | 'code' | 'office' | 'auto';
  zoom?: number;
  maxZoom?: number;
  minZoom?: number;
  enableDownload?: boolean;
  enablePrint?: boolean;
  enableFullscreen?: boolean;
  enableSearch?: boolean;
  enableRotation?: boolean;
  enableZoom?: boolean;
  enableNavigation?: boolean;
  showToolbar?: boolean;
  showSidebar?: boolean;
  showThumbnails?: boolean;
  autoFit?: boolean;
  theme?: 'light' | 'dark' | 'auto';
}

export interface DocumentViewerProps {
  file: File | string;
  config?: DocumentViewerConfig;
  onDownload?: (file: File | string) => void;
  onPrint?: (file: File | string) => void;
  onError?: (error: Error) => void;
  className?: string;
  loading?: boolean;
  error?: string;
}

export interface ViewerState {
  zoom: number;
  rotation: number;
  currentPage: number;
  totalPages: number;
  isFullscreen: boolean;
  isSearchVisible: boolean;
  searchTerm: string;
  searchResults: number[];
  currentSearchIndex: number;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const getFileType = (file: File | string): string => {
  if (typeof file === 'string') {
    const extension = file.split('.').pop()?.toLowerCase();
    return extension || '';
  }
  
  const extension = file.name.split('.').pop()?.toLowerCase();
  return extension || '';
};

const getMimeType = (file: File | string): string => {
  if (typeof file === 'string') {
    return 'application/octet-stream';
  }
  return file.type;
};

const isImageFile = (file: File | string): boolean => {
  const mimeType = getMimeType(file);
  return mimeType.startsWith('image/');
};

const isPdfFile = (file: File | string): boolean => {
  const extension = getFileType(file);
  return extension === 'pdf' || getMimeType(file) === 'application/pdf';
};

const isTextFile = (file: File | string): boolean => {
  const mimeType = getMimeType(file);
  const extension = getFileType(file);
  
  return mimeType.startsWith('text/') || 
         ['txt', 'md', 'json', 'xml', 'csv', 'log'].includes(extension);
};

const isCodeFile = (file: File | string): boolean => {
  const extension = getFileType(file);
  const codeExtensions = [
    'js', 'ts', 'jsx', 'tsx', 'html', 'css', 'scss', 'sass', 'less',
    'py', 'java', 'cpp', 'c', 'cs', 'php', 'rb', 'go', 'rs', 'swift',
    'kt', 'dart', 'vue', 'svelte', 'astro'
  ];
  return codeExtensions.includes(extension);
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function GenericDocumentViewer({
  file,
  config = {},
  onDownload,
  onPrint,
  onError,
  className,
  loading = false,
  error
}: DocumentViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const [viewerState, setViewerState] = useState<ViewerState>({
    zoom: config.zoom || 1,
    rotation: 0,
    currentPage: 1,
    totalPages: 1,
    isFullscreen: false,
    isSearchVisible: false,
    searchTerm: '',
    searchResults: [],
    currentSearchIndex: 0
  });
  const [fileContent, setFileContent] = useState<string>('');
  const [fileUrl, setFileUrl] = useState<string>('');
  const [detectedType, setDetectedType] = useState<string>('auto');

  const {
    type = 'auto',
    maxZoom = 3,
    minZoom = 0.5,
    enableDownload = true,
    enablePrint = true,
    enableFullscreen = true,
    enableSearch = true,
    enableRotation = true,
    enableZoom = true,
    enableNavigation = true,
    showToolbar = true,
    showSidebar = false,
    showThumbnails = false,
    autoFit = true,
    theme = 'light'
  } = config;

  // Detect file type
  useEffect(() => {
    if (type === 'auto') {
      if (isPdfFile(file)) {
        setDetectedType('pdf');
      } else if (isImageFile(file)) {
        setDetectedType('image');
      } else if (isCodeFile(file)) {
        setDetectedType('code');
      } else if (isTextFile(file)) {
        setDetectedType('text');
      } else {
        setDetectedType('office');
      }
    } else {
      setDetectedType(type);
    }
  }, [file, type]);

  // Load file content
  useEffect(() => {
    const loadFile = async () => {
      try {
        if (typeof file === 'string') {
          setFileUrl(file);
        } else {
          const url = URL.createObjectURL(file);
          setFileUrl(url);
        }

        // Load text content for text/code files
        if (detectedType === 'text' || detectedType === 'code') {
          if (typeof file === 'string') {
            const response = await fetch(file);
            const text = await response.text();
            setFileContent(text);
          } else {
            const text = await file.text();
            setFileContent(text);
          }
        }
      } catch (err) {
        onError?.(err as Error);
      }
    };

    loadFile();
  }, [file, detectedType, onError]);

  // Zoom functions
  const handleZoomIn = useCallback(() => {
    setViewerState(prev => ({
      ...prev,
      zoom: Math.min(prev.zoom + 0.25, maxZoom)
    }));
  }, [maxZoom]);

  const handleZoomOut = useCallback(() => {
    setViewerState(prev => ({
      ...prev,
      zoom: Math.max(prev.zoom - 0.25, minZoom)
    }));
  }, [minZoom]);

  const handleZoomReset = useCallback(() => {
    setViewerState(prev => ({
      ...prev,
      zoom: 1
    }));
  }, []);

  // Rotation functions
  const handleRotate = useCallback((degrees: number) => {
    setViewerState(prev => ({
      ...prev,
      rotation: (prev.rotation + degrees) % 360
    }));
  }, []);

  // Navigation functions
  const handlePreviousPage = useCallback(() => {
    setViewerState(prev => ({
      ...prev,
      currentPage: Math.max(prev.currentPage - 1, 1)
    }));
  }, []);

  const handleNextPage = useCallback(() => {
    setViewerState(prev => ({
      ...prev,
      currentPage: Math.min(prev.currentPage + 1, prev.totalPages)
    }));
  }, []);

  // Fullscreen functions
  const handleFullscreen = useCallback(() => {
    if (!viewerRef.current) return;

    if (!viewerState.isFullscreen) {
      if (viewerRef.current.requestFullscreen) {
        viewerRef.current.requestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }

    setViewerState(prev => ({
      ...prev,
      isFullscreen: !prev.isFullscreen
    }));
  }, [viewerState.isFullscreen]);

  // Search functions
  const handleSearch = useCallback((term: string) => {
    setViewerState(prev => ({
      ...prev,
      searchTerm: term,
      currentSearchIndex: 0
    }));

    if (term) {
      // Simple text search implementation
      const results: number[] = [];
      const lines = fileContent.split('\n');
      
      lines.forEach((line, index) => {
        if (line.toLowerCase().includes(term.toLowerCase())) {
          results.push(index);
        }
      });

      setViewerState(prev => ({
        ...prev,
        searchResults: results
      }));
    }
  }, [fileContent]);

  // Download function
  const handleDownload = useCallback(() => {
    if (typeof file === 'string') {
      const link = document.createElement('a');
      link.href = file;
      link.download = file.split('/').pop() || 'document';
      link.click();
    } else {
      onDownload?.(file);
    }
  }, [file, onDownload]);

  // Print function
  const handlePrint = useCallback(() => {
    if (typeof file === 'string') {
      window.open(file, '_blank');
    } else {
      onPrint?.(file);
    }
  }, [file, onPrint]);

  // PDF Viewer Component
  const PDFViewer = () => (
    <div className="w-full h-full">
      <iframe
        src={`${fileUrl}#page=${viewerState.currentPage}&zoom=${viewerState.zoom * 100}`}
        className="w-full h-full border-0"
        title="PDF Viewer"
      />
    </div>
  );

  // Image Viewer Component
  const ImageViewer = () => (
    <div className="flex items-center justify-center w-full h-full bg-gray-100">
      <img
        src={fileUrl}
        alt="Document"
        className="max-w-full max-h-full object-contain"
        style={{
          transform: `rotate(${viewerState.rotation}deg) scale(${viewerState.zoom})`,
          transition: 'transform 0.3s ease'
        }}
      />
    </div>
  );

  // Text/Code Viewer Component
  const TextViewer = () => (
    <div className="w-full h-full overflow-auto">
      <pre className={cn(
        "p-4 text-sm font-mono whitespace-pre-wrap",
        theme === 'dark' ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900"
      )}>
        {fileContent}
      </pre>
    </div>
  );

  // Office Document Viewer Component
  const OfficeViewer = () => (
    <div className="flex items-center justify-center w-full h-full bg-gray-100">
      <div className="text-center">
        <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Office Document</h3>
        <p className="text-gray-600 mb-4">
          This document type is not supported for preview.
        </p>
        <div className="space-x-2">
          {enableDownload && (
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-primary text-white rounded hover:bg-primary/90"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </button>
          )}
          {enablePrint && (
            <button
              onClick={handlePrint}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
            >
              <Printer className="h-4 w-4 mr-2" />
              Print
            </button>
          )}
        </div>
      </div>
    </div>
  );

  // Render appropriate viewer
  const renderViewer = () => {
    switch (detectedType) {
      case 'pdf':
        return <PDFViewer />;
      case 'image':
        return <ImageViewer />;
      case 'text':
      case 'code':
        return <TextViewer />;
      case 'office':
        return <OfficeViewer />;
      default:
        return <OfficeViewer />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FileIcon className="h-16 w-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Document</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={viewerRef}
      className={cn(
        "flex flex-col h-full bg-white",
        viewerState.isFullscreen && "fixed inset-0 z-[9999]",
        className
      )}
    >
      {/* Toolbar */}
      {showToolbar && (
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <div className="flex items-center space-x-2">
            {/* Navigation */}
            {enableNavigation && detectedType === 'pdf' && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={handlePreviousPage}
                  disabled={viewerState.currentPage <= 1}
                  className="p-2 rounded hover:bg-gray-200 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                
                <span className="text-sm text-gray-600 px-2">
                  {viewerState.currentPage} / {viewerState.totalPages}
                </span>
                
                <button
                  onClick={handleNextPage}
                  disabled={viewerState.currentPage >= viewerState.totalPages}
                  className="p-2 rounded hover:bg-gray-200 disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Zoom Controls */}
            {enableZoom && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={handleZoomOut}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                
                <span className="text-sm text-gray-600 px-2 min-w-[60px] text-center">
                  {Math.round(viewerState.zoom * 100)}%
                </span>
                
                <button
                  onClick={handleZoomIn}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                
                <button
                  onClick={handleZoomReset}
                  className="px-2 py-1 text-xs border rounded hover:bg-gray-200"
                >
                  Fit
                </button>
              </div>
            )}

            {/* Rotation Controls */}
            {enableRotation && detectedType === 'image' && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleRotate(-90)}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                
                <button
                  onClick={() => handleRotate(90)}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* Search */}
            {enableSearch && (detectedType === 'text' || detectedType === 'code') && (
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setViewerState(prev => ({ ...prev, isSearchVisible: !prev.isSearchVisible }))}
                  className="p-2 rounded hover:bg-gray-200"
                >
                  <Search className="h-4 w-4" />
                </button>
                
                {viewerState.isSearchVisible && (
                  <input
                    type="text"
                    placeholder="Search..."
                    value={viewerState.searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    className="px-2 py-1 text-sm border rounded"
                  />
                )}
              </div>
            )}

            {/* Actions */}
            {enableDownload && (
              <button
                onClick={handleDownload}
                className="p-2 rounded hover:bg-gray-200"
                title="Download"
              >
                <Download className="h-4 w-4" />
              </button>
            )}
            
            {enablePrint && (
              <button
                onClick={handlePrint}
                className="p-2 rounded hover:bg-gray-200"
                title="Print"
              >
                <Printer className="h-4 w-4" />
              </button>
            )}
            
            {enableFullscreen && (
              <button
                onClick={handleFullscreen}
                className="p-2 rounded hover:bg-gray-200"
                title={viewerState.isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
              >
                {viewerState.isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Fullscreen className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Viewer Content */}
      <div className="flex-1 overflow-hidden">
        {renderViewer()}
      </div>

      {/* Search Results */}
      {viewerState.isSearchVisible && viewerState.searchResults.length > 0 && (
        <div className="p-4 border-t bg-gray-50">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {viewerState.searchResults.length} results found
            </span>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewerState(prev => ({ ...prev, currentSearchIndex: Math.max(prev.currentSearchIndex - 1, 0) }))}
                disabled={viewerState.currentSearchIndex <= 0}
                className="p-1 rounded hover:bg-gray-200 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              
              <span className="text-sm text-gray-600">
                {viewerState.currentSearchIndex + 1} of {viewerState.searchResults.length}
              </span>
              
              <button
                onClick={() => setViewerState(prev => ({ ...prev, currentSearchIndex: Math.min(prev.currentSearchIndex + 1, prev.searchResults.length - 1) }))}
                disabled={viewerState.currentSearchIndex >= viewerState.searchResults.length - 1}
                className="p-1 rounded hover:bg-gray-200 disabled:opacity-50"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PRESET CONFIGURATIONS
// ============================================================================

export const DocumentViewerPresets = {
  // PDF viewer
  pdfViewer: {
    type: 'pdf' as const,
    enableDownload: true,
    enablePrint: true,
    enableFullscreen: true,
    enableSearch: false,
    enableRotation: false,
    enableZoom: true,
    enableNavigation: true,
    showToolbar: true,
    showThumbnails: true
  },

  // Image viewer
  imageViewer: {
    type: 'image' as const,
    enableDownload: true,
    enablePrint: true,
    enableFullscreen: true,
    enableSearch: false,
    enableRotation: true,
    enableZoom: true,
    enableNavigation: false,
    showToolbar: true,
    autoFit: true
  },

  // Text viewer
  textViewer: {
    type: 'text' as const,
    enableDownload: true,
    enablePrint: true,
    enableFullscreen: true,
    enableSearch: true,
    enableRotation: false,
    enableZoom: true,
    enableNavigation: false,
    showToolbar: true,
    theme: 'light' as const
  },

  // Code viewer
  codeViewer: {
    type: 'code' as const,
    enableDownload: true,
    enablePrint: false,
    enableFullscreen: true,
    enableSearch: true,
    enableRotation: false,
    enableZoom: true,
    enableNavigation: false,
    showToolbar: true,
    theme: 'dark' as const
  },

  // Office document viewer
  officeViewer: {
    type: 'office' as const,
    enableDownload: true,
    enablePrint: true,
    enableFullscreen: false,
    enableSearch: false,
    enableRotation: false,
    enableZoom: false,
    enableNavigation: false,
    showToolbar: true
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

export default GenericDocumentViewer;
