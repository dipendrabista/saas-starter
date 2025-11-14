/**
 * Generic QR Code Component
 * 
 * A QR code generator and display component
 */

import React, { useState, useEffect } from 'react';
import { Download, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { GenericCopyButton } from './GenericCopyButton';

export interface GenericQRCodeProps {
  data: string;
  size?: number;
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  showDownload?: boolean;
  showCopy?: boolean;
  showData?: boolean;
  sizeVariant?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const GenericQRCode: React.FC<GenericQRCodeProps> = ({
  data,
  size = 200,
  errorCorrectionLevel = 'M',
  showDownload = true,
  showCopy = true,
  showData = false,
  sizeVariant = 'md',
  className,
}) => {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  const sizeClasses = {
    sm: 150,
    md: 200,
    lg: 300,
  };

  const actualSize = sizeClasses[sizeVariant] || size;

  useEffect(() => {
    // Generate QR code using a QR code API service
    // For production, use a library like 'qrcode.react' or 'react-qr-code'
    const encodedData = encodeURIComponent(data);
    const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${actualSize}x${actualSize}&data=${encodedData}&ecc=${errorCorrectionLevel}`;
    
    setQrCodeUrl(qrApiUrl);
  }, [data, actualSize, errorCorrectionLevel]);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `qrcode-${Date.now()}.png`;
    link.click();
  };

  return (
    <div className={cn('flex flex-col items-center space-y-4', className)}>
      {qrCodeUrl && (
        <div className="p-4 bg-white rounded-lg shadow-lg border border-gray-200">
          <img
            src={qrCodeUrl}
            alt="QR Code"
            className="max-w-full h-auto"
            style={{ width: `${actualSize}px`, height: `${actualSize}px` }}
          />
        </div>
      )}

      {showData && (
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-2">Data:</p>
          <p className="text-xs text-gray-800 font-mono break-all max-w-xs">
            {data}
          </p>
        </div>
      )}

      <div className="flex items-center space-x-2">
        {showDownload && (
          <button
            onClick={handleDownload}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
          >
            <Download className="h-4 w-4" />
            <span>Download</span>
          </button>
        )}

        {showCopy && (
          <GenericCopyButton
            text={data}
            label="Copy"
            size="sm"
            variant="outline"
            showText={true}
          />
        )}
      </div>
    </div>
  );
};

export default GenericQRCode;
