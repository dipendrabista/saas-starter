/**
 * Generic Reusable File Sharing Component
 * 
 * A production-ready file sharing system that can be used in any project.
 * Features: Share links, permissions, expiration, password protection, analytics
 * 
 * Usage:
 * <GenericFileSharing
 *   file={file}
 *   onShare={handleShare}
 *   onRevoke={handleRevoke}
 *   permissions={['view', 'download']}
 * />
 */

'use client';

import React, { useState, useCallback, useMemo } from 'react';
import {
  Share2,
  Link,
  Copy,
  Eye,
  EyeOff,
  Download,
  Calendar,
  Clock,
  Users,
  Lock,
  Unlock,
  Settings,
  Trash2,
  Edit,
  BarChart3,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Info,
  Globe,
  Shield,
  Mail,
  MessageSquare,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  File as FileIcon,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface SharePermission {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export interface ShareSettings {
  permissions: string[];
  expiresAt?: Date;
  password?: string;
  allowDownload: boolean;
  allowPreview: boolean;
  allowComments: boolean;
  maxDownloads?: number;
  requireEmail: boolean;
  notifyOnAccess: boolean;
  watermark?: string;
  analytics: boolean;
}

export interface ShareLink {
  id: string;
  url: string;
  shortUrl: string;
  password?: string;
  expiresAt?: Date;
  permissions: string[];
  settings: ShareSettings;
  createdAt: Date;
  createdBy: string;
  accessCount: number;
  downloadCount: number;
  isActive: boolean;
  metadata: {
    fileName: string;
    fileSize: number;
    fileType: string;
    thumbnail?: string;
  };
}

export interface FileSharingConfig {
  defaultPermissions?: string[];
  defaultExpiration?: number; // days
  allowPasswordProtection?: boolean;
  allowExpiration?: boolean;
  allowAnalytics?: boolean;
  allowWatermark?: boolean;
  maxFileSize?: number;
  allowedFileTypes?: string[];
  enableSocialSharing?: boolean;
  enableEmailSharing?: boolean;
  enableQRCode?: boolean;
  showPreview?: boolean;
  showAnalytics?: boolean;
}

export interface FileSharingProps {
  file: File | ShareLink;
  onShare?: (shareLink: ShareLink) => void;
  onRevoke?: (shareId: string) => void;
  onUpdate?: (shareId: string, settings: ShareSettings) => void;
  config?: FileSharingConfig;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

// ============================================================================
// PERMISSION PRESETS
// ============================================================================

export const SharePermissions: SharePermission[] = [
  {
    id: 'view',
    name: 'View Only',
    description: 'Can view the file but not download',
    icon: Eye
  },
  {
    id: 'download',
    name: 'Download',
    description: 'Can download the file',
    icon: Download
  },
  {
    id: 'comment',
    name: 'Comment',
    description: 'Can add comments to the file',
    icon: MessageSquare
  },
  {
    id: 'edit',
    name: 'Edit',
    description: 'Can edit the file (if supported)',
    icon: Edit
  },
  {
    id: 'share',
    name: 'Reshare',
    description: 'Can create new share links',
    icon: Share2
  }
];

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function GenericFileSharing({
  file,
  onShare,
  onRevoke,
  onUpdate,
  config = {},
  className,
  theme = 'default',
  size = 'md',
  loading = false
}: FileSharingProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [shareSettings, setShareSettings] = useState<ShareSettings>({
    permissions: config.defaultPermissions || ['view'],
    allowDownload: true,
    allowPreview: true,
    allowComments: false,
    requireEmail: false,
    notifyOnAccess: false,
    analytics: config.allowAnalytics || false
  });
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [activeTab, setActiveTab] = useState<'create' | 'manage' | 'analytics'>('create');
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  const {
    defaultExpiration = 30,
    allowPasswordProtection = true,
    allowExpiration = true,
    allowAnalytics = true,
    allowWatermark = false,
    enableSocialSharing = true,
    enableEmailSharing = true,
    enableQRCode = true,
    showPreview = true,
    showAnalytics = true
  } = config;

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-gray-50 border border-gray-200 rounded-lg'
  };

  // Size classes
  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  // Generate share link
  const generateShareLink = useCallback(() => {
    const baseUrl = window.location.origin;
    const shareId = Math.random().toString(36).substr(2, 9);
    const shareUrl = `${baseUrl}/share/${shareId}`;
    
    const newShareLink: ShareLink = {
      id: shareId,
      url: shareUrl,
      shortUrl: shareUrl, // In real app, this would be shortened
      password: shareSettings.password,
      expiresAt: shareSettings.expiresAt,
      permissions: shareSettings.permissions,
      settings: { ...shareSettings },
      createdAt: new Date(),
      createdBy: 'current-user', // In real app, get from auth context
      accessCount: 0,
      downloadCount: 0,
      isActive: true,
      metadata: {
        fileName: typeof file === 'string' ? 'Shared File' : 
          'name' in file ? file.name : file.metadata.fileName,
        fileSize: typeof file === 'string' ? 0 : 
          'size' in file ? file.size : file.metadata.fileSize,
        fileType: typeof file === 'string' ? 'unknown' : 
          'type' in file ? file.type : file.metadata.fileType,
        thumbnail: undefined // In real app, generate thumbnail
      }
    };

    setShareLinks(prev => [newShareLink, ...prev]);
    onShare?.(newShareLink);
    
    return newShareLink;
  }, [file, shareSettings, onShare]);

  // Copy link to clipboard
  const copyToClipboard = useCallback(async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(url);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  }, []);

  // Revoke share link
  const revokeShareLink = useCallback((shareId: string) => {
    setShareLinks(prev => prev.map(link => 
      link.id === shareId ? { ...link, isActive: false } : link
    ));
    onRevoke?.(shareId);
  }, [onRevoke]);

  // Update share settings
  const updateShareSettings = useCallback((shareId: string, newSettings: ShareSettings) => {
    setShareLinks(prev => prev.map(link => 
      link.id === shareId ? { ...link, settings: newSettings } : link
    ));
    onUpdate?.(shareId, newSettings);
  }, [onUpdate]);

  // Social sharing
  const shareToSocial = useCallback((platform: string, url: string) => {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent('Check out this file');
    
    let shareUrl = '';
    
    switch (platform) {
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
        break;
      case 'whatsapp':
        shareUrl = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
        break;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
    }
  }, []);

  // Email sharing
  const shareViaEmail = useCallback((url: string) => {
    const subject = encodeURIComponent('Shared File');
    const body = encodeURIComponent(`Check out this file: ${url}`);
    const mailtoUrl = `mailto:?subject=${subject}&body=${body}`;
    
    window.location.href = mailtoUrl;
  }, []);

  // Format file size
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Get permission icon
  const getPermissionIcon = (permissionId: string) => {
    const permission = SharePermissions.find(p => p.id === permissionId);
    return permission?.icon || Eye;
  };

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
      <div className="flex items-center justify-between">
        <h2 className={cn("font-semibold text-gray-900", sizeClasses[size])}>
          Share File
        </h2>
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          <Share2 className="h-4 w-4" />
          <span>Share</span>
        </button>
      </div>

      {/* File Info */}
      {showPreview && (
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
              <FileIcon className="h-6 w-6 text-gray-500" />
            </div>
            
            <div className="flex-1">
              <h3 className="font-medium text-gray-900">
                {typeof file === 'string' ? 'Shared File' : 
                  'name' in file ? file.name : file.metadata.fileName}
              </h3>
              <p className="text-sm text-gray-500">
                {typeof file === 'string' ? 'Unknown size' : 
                  'size' in file ? formatFileSize(file.size) : formatFileSize(file.metadata.fileSize)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
          <div className={cn(
            "w-full max-w-2xl bg-white rounded-lg shadow-lg max-h-[90vh] flex flex-col",
            themeClasses[theme]
          )}>
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">Share File</h3>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveTab('create')}
                  className={cn(
                    "px-3 py-1 rounded text-sm",
                    activeTab === 'create' ? "bg-primary text-white" : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  Create Link
                </button>
                
                <button
                  onClick={() => setActiveTab('manage')}
                  className={cn(
                    "px-3 py-1 rounded text-sm",
                    activeTab === 'manage' ? "bg-primary text-white" : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  Manage Links
                </button>
                
                {showAnalytics && (
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={cn(
                      "px-3 py-1 rounded text-sm",
                      activeTab === 'analytics' ? "bg-primary text-white" : "text-gray-600 hover:bg-gray-100"
                    )}
                  >
                    Analytics
                  </button>
                )}
                
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded hover:bg-gray-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto flex-1">
              {activeTab === 'create' && (
                <div className="space-y-6">
                  {/* Permissions */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3">Permissions</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {SharePermissions.map((permission) => {
                        const Icon = permission.icon;
                        const isSelected = shareSettings.permissions.includes(permission.id);
                        
                        return (
                          <label
                            key={permission.id}
                            className={cn(
                              "flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-all",
                              isSelected ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300"
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setShareSettings(prev => ({
                                    ...prev,
                                    permissions: [...prev.permissions, permission.id]
                                  }));
                                } else {
                                  setShareSettings(prev => ({
                                    ...prev,
                                    permissions: prev.permissions.filter(p => p !== permission.id)
                                  }));
                                }
                              }}
                              className="rounded border-gray-300"
                            />
                            
                            <Icon className="h-5 w-5 text-gray-500" />
                            
                            <div>
                              <p className="font-medium text-gray-900">{permission.name}</p>
                              <p className="text-sm text-gray-500">{permission.description}</p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Advanced Settings */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Advanced Settings</h4>
                    
                    {/* Password Protection */}
                    {allowPasswordProtection && (
                      <div>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={!!shareSettings.password}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setShareSettings(prev => ({ ...prev, password: '' }));
                              } else {
                                setShareSettings(prev => ({ ...prev, password: undefined }));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm font-medium text-gray-900">Password Protection</span>
                        </label>
                        
                        {shareSettings.password !== undefined && (
                          <input
                            type="password"
                            placeholder="Enter password"
                            value={shareSettings.password || ''}
                            onChange={(e) => setShareSettings(prev => ({ ...prev, password: e.target.value }))}
                            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        )}
                      </div>
                    )}

                    {/* Expiration */}
                    {allowExpiration && (
                      <div>
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={!!shareSettings.expiresAt}
                            onChange={(e) => {
                              if (e.target.checked) {
                                const expiresAt = new Date();
                                expiresAt.setDate(expiresAt.getDate() + defaultExpiration);
                                setShareSettings(prev => ({ ...prev, expiresAt }));
                              } else {
                                setShareSettings(prev => ({ ...prev, expiresAt: undefined }));
                              }
                            }}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm font-medium text-gray-900">Set Expiration</span>
                        </label>
                        
                        {shareSettings.expiresAt && (
                          <input
                            type="datetime-local"
                            value={shareSettings.expiresAt.toISOString().slice(0, 16)}
                            onChange={(e) => setShareSettings(prev => ({ ...prev, expiresAt: new Date(e.target.value) }))}
                            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                          />
                        )}
                      </div>
                    )}

                    {/* Additional Options */}
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={shareSettings.requireEmail}
                          onChange={(e) => setShareSettings(prev => ({ ...prev, requireEmail: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-900">Require email to access</span>
                      </label>
                      
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={shareSettings.notifyOnAccess}
                          onChange={(e) => setShareSettings(prev => ({ ...prev, notifyOnAccess: e.target.checked }))}
                          className="rounded border-gray-300"
                        />
                        <span className="text-sm text-gray-900">Notify me when accessed</span>
                      </label>
                      
                      {allowAnalytics && (
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={shareSettings.analytics}
                            onChange={(e) => setShareSettings(prev => ({ ...prev, analytics: e.target.checked }))}
                            className="rounded border-gray-300"
                          />
                          <span className="text-sm text-gray-900">Track analytics</span>
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Create Button */}
                  <div className="flex justify-end">
                    <button
                      onClick={generateShareLink}
                      className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
                    >
                      Create Share Link
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'manage' && (
                <div className="space-y-4">
                  {shareLinks.length === 0 ? (
                    <div className="text-center py-8">
                      <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Share Links</h3>
                      <p className="text-gray-600">Create your first share link to get started.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {shareLinks.map((link) => (
                        <div key={link.id} className="p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h4 className="font-medium text-gray-900">{link.metadata.fileName}</h4>
                                <span className={cn(
                                  "px-2 py-1 text-xs rounded-full",
                                  link.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                )}>
                                  {link.isActive ? 'Active' : 'Revoked'}
                                </span>
                              </div>
                              
                              <div className="flex items-center space-x-4 text-sm text-gray-500">
                                <span>Created: {formatDate(link.createdAt)}</span>
                                <span>Access: {link.accessCount}</span>
                                <span>Downloads: {link.downloadCount}</span>
                                {link.expiresAt && (
                                  <span>Expires: {formatDate(link.expiresAt)}</span>
                                )}
                              </div>
                              
                              <div className="flex items-center space-x-2 mt-2">
                                {link.permissions.map((permission) => {
                                  const Icon = getPermissionIcon(permission);
                                  return (
                                    <div key={permission} className="flex items-center space-x-1 text-xs text-gray-500">
                                      <Icon className="h-3 w-3" />
                                      <span>{permission}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              <button
                                onClick={() => copyToClipboard(link.url)}
                                className="p-2 rounded hover:bg-gray-100"
                                title="Copy Link"
                              >
                                {copiedLink === link.url ? (
                                  <CheckCircle className="h-4 w-4 text-green-500" />
                                ) : (
                                  <Copy className="h-4 w-4 text-gray-500" />
                                )}
                              </button>
                              
                              <button
                                onClick={() => revokeShareLink(link.id)}
                                className="p-2 rounded hover:bg-gray-100"
                                title="Revoke Link"
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'analytics' && (
                <div className="space-y-4">
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics</h3>
                    <p className="text-gray-600">View detailed analytics for your shared files.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Social Sharing */}
            {enableSocialSharing && shareLinks.length > 0 && (
              <div className="p-6 border-t bg-gray-50">
                <h4 className="font-medium text-gray-900 mb-3">Share on Social Media</h4>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => shareToSocial('twitter', shareLinks[0]?.url || '')}
                    className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    <Twitter className="h-4 w-4" />
                  </button>
                  
                  <button
                    onClick={() => shareToSocial('facebook', shareLinks[0]?.url || '')}
                    className="p-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                  >
                    <Facebook className="h-4 w-4" />
                  </button>
                  
                  <button
                    onClick={() => shareToSocial('linkedin', shareLinks[0]?.url || '')}
                    className="p-2 bg-blue-700 text-white rounded hover:bg-blue-800"
                  >
                    <Linkedin className="h-4 w-4" />
                  </button>
                  
                  {enableEmailSharing && (
                    <button
                      onClick={() => shareViaEmail(shareLinks[0]?.url || '')}
                      className="p-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                      <Mail className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// PRESET CONFIGURATIONS
// ============================================================================

export const FileSharingPresets = {
  // Public sharing
  publicSharing: {
    defaultPermissions: ['view', 'download'],
    allowPasswordProtection: false,
    allowExpiration: true,
    allowAnalytics: true,
    enableSocialSharing: true,
    enableEmailSharing: true,
    showPreview: true,
    showAnalytics: true
  },

  // Private sharing
  privateSharing: {
    defaultPermissions: ['view'],
    allowPasswordProtection: true,
    allowExpiration: true,
    allowAnalytics: true,
    enableSocialSharing: false,
    enableEmailSharing: true,
    showPreview: true,
    showAnalytics: true
  },

  // Team sharing
  teamSharing: {
    defaultPermissions: ['view', 'download', 'comment'],
    allowPasswordProtection: true,
    allowExpiration: true,
    allowAnalytics: true,
    enableSocialSharing: false,
    enableEmailSharing: true,
    showPreview: true,
    showAnalytics: true
  },

  // Quick sharing
  quickSharing: {
    defaultPermissions: ['view'],
    allowPasswordProtection: false,
    allowExpiration: false,
    allowAnalytics: false,
    enableSocialSharing: true,
    enableEmailSharing: true,
    showPreview: false,
    showAnalytics: false
  }
};

// ============================================================================
// EXPORTS
// ============================================================================

export default GenericFileSharing;
