/**
 * File Management System Demo Page
 * 
 * A comprehensive demonstration of the Generic File Management System
 * showcasing all components and their capabilities
 */

'use client';

import React, { useState } from 'react';
import {
  GenericFileUploader,
  GenericFileManager,
  GenericImageEditor,
  GenericDocumentViewer,
  GenericFileSharing,
  GenericFileLocking,
  GenericFileNotifications,
  GenericFileWorkflow,
  FileManagementUtils,
  CommonFileConfigs,
  FileManagementThemes,
  type FileItem,
  type FileSystemItem,
  type ShareLink
} from '@/components/file-management';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { 
  Upload,
  Folder,
  Image,
  FileText,
  Share2,
  Settings,
  Play,
  Code,
  Palette,
  Maximize,
  Download,
  Eye,
  Edit,
  Trash2,
  Star,
  Calendar,
  User,
  BarChart3,
  Lock,
  Bell,
  Workflow
} from 'lucide-react';

export default function FileManagementDemoPage() {
  const [activeComponent, setActiveComponent] = useState<string>('uploader');
  const [uploadedFiles, setUploadedFiles] = useState<FileItem[]>([]);
  const [fileSystemItems, setFileSystemItems] = useState<FileSystemItem[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLink[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImageEditorOpen, setIsImageEditorOpen] = useState(false);
  const [isDocumentViewerOpen, setIsDocumentViewerOpen] = useState(false);
  const [isFileSharingOpen, setIsFileSharingOpen] = useState(false);
  const [isFileLockingOpen, setIsFileLockingOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isWorkflowOpen, setIsWorkflowOpen] = useState(false);

  // Sample file system data
  const sampleFiles: FileSystemItem[] = [
    {
      id: '1',
      name: 'Project Proposal.pdf',
      type: 'file',
      mimeType: 'application/pdf',
      size: 2048576,
      path: '/documents/Project Proposal.pdf',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-01-15'),
      createdBy: 'John Doe',
      isStarred: true,
      permissions: {
        canRead: true,
        canWrite: true,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: '2',
      name: 'Team Photo.jpg',
      type: 'file',
      mimeType: 'image/jpeg',
      size: 1024768,
      path: '/images/Team Photo.jpg',
      createdAt: new Date('2024-01-14'),
      updatedAt: new Date('2024-01-14'),
      createdBy: 'Jane Smith',
      isStarred: false,
      permissions: {
        canRead: true,
        canWrite: false,
        canDelete: false,
        canShare: true
      }
    },
    {
      id: '3',
      name: 'Code Repository',
      type: 'folder',
      path: '/code/',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-01-12'),
      createdBy: 'Mike Johnson',
      isStarred: false,
      permissions: {
        canRead: true,
        canWrite: true,
        canDelete: false,
        canShare: true
      }
    }
  ];

  // Initialize with sample data
  React.useEffect(() => {
    setFileSystemItems(sampleFiles);
  }, []);

  const handleFileUpload = async (files: FileItem[]) => {
    console.log('Files uploaded:', files);
    setUploadedFiles(prev => [...prev, ...files]);
  };

  const handleFileSelect = (file: FileSystemItem) => {
    console.log('File selected:', file);
    // Create a proper File object for demo purposes
    const blob = new Blob([''], { type: file.mimeType || 'text/plain' });
    setSelectedFile(new File([blob], file.name, { type: file.mimeType || 'text/plain' }));
  };

  const handleFileOpen = (file: FileSystemItem) => {
    console.log('File opened:', file);
    if (file.mimeType?.startsWith('image/')) {
      setIsImageEditorOpen(true);
    } else {
      setIsDocumentViewerOpen(true);
    }
  };

  const handleFileShare = (shareLink: ShareLink) => {
    console.log('File shared:', shareLink);
    setShareLinks(prev => [shareLink, ...prev]);
  };

  const handleFileRevoke = (shareId: string) => {
    console.log('Share revoked:', shareId);
    setShareLinks(prev => prev.filter(link => link.id !== shareId));
  };

  // File Locking handlers
  const handleFileLock = async (fileId: string, lockType: string, duration: number) => {
    console.log('File locked:', { fileId, lockType, duration });
  };

  const handleFileUnlock = async (fileId: string) => {
    console.log('File unlocked:', fileId);
  };

  const handleFileExtend = async (fileId: string, additionalMinutes: number) => {
    console.log('Lock extended:', { fileId, additionalMinutes });
  };

  // Notification handlers
  const handleMarkAsRead = async (notificationId: string) => {
    console.log('Notification marked as read:', notificationId);
  };

  const handleMarkAllAsRead = async () => {
    console.log('All notifications marked as read');
  };

  const handleUpdateSettings = async (settings: any) => {
    console.log('Settings updated:', settings);
  };

  // Workflow handlers
  const handleStartWorkflow = async (templateId: string) => {
    console.log('Workflow started:', templateId);
  };

  const handleApproveStep = async (instanceId: string, stepId: string, comments?: string) => {
    console.log('Step approved:', { instanceId, stepId, comments });
  };

  const handleRejectStep = async (instanceId: string, stepId: string, reason: string) => {
    console.log('Step rejected:', { instanceId, stepId, reason });
  };

  const handleCancelWorkflow = async (instanceId: string) => {
    console.log('Workflow cancelled:', instanceId);
  };

  const components = [
    {
      id: 'uploader',
      name: 'File Uploader',
      description: 'Drag & drop file upload with progress tracking',
      icon: Upload,
      config: CommonFileConfigs.imageUpload
    },
    {
      id: 'manager',
      name: 'File Manager',
      description: 'File browser and organization system',
      icon: Folder,
      config: { viewMode: 'grid' as const, showThumbnails: true }
    },
    {
      id: 'editor',
      name: 'Image Editor',
      description: 'Image editing with crop, resize, filters',
      icon: Image,
      config: { tools: ['crop', 'resize', 'rotate', 'filters', 'adjust'] as const }
    },
    {
      id: 'viewer',
      name: 'Document Viewer',
      description: 'PDF, Office docs, image viewer',
      icon: FileText,
      config: { type: 'auto' as const, enableDownload: true }
    },
    {
      id: 'sharing',
      name: 'File Sharing',
      description: 'Share links with permissions and analytics',
      icon: Share2,
      config: { defaultPermissions: ['view', 'download'] }
    },
    {
      id: 'locking',
      name: 'File Locking',
      description: 'Lock files to prevent concurrent editing',
      icon: Lock,
      color: 'bg-red-500'
    },
    {
      id: 'notifications',
      name: 'Notifications',
      description: 'Manage file-related notifications',
      icon: Bell,
      color: 'bg-blue-500'
    },
    {
      id: 'workflow',
      name: 'Workflows',
      description: 'File approval and workflow management',
      icon: Workflow,
      color: 'bg-green-500'
    }
  ];

  const renderComponent = () => {
    switch (activeComponent) {
      case 'uploader':
        return (
          <GenericFileUploader
            onUpload={handleFileUpload}
            config={CommonFileConfigs.imageUpload}
            theme="modern"
            size="lg"
            placeholder="Drag & drop images here or click to browse"
          />
        );
      
      case 'manager':
        return (
          <GenericFileManager
            files={fileSystemItems}
            onFileSelect={handleFileSelect}
            onFileOpen={handleFileOpen}
            config={{ viewMode: 'grid', showThumbnails: true, allowMultiSelect: true }}
            theme="modern"
            size="lg"
          />
        );
      
      case 'editor':
        return selectedFile ? (
          <GenericImageEditor
            image={selectedFile}
            onSave={(editedFile) => {
              console.log('Image saved:', editedFile);
              setIsImageEditorOpen(false);
            }}
            onCancel={() => setIsImageEditorOpen(false)}
            config={{ tools: ['crop', 'resize', 'rotate', 'filters', 'adjust'] }}
            theme="default"
            size="lg"
          />
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <Image className="h-12 w-12 mx-auto mb-4" />
              <p>Select an image file to edit</p>
            </div>
          </div>
        );
      
      case 'viewer':
        return selectedFile ? (
          <GenericDocumentViewer
            file={selectedFile}
            config={{ type: 'auto', enableDownload: true, enablePrint: true }}
          />
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            <div className="text-center">
              <FileText className="h-12 w-12 mx-auto mb-4" />
              <p>Select a file to view</p>
            </div>
          </div>
        );
      
          case 'sharing':
            return (
              <GenericFileSharing
                file={selectedFile || (() => {
                  const blob = new Blob(['Sample PDF content'], { type: 'application/pdf' });
                  return new File([blob], 'sample-file.pdf', { type: 'application/pdf' });
                })()}
                onShare={handleFileShare}
                onRevoke={handleFileRevoke}
                config={{ defaultPermissions: ['view', 'download'], enableSocialSharing: true }}
                size="lg"
              />
            );
          
          case 'locking':
            return (
              <GenericFileLocking
                fileId={selectedFile?.name || 'sample-file.pdf'}
                currentUserId="current-user"
                onLock={handleFileLock}
                onUnlock={handleFileUnlock}
                onExtend={handleFileExtend}
                theme="modern"
                size="lg"
              />
            );
          
          case 'notifications':
            return (
              <GenericFileNotifications
                userId="current-user"
                onMarkAsRead={handleMarkAsRead}
                onMarkAllAsRead={handleMarkAllAsRead}
                onUpdateSettings={handleUpdateSettings}
                theme="modern"
                size="lg"
              />
            );
          
          case 'workflow':
            return (
              <GenericFileWorkflow
                fileId={selectedFile?.name || 'sample-file.pdf'}
                userId="current-user"
                onStartWorkflow={handleStartWorkflow}
                onApproveStep={handleApproveStep}
                onRejectStep={handleRejectStep}
                onCancelWorkflow={handleCancelWorkflow}
                theme="modern"
                size="lg"
              />
            );
          
          default:
            return null;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="text-center py-6">
        <div className="flex items-center justify-center mb-4">
          <Upload className="h-8 w-8 text-primary mr-3" />
          <h1 className="text-3xl font-bold text-foreground">
            Generic File Management System
          </h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
          A comprehensive, production-ready file management system that can be used in <strong>any project</strong>. 
          Built with TypeScript, React, and full customization support.
        </p>
        
        <div className="flex items-center justify-center gap-2 mt-4 flex-wrap">
          <Badge variant="secondary" className="flex items-center gap-1">
            <Upload className="h-3 w-3" />
            File Upload
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Folder className="h-3 w-3" />
            File Manager
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Image className="h-3 w-3" />
            Image Editor
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            Document Viewer
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Share2 className="h-3 w-3" />
            File Sharing
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Upload className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Components</p>
            <p className="text-xl font-bold text-foreground">5</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Palette className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Themes</p>
            <p className="text-xl font-bold text-foreground">4</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Maximize className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Sizes</p>
            <p className="text-xl font-bold text-foreground">3</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Settings className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Presets</p>
            <p className="text-xl font-bold text-foreground">20+</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Production Ready</p>
            <p className="text-xl font-bold text-foreground">✓</p>
          </CardContent>
        </Card>
      </div>

      {/* Component Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Play className="h-5 w-5 mr-2" />
            Try the Components
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            {components.map((component) => {
              const Icon = component.icon;
              return (
                <button
                  key={component.id}
                  onClick={() => setActiveComponent(component.id)}
                  className={`p-4 rounded-lg border text-left transition-all ${
                    activeComponent === component.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-center space-x-3 mb-2">
                    <Icon className="h-5 w-5 text-primary" />
                    <h4 className="font-medium text-foreground">{component.name}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">{component.description}</p>
                </button>
              );
            })}
          </div>

          {/* Component Demo */}
          <div className="border rounded-lg p-6 bg-gray-50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground">
                {components.find(c => c.id === activeComponent)?.name} Demo
              </h3>
              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  {components.find(c => c.id === activeComponent)?.description}
                </Badge>
              </div>
            </div>
            
            {renderComponent()}
          </div>
        </CardContent>
      </Card>

      {/* Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Code className="h-5 w-5 mr-2" />
            Features Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* File Uploader Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground flex items-center">
                <Upload className="h-4 w-4 mr-2" />
                File Uploader
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Drag & drop interface</li>
                <li>• Multiple file selection</li>
                <li>• Progress tracking</li>
                <li>• File validation</li>
                <li>• Preview generation</li>
                <li>• Auto-save functionality</li>
                <li>• Chunked uploads</li>
                <li>• Error handling</li>
              </ul>
            </div>

            {/* File Manager Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground flex items-center">
                <Folder className="h-4 w-4 mr-2" />
                File Manager
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Grid and list views</li>
                <li>• Search and filtering</li>
                <li>• Sorting options</li>
                <li>• Bulk operations</li>
                <li>• Context menus</li>
                <li>• Thumbnail previews</li>
                <li>• File organization</li>
                <li>• Permission system</li>
              </ul>
            </div>

            {/* Image Editor Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground flex items-center">
                <Image className="h-4 w-4 mr-2" />
                Image Editor
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Crop and resize</li>
                <li>• Rotation controls</li>
                <li>• Filter presets</li>
                <li>• Brightness/contrast</li>
                <li>• Drawing tools</li>
                <li>• Undo/redo</li>
                <li>• Export options</li>
                <li>• Real-time preview</li>
              </ul>
            </div>

            {/* Document Viewer Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Document Viewer
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• PDF viewing</li>
                <li>• Image display</li>
                <li>• Text file rendering</li>
                <li>• Code highlighting</li>
                <li>• Zoom controls</li>
                <li>• Search functionality</li>
                <li>• Print support</li>
                <li>• Fullscreen mode</li>
              </ul>
            </div>

            {/* File Sharing Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground flex items-center">
                <Share2 className="h-4 w-4 mr-2" />
                File Sharing
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• Share link generation</li>
                <li>• Permission controls</li>
                <li>• Expiration dates</li>
                <li>• Password protection</li>
                <li>• Access analytics</li>
                <li>• Social sharing</li>
                <li>• Email integration</li>
                <li>• QR code generation</li>
              </ul>
            </div>

            {/* System Features */}
            <div className="space-y-3">
              <h4 className="font-semibold text-foreground flex items-center">
                <Settings className="h-4 w-4 mr-2" />
                System Features
              </h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• TypeScript support</li>
                <li>• Theme customization</li>
                <li>• Responsive design</li>
                <li>• Accessibility</li>
                <li>• Performance optimized</li>
                <li>• Error boundaries</li>
                <li>• Utility functions</li>
                <li>• Preset configurations</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Start Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Code className="h-5 w-5 mr-2" />
            Quick Start Guide
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-foreground mb-2">1. Install Components</h4>
              <div className="bg-muted/50 rounded p-2 text-sm font-mono">
                {`import { GenericFileUploader, GenericFileManager } from '@/components/file-management';`}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-foreground mb-2">2. Basic Usage</h4>
              <div className="bg-muted/50 rounded p-2 text-sm font-mono">
                {`<GenericFileUploader
  onUpload={(files) => console.log(files)}
  config={CommonFileConfigs.imageUpload}
  theme="modern"
  size="lg"
/>`}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-foreground mb-2">3. Advanced Configuration</h4>
              <div className="bg-muted/50 rounded p-2 text-sm font-mono">
                {`<GenericFileManager
  files={fileSystemItems}
  onFileSelect={handleFileSelect}
  config={{
    viewMode: 'grid',
    showThumbnails: true,
    allowMultiSelect: true,
    enableSearch: true
  }}
  theme="modern"
  size="lg"
/>`}
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-primary/10 rounded-lg">
            <p className="text-sm text-primary font-medium">
              💡 Pro Tip: Start with preset configurations, then customize as needed. The system is designed to be flexible and easy to extend!
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BarChart3 className="h-5 w-5 mr-2" />
            System Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">5</p>
              <p className="text-sm text-muted-foreground">Main Components</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">20+</p>
              <p className="text-sm text-muted-foreground">Preset Configurations</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">4</p>
              <p className="text-sm text-muted-foreground">Theme Variants</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">100%</p>
              <p className="text-sm text-muted-foreground">TypeScript Coverage</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
