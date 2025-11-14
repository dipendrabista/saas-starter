/**
 * File Manager Layout
 * 
 * Modern file management interface with folders, files, and actions
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppSidebar, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Search, Upload, Download, Folder, File, Image, FileText, Music, Video, MoreVertical, Grid, List, Star, Share2, Trash2 } from 'lucide-react';

export interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  fileType?: 'image' | 'document' | 'video' | 'audio' | 'other';
  size?: string;
  modified: string;
  starred?: boolean;
  shared?: boolean;
}

export interface FileManagerLayoutProps {
  children?: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
  files?: FileItem[];
}

export const FileManagerLayout: React.FC<FileManagerLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  actions,
  files = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const defaultFiles: FileItem[] = [
    { id: '1', name: 'Documents', type: 'folder', modified: '2 days ago' },
    { id: '2', name: 'Images', type: 'folder', modified: '1 week ago' },
    { id: '3', name: 'Videos', type: 'folder', modified: '3 days ago' },
    { id: '4', name: 'project-proposal.pdf', type: 'file', fileType: 'document', size: '2.4 MB', modified: '1 hour ago', starred: true },
    { id: '5', name: 'screenshot.png', type: 'file', fileType: 'image', size: '1.2 MB', modified: '3 hours ago' },
    { id: '6', name: 'presentation.pptx', type: 'file', fileType: 'document', size: '5.8 MB', modified: 'Yesterday', shared: true },
    { id: '7', name: 'video-tutorial.mp4', type: 'file', fileType: 'video', size: '125 MB', modified: '2 days ago' },
    { id: '8', name: 'logo-design.ai', type: 'file', fileType: 'image', size: '8.5 MB', modified: '1 week ago', starred: true },
    { id: '9', name: 'invoice-template.docx', type: 'file', fileType: 'document', size: '456 KB', modified: '3 days ago' },
    { id: '10', name: 'background-music.mp3', type: 'file', fileType: 'audio', size: '3.2 MB', modified: '5 days ago' },
    { id: '11', name: 'Project Files', type: 'folder', modified: '4 days ago' },
    { id: '12', name: 'banner.jpg', type: 'file', fileType: 'image', size: '2.1 MB', modified: '1 week ago' },
  ];

  const displayFiles = files.length > 0 ? files : defaultFiles;

  const getFileIcon = (file: FileItem) => {
    if (file.type === 'folder') {
      return <Folder className="h-8 w-8 text-blue-500 dark:text-blue-400" />;
    }
    switch (file.fileType) {
      case 'image':
        return <Image className="h-8 w-8 text-green-500 dark:text-green-400" />;
      case 'document':
        return <FileText className="h-8 w-8 text-red-500 dark:text-red-400" />;
      case 'video':
        return <Video className="h-8 w-8 text-purple-500 dark:text-purple-400" />;
      case 'audio':
        return <Music className="h-8 w-8 text-orange-500 dark:text-orange-400" />;
      default:
        return <File className="h-8 w-8 text-gray-500 dark:text-gray-400" />;
    }
  };

  const filteredFiles = displayFiles.filter(file =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: headerTitle || 'Files', logo: '📁' }}
        />
      )}

      <div className="flex flex-col flex-1 overflow-hidden">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader title={headerTitle || 'File Manager'} actions={actions} />
            
            {/* File Manager Toolbar */}
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search files..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {filteredFiles.length} items
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={cn(
                        "p-2",
                        viewMode === 'grid' ? colors.bg + " text-white" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                      <Grid className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={cn(
                        "p-2 border-l border-gray-300 dark:border-gray-700",
                        viewMode === 'list' ? colors.bg + " text-white" : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                      <List className="h-5 w-5" />
                    </button>
                  </div>
                  <button className={`px-4 py-2 text-sm rounded-lg text-white ${colors.bg} flex items-center space-x-2`}>
                    <Upload className="h-4 w-4" />
                    <span>Upload</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {children || (
            <div>
              {/* Breadcrumbs */}
              <div className="mb-6 flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="hover:text-gray-900 dark:hover:text-gray-100 cursor-pointer">Home</span>
                <span>/</span>
                <span className="text-gray-900 dark:text-gray-100 font-medium">My Files</span>
              </div>

              {/* Grid View */}
              {viewMode === 'grid' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredFiles.map((file) => (
                    <div
                      key={file.id}
                      className={cn(
                        "relative bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 hover:shadow-lg transition-all cursor-pointer group",
                        selectedFiles.includes(file.id) && "ring-2 ring-blue-500"
                      )}
                      onClick={() => {
                        if (selectedFiles.includes(file.id)) {
                          setSelectedFiles(selectedFiles.filter(id => id !== file.id));
                        } else {
                          setSelectedFiles([...selectedFiles, file.id]);
                        }
                      }}
                    >
                      <div className="flex flex-col items-center text-center">
                        <div className="relative mb-3">
                          {getFileIcon(file)}
                          {file.starred && (
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 absolute -top-1 -right-1" />
                          )}
                          {file.shared && (
                            <Share2 className="h-4 w-4 text-blue-500 absolute -bottom-1 -right-1" />
                          )}
                        </div>
                        <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate w-full mb-1">
                          {file.name}
                        </h3>
                        {file.type === 'file' && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {file.size}
                          </p>
                        )}
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {file.modified}
                        </p>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2 flex space-x-1">
                        <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                          <Download className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                        <button className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-800">
                          <MoreVertical className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* List View */}
              {viewMode === 'list' && (
                <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider w-12">
                          <input type="checkbox" className="rounded" />
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Size</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Modified</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {filteredFiles.map((file) => (
                        <tr
                          key={file.id}
                          className={cn(
                            "hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer",
                            selectedFiles.includes(file.id) && "bg-blue-50 dark:bg-blue-900/20"
                          )}
                          onClick={() => {
                            if (selectedFiles.includes(file.id)) {
                              setSelectedFiles(selectedFiles.filter(id => id !== file.id));
                            } else {
                              setSelectedFiles([...selectedFiles, file.id]);
                            }
                          }}
                        >
                          <td className="px-6 py-4">
                            <input
                              type="checkbox"
                              checked={selectedFiles.includes(file.id)}
                              onChange={() => {}}
                              className="rounded"
                            />
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              {getFileIcon(file)}
                              <div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {file.name}
                                  </span>
                                  {file.starred && (
                                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                  )}
                                  {file.shared && (
                                    <Share2 className="h-4 w-4 text-blue-500" />
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {file.type === 'folder' ? 'Folder' : file.fileType || 'File'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {file.size || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                            {file.modified}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                                <Download className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                              </button>
                              <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                                <Share2 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                              </button>
                              <button className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30">
                                <Trash2 className="h-4 w-4 text-red-600" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Selected Files Actions */}
              {selectedFiles.length > 0 && (
                <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-900 rounded-lg shadow-xl border border-gray-200 dark:border-gray-800 px-6 py-4 flex items-center space-x-4 z-50">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    {selectedFiles.length} selected
                  </span>
                  <div className="flex items-center space-x-2 border-l border-gray-300 dark:border-gray-700 pl-4">
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                      <Download className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                      <Share2 className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                    </button>
                    <button className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30">
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </button>
                  </div>
                  <button
                    onClick={() => setSelectedFiles([])}
                    className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default FileManagerLayout;

