/**
 * Generic Image Gallery Component
 * 
 * A flexible image gallery component with lightbox support
 */

import React, { useState } from 'react';
import { X, ZoomIn, Download } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ImageItem {
  id: string;
  src: string;
  alt: string;
  thumbnail?: string;
  caption?: string;
}

export interface GenericImageGalleryProps {
  images: ImageItem[];
  columns?: number;
  gap?: number;
  showLightbox?: boolean;
  showDownload?: boolean;
  showCaption?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'grid' | 'masonry' | 'carousel';
  className?: string;
  onImageClick?: (image: ImageItem, index: number) => void;
}

export const GenericImageGallery: React.FC<GenericImageGalleryProps> = ({
  images,
  columns = 3,
  gap = 4,
  showLightbox = true,
  showDownload = false,
  showCaption = true,
  size = 'md',
  variant = 'grid',
  className,
  onImageClick,
}) => {
  const [selectedImage, setSelectedImage] = useState<{ image: ImageItem; index: number } | null>(null);

  const sizeClasses = {
    sm: {
      image: 'h-32',
      thumbnail: 'h-16',
    },
    md: {
      image: 'h-48',
      thumbnail: 'h-20',
    },
    lg: {
      image: 'h-64',
      thumbnail: 'h-24',
    },
  };

  const handleImageClick = (image: ImageItem, index: number) => {
    if (showLightbox) {
      setSelectedImage({ image, index });
    }
    onImageClick?.(image, index);
  };

  const handleCloseLightbox = () => {
    setSelectedImage(null);
  };

  const handleNext = () => {
    if (selectedImage) {
      const nextIndex = (selectedImage.index + 1) % images.length;
      setSelectedImage({ image: images[nextIndex], index: nextIndex });
    }
  };

  const handlePrevious = () => {
    if (selectedImage) {
      const prevIndex = (selectedImage.index - 1 + images.length) % images.length;
      setSelectedImage({ image: images[prevIndex], index: prevIndex });
    }
  };

  const handleDownload = (image: ImageItem) => {
    const link = document.createElement('a');
    link.href = image.src;
    link.download = image.alt || 'image';
    link.click();
  };

  return (
    <>
      <div
        className={cn(
          'grid',
          variant === 'grid' && `grid-cols-${columns}`,
          `gap-${gap}`,
          className
        )}
      >
        {images.map((image, index) => (
          <div
            key={image.id}
            className={cn(
              'relative group cursor-pointer overflow-hidden rounded-lg',
              variant === 'masonry' && 'break-inside-avoid'
            )}
            onClick={() => handleImageClick(image, index)}
          >
            <img
              src={image.thumbnail || image.src}
              alt={image.alt}
              className={cn(
                'w-full object-cover transition-transform duration-300 group-hover:scale-110',
                sizeClasses[size].image
              )}
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
              <ZoomIn className="h-8 w-8 text-white" />
            </div>
            {showCaption && image.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-2 text-sm">
                {image.caption}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {showLightbox && selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={handleCloseLightbox}
        >
          <button
            onClick={handleCloseLightbox}
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
          >
            <X className="h-8 w-8" />
          </button>
          
          <div className="relative max-w-7xl max-h-full">
            <img
              src={selectedImage.image.src}
              alt={selectedImage.image.alt}
              className="max-w-full max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            
            {showCaption && selectedImage.image.caption && (
              <div className="absolute bottom-0 left-0 right-0 bg-black/70 text-white p-4">
                {selectedImage.image.caption}
              </div>
            )}
            
            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevious();
                  }}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300"
                >
                  ←
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300"
                >
                  →
                </button>
              </>
            )}
            
            {showDownload && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDownload(selectedImage.image);
                }}
                className="absolute bottom-4 right-4 text-white hover:text-gray-300"
              >
                <Download className="h-6 w-6" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default GenericImageGallery;
