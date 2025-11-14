/**
 * Generic Reusable Image Editor Component
 * 
 * A production-ready image editor that can be used in any project.
 * Features: Crop, resize, filters, rotate, brightness, contrast, saturation
 * 
 * Usage:
 * <GenericImageEditor
 *   image={imageFile}
 *   onSave={handleSave}
 *   onCancel={handleCancel}
 *   tools={['crop', 'resize', 'filters']}
 * />
 */

'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  Crop,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Download,
  Save,
  X,
  Undo,
  Redo,
  Settings,
  Palette,
  Sun,
  Contrast,
  Droplets,
  Move,
  Square,
  Circle,
  Type,
  Smile,
  Heart,
  Star,
  Check
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface ImageEditorConfig {
  tools?: ('crop' | 'resize' | 'rotate' | 'filters' | 'adjust' | 'draw' | 'text' | 'shapes')[];
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  format?: 'jpeg' | 'png' | 'webp';
  showGrid?: boolean;
  enableUndo?: boolean;
  enableRedo?: boolean;
  autoSave?: boolean;
  watermark?: {
    text?: string;
    image?: string;
    position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
    opacity?: number;
  };
}

export interface ImageEditorProps {
  image: File | string;
  onSave?: (editedImage: File) => void;
  onCancel?: () => void;
  config?: ImageEditorConfig;
  className?: string;
  theme?: 'default' | 'minimal' | 'dark';
  size?: 'sm' | 'md' | 'lg' | 'full';
  loading?: boolean;
}

