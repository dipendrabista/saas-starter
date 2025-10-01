import { Metadata } from 'next';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import {
  Upload,
  Download,
  Trash2,
  Eye,
  FileText,
  Image,
  Video,
  Music,
  Archive,
  Search,
  Filter,
  Grid,
  List,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'File Management',
  description: 'Manage uploaded files and storage in your application.',
};

// Mock file data
const files = [
  {
    id: '1',
    name: 'document.pdf',
    originalName: 'Important Document.pdf',
    mimeType: 'application/pdf',
    size: 2048576, // 2MB
    url: '/files/document.pdf',
    userId: '1',
    isPublic: false,
    createdAt: '2024-01-15T10:30:00Z',
    user: { name: 'John Doe', email: 'john@example.com' },
  },
  {
    id: '2',
    name: 'image.jpg',
    originalName: 'Profile Picture.jpg',
    mimeType: 'image/jpeg',
    size: 1024000, // 1MB
    url: '/files/image.jpg',
    userId: '2',
    isPublic: true,
    createdAt: '2024-01-14T15:20:00Z',
    user: { name: 'Jane Smith', email: 'jane@example.com' },
  },
  {
    id: '3',
    name: 'video.mp4',
    originalName: 'Demo Video.mp4',
    mimeType: 'video/mp4',
    size: 52428800, // 50MB
    url: '/files/video.mp4',
    userId: '3',
    isPublic: false,
    createdAt: '2024-01-13T09:15:00Z',
    user: { name: 'Mike Johnson', email: 'mike@example.com' },
  },
  {
    id: '4',
    name: 'archive.zip',
    originalName: 'Project Files.zip',
    mimeType: 'application/zip',
    size: 10485760, // 10MB
    url: '/files/archive.zip',
    userId: '4',
    isPublic: false,
    createdAt: '2024-01-12T14:45:00Z',
    user: { name: 'Sarah Wilson', email: 'sarah@example.com' },
  },
];

const getFileIcon = (mimeType: string) => {
  if (mimeType.startsWith('image/')) return Image;
  if (mimeType.startsWith('video/')) return Video;
  if (mimeType.startsWith('audio/')) return Music;
  if (mimeType.includes('pdf') || mimeType.includes('document'))
    return FileText;
  if (mimeType.includes('zip') || mimeType.includes('archive')) return Archive;
  return FileText;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function FileManagementPage() {
  const totalSize = files.reduce((sum, file) => sum + file.size, 0);
  const publicFiles = files.filter((file) => file.isPublic).length;
  const privateFiles = files.filter((file) => !file.isPublic).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl">File Management</H1>
          <P>Manage uploaded files and storage in your application.</P>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline">
            <Upload className="mr-2 h-4 w-4" />
            Upload Files
          </Button>
          <Button>
            <Grid className="mr-2 h-4 w-4" />
            Grid View
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{files.length}</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Size</CardTitle>
            <Archive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatFileSize(totalSize)}
            </div>
            <p className="text-xs text-muted-foreground">
              +15% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Public Files</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publicFiles}</div>
            <p className="text-xs text-muted-foreground">+3% from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Private Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{privateFiles}</div>
            <p className="text-xs text-muted-foreground">
              +12% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* File List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Files</CardTitle>
              <CardDescription>
                Manage all uploaded files in your system
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search files..."
                  className="pl-8 pr-4 py-2 border border-input rounded-md w-64 bg-background text-foreground"
                />
              </div>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {files.map((file) => {
              const FileIcon = getFileIcon(file.mimeType);
              return (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                      <FileIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium">{file.originalName}</h3>
                        {file.isPublic ? (
                          <span className="px-2 py-1 text-xs rounded-full bg-green-500/10 text-green-500 border border-green-500/20">
                            Public
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs rounded-full bg-muted text-muted-foreground border border-border">
                            Private
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{formatFileSize(file.size)}</span>
                        <span>{file.mimeType}</span>
                        <span>by {file.user.name}</span>
                        <span>
                          {new Date(file.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