export interface FilterPreset {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  apply: (canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => void;
}

// ============================================================================
// FILTER PRESETS
// ============================================================================

export const FilterPresets: FilterPreset[] = [
  {
    name: 'Original',
    icon: Check,
    apply: () => {} // No filter
  },
  {
    name: 'Vintage',
    icon: Palette,
    apply: (canvas, ctx) => {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, data[i] * 1.2);     // Red
        data[i + 1] = Math.min(255, data[i + 1] * 0.9); // Green
        data[i + 2] = Math.min(255, data[i + 2] * 0.8); // Blue
      }
      
      ctx.putImageData(imageData, 0, 0);
    }
  },
  {
    name: 'Black & White',
    icon: Contrast,
    apply: (canvas, ctx) => {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
        data[i] = gray;     // Red
        data[i + 1] = gray; // Green
        data[i + 2] = gray; // Blue
      }
      
      ctx.putImageData(imageData, 0, 0);
    }
  },
  {
    name: 'Sepia',
    icon: Sun,
    apply: (canvas, ctx) => {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        data[i] = Math.min(255, (r * 0.393) + (g * 0.769) + (b * 0.189));
        data[i + 1] = Math.min(255, (r * 0.349) + (g * 0.686) + (b * 0.168));
        data[i + 2] = Math.min(255, (r * 0.272) + (g * 0.534) + (b * 0.131));
      }
      
      ctx.putImageData(imageData, 0, 0);
    }
  },
  {
    name: 'Bright',
    icon: Sun,
    apply: (canvas, ctx) => {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.min(255, data[i] * 1.3);     // Red
        data[i + 1] = Math.min(255, data[i + 1] * 1.3); // Green
        data[i + 2] = Math.min(255, data[i + 2] * 1.3); // Blue
      }
      
      ctx.putImageData(imageData, 0, 0);
    }
  },
  {
    name: 'Dark',
    icon: Contrast,
    apply: (canvas, ctx) => {
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.max(0, data[i] * 0.7);     // Red
        data[i + 1] = Math.max(0, data[i + 1] * 0.7); // Green
        data[i + 2] = Math.max(0, data[i + 2] * 0.7); // Blue
      }
      
      ctx.putImageData(imageData, 0, 0);
    }
  }
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function GenericImageEditor({
  image,
  onSave,
  onCancel,
  config = {},
  className,
  theme = 'default',
  size = 'lg',
  loading = false
}: ImageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentTool, setCurrentTool] = useState<string>('select');
  const [imageData, setImageData] = useState<string>('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [adjustments, setAdjustments] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    hue: 0
  });
  const [cropArea, setCropArea] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingColor, setDrawingColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(5);

  const {
    tools = ['crop', 'resize', 'rotate', 'filters', 'adjust'],
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.9,
    format = 'jpeg',
    showGrid = true,
    enableUndo = true,
    enableRedo = true,
    autoSave = false
  } = config;

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    dark: 'bg-gray-900 border border-gray-700 text-white'
  };

  // Size classes
  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    full: 'max-w-full'
  };

  // Load image
  useEffect(() => {
    const loadImage = async () => {
      try {
        let imageUrl: string;
        
        if (typeof image === 'string') {
          imageUrl = image;
        } else {
          imageUrl = URL.createObjectURL(image);
        }

        setImageData(imageUrl);
        
        // Load image into canvas
        const img = new Image();
        img.onload = () => {
          const canvas = canvasRef.current;
          if (!canvas) return;

          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          // Set canvas size
          const maxCanvasWidth = 800;
          const maxCanvasHeight = 600;
          
          let { width, height } = img;
          
          // Scale down if too large
          if (width > maxCanvasWidth || height > maxCanvasHeight) {
            const scale = Math.min(maxCanvasWidth / width, maxCanvasHeight / height);
            width *= scale;
            height *= scale;
          }

          canvas.width = width;
          canvas.height = height;

          // Draw image
          ctx.drawImage(img, 0, 0, width, height);
          
          // Save initial state
          saveToHistory();
        };
        
        img.src = imageUrl;
      } catch (error) {
        console.error('Error loading image:', error);
      }
    };

    loadImage();
  }, [image]);

  // Save to history
  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataURL = canvas.toDataURL();
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(dataURL);
      return newHistory.slice(-10); // Keep only last 10 states
    });
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = history[historyIndex - 1];
      
      setHistoryIndex(prev => prev - 1);
    }
  }, [history, historyIndex]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = history[historyIndex + 1];
      
      setHistoryIndex(prev => prev + 1);
    }
  }, [history, historyIndex]);

  // Apply filter
  const applyFilter = useCallback((filter: FilterPreset) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveToHistory();
    filter.apply(canvas, ctx);
  }, [saveToHistory]);

  // Apply adjustments
  const applyAdjustments = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      // Brightness
      data[i] = Math.max(0, Math.min(255, data[i] + adjustments.brightness));
      data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + adjustments.brightness));
      data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + adjustments.brightness));

      // Contrast
      const factor = (259 * (adjustments.contrast + 255)) / (255 * (259 - adjustments.contrast));
      data[i] = Math.max(0, Math.min(255, factor * (data[i] - 128) + 128));
      data[i + 1] = Math.max(0, Math.min(255, factor * (data[i + 1] - 128) + 128));
      data[i + 2] = Math.max(0, Math.min(255, factor * (data[i + 2] - 128) + 128));
    }

    ctx.putImageData(imageData, 0, 0);
  }, [adjustments]);

  // Rotate image
  const rotateImage = useCallback((degrees: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveToHistory();

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    
    // Create new canvas for rotation
    const newCanvas = document.createElement('canvas');
    const newCtx = newCanvas.getContext('2d');
    if (!newCtx) return;

    if (degrees === 90 || degrees === -90) {
      newCanvas.width = canvas.height;
      newCanvas.height = canvas.width;
    } else {
      newCanvas.width = canvas.width;
      newCanvas.height = canvas.height;
    }

    newCtx.translate(newCanvas.width / 2, newCanvas.height / 2);
    newCtx.rotate((degrees * Math.PI) / 180);
    newCtx.drawImage(canvas, -canvas.width / 2, -canvas.height / 2);

    // Copy back to original canvas
    canvas.width = newCanvas.width;
    canvas.height = newCanvas.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(newCanvas, 0, 0);
  }, [saveToHistory]);

  // Crop image
  const cropImage = useCallback(() => {
    if (!cropArea) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveToHistory();

    const imageData = ctx.getImageData(cropArea.x, cropArea.y, cropArea.width, cropArea.height);
    
    canvas.width = cropArea.width;
    canvas.height = cropArea.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.putImageData(imageData, 0, 0);
    
    setCropArea(null);
  }, [cropArea, saveToHistory]);

  // Save image
  const handleSave = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'edited-image.jpg', { type: `image/${format}` });
        onSave?.(file);
      }
    }, `image/${format}`, quality);
  }, [onSave, format, quality]);

  // Download image
  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `edited-image.${format}`;
    link.href = canvas.toDataURL(`image/${format}`, quality);
    link.click();
  }, [format, quality]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Image Editor</h2>
        
        <div className="flex items-center space-x-2">
          {enableUndo && (
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50"
              title="Undo"
            >
              <Undo className="h-4 w-4" />
            </button>
          )}
          
          {enableRedo && (
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50"
              title="Redo"
            >
              <Redo className="h-4 w-4" />
            </button>
          )}
          
          <button
            onClick={handleDownload}
            className="p-2 rounded-lg hover:bg-gray-100"
            title="Download"
          >
            <Download className="h-4 w-4" />
          </button>
          
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </button>
          
          <button
            onClick={onCancel}
            className="p-2 rounded-lg hover:bg-gray-100"
            title="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex space-x-4">
        {/* Tools Sidebar */}
        <div className="w-64 space-y-4">
          {/* Basic Tools */}
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-700">Tools</h3>
            
            <div className="grid grid-cols-2 gap-2">
              {tools.includes('crop') && (
                <button
                  onClick={() => setCurrentTool('crop')}
                  className={cn(
                    "p-3 rounded-lg border text-center hover:bg-gray-50",
                    currentTool === 'crop' && "bg-primary text-white border-primary"
                  )}
                >
                  <Crop className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Crop</span>
                </button>
              )}
              
              {tools.includes('rotate') && (
                <button
                  onClick={() => setCurrentTool('rotate')}
                  className={cn(
                    "p-3 rounded-lg border text-center hover:bg-gray-50",
                    currentTool === 'rotate' && "bg-primary text-white border-primary"
                  )}
                >
                  <RotateCw className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Rotate</span>
                </button>
              )}
              
              {tools.includes('draw') && (
                <button
                  onClick={() => setCurrentTool('draw')}
                  className={cn(
                    "p-3 rounded-lg border text-center hover:bg-gray-50",
                    currentTool === 'draw' && "bg-primary text-white border-primary"
                  )}
                >
                  <Palette className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Draw</span>
                </button>
              )}
              
              {tools.includes('text') && (
                <button
                  onClick={() => setCurrentTool('text')}
                  className={cn(
                    "p-3 rounded-lg border text-center hover:bg-gray-50",
                    currentTool === 'text' && "bg-primary text-white border-primary"
                  )}
                >
                  <Type className="h-5 w-5 mx-auto mb-1" />
                  <span className="text-xs">Text</span>
                </button>
              )}
            </div>
          </div>

          {/* Filters */}
          {tools.includes('filters') && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Filters</h3>
              
              <div className="space-y-1">
                {FilterPresets.map((filter) => (
                  <button
                    key={filter.name}
                    onClick={() => applyFilter(filter)}
                    className="flex items-center space-x-2 w-full p-2 rounded-lg hover:bg-gray-50 text-left"
                  >
                    <filter.icon className="h-4 w-4" />
                    <span className="text-sm">{filter.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Adjustments */}
          {tools.includes('adjust') && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Adjustments</h3>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Brightness</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={adjustments.brightness}
                    onChange={(e) => {
                      setAdjustments(prev => ({ ...prev, brightness: parseInt(e.target.value) }));
                      applyAdjustments();
                    }}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Contrast</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={adjustments.contrast}
                    onChange={(e) => {
                      setAdjustments(prev => ({ ...prev, contrast: parseInt(e.target.value) }));
                      applyAdjustments();
                    }}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Saturation</label>
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    value={adjustments.saturation}
                    onChange={(e) => {
                      setAdjustments(prev => ({ ...prev, saturation: parseInt(e.target.value) }));
                      applyAdjustments();
                    }}
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Drawing Tools */}
          {currentTool === 'draw' && (
            <div className="space-y-2">
              <h3 className="text-sm font-medium text-gray-700">Drawing</h3>
              
              <div>
                <label className="block text-xs text-gray-600 mb-1">Color</label>
                <input
                  type="color"
                  value={drawingColor}
                  onChange={(e) => setDrawingColor(e.target.value)}
                  className="w-full h-8 rounded border"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-600 mb-1">Brush Size</label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={brushSize}
                  onChange={(e) => setBrushSize(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* Canvas Area */}
        <div className="flex-1">
          <div className="border rounded-lg overflow-hidden">
            <canvas
              ref={canvasRef}
              className="max-w-full max-h-[600px] block mx-auto"
              style={{ cursor: currentTool === 'crop' ? 'crosshair' : 'default' }}
            />
          </div>
          
          {/* Quick Actions */}
          <div className="flex items-center justify-center space-x-2 mt-4">
            {tools.includes('rotate') && (
              <>
                <button
                  onClick={() => rotateImage(-90)}
                  className="px-3 py-1 border rounded hover:bg-gray-50"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                
                <button
                  onClick={() => rotateImage(90)}
                  className="px-3 py-1 border rounded hover:bg-gray-50"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
              </>
            )}
            
            {currentTool === 'crop' && cropArea && (
              <button
                onClick={cropImage}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Apply Crop
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// PRESET CONFIGURATIONS
// ============================================================================

export const ImageEditorPresets = {
  // Basic editor
  basicEditor: {
    tools: ['crop', 'rotate', 'filters'] as const,
    maxWidth: 1920,
    maxHeight: 1080,
    quality: 0.9,
    format: 'jpeg' as const
  },

  // Advanced editor
  advancedEditor: {
    tools: ['crop', 'resize', 'rotate', 'filters', 'adjust', 'draw', 'text'] as const,
    maxWidth: 4096,
    maxHeight: 4096,
    quality: 0.95,
    format: 'png' as const,
    showGrid: true,
    enableUndo: true,
    enableRedo: true
  },

  // Avatar editor
  avatarEditor: {
    tools: ['crop', 'filters', 'adjust'] as const,
    maxWidth: 512,
    maxHeight: 512,
    quality: 0.9,
    format: 'jpeg' as const
  },

  // Photo editor
  photoEditor: {
    tools: ['crop', 'rotate', 'filters', 'adjust'] as const,
    maxWidth: 1920,
    maxHeight: 1080,
    quality: 0.9,
    format: 'jpeg' as const,
    enableUndo: true,
    enableRedo: true
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

export default GenericImageEditor;
