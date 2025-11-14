/**
 * Generic File Locking Component
 * 
 * UI component for file locking functionality
 */

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Label } from '@/components/common/Label';
import { 
  Lock, 
  Unlock, 
  Clock, 
  User, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  RefreshCw
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FileLockInfo {
  id: string;
  fileId: string;
  userId: string;
  userName: string;
  userEmail: string;
  lockedAt: Date;
  expiresAt: Date;
  lockType: 'edit' | 'view' | 'download';
  reason?: string;
  isActive: boolean;
}

export interface FileLockingProps {
  fileId: string;
  currentUserId: string;
  onLock?: (fileId: string, lockType: string, duration: number) => Promise<void>;
  onUnlock?: (fileId: string) => Promise<void>;
  onExtend?: (fileId: string, additionalMinutes: number) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericFileLocking({
  fileId,
  currentUserId,
  onLock,
  onUnlock,
  onExtend,
  className,
  theme = 'default',
  size = 'md'
}: FileLockingProps) {
  const [lockInfo, setLockInfo] = useState<FileLockInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showLockModal, setShowLockModal] = useState(false);
  const [lockType, setLockType] = useState<'edit' | 'view' | 'download'>('edit');
  const [lockDuration, setLockDuration] = useState(30);
  const [lockReason, setLockReason] = useState('');

  // Theme classes
  const themeClasses = {
    default: 'bg-white border border-gray-200',
    minimal: 'bg-transparent border-0',
    modern: 'bg-gray-50 border border-gray-200 rounded-lg',
    dark: 'bg-gray-900 border border-gray-700'
  };

  // Size classes
  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6'
  };

  // Load lock information
  useEffect(() => {
    loadLockInfo();
  }, [fileId]);

  const loadLockInfo = async () => {
    try {
      // In a real implementation, fetch from API
      // const response = await fetch(`/api/files/${fileId}/lock`);
      // const data = await response.json();
      // setLockInfo(data.lockInfo);
    } catch (error) {
      console.error('Failed to load lock info:', error);
    }
  };

  const handleLock = async () => {
    if (!onLock) return;
    
    setIsLoading(true);
    try {
      await onLock(fileId, lockType, lockDuration);
      setShowLockModal(false);
      await loadLockInfo();
    } catch (error) {
      console.error('Failed to lock file:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnlock = async () => {
    if (!onUnlock) return;
    
    setIsLoading(true);
    try {
      await onUnlock(fileId);
      await loadLockInfo();
    } catch (error) {
      console.error('Failed to unlock file:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExtend = async () => {
    if (!onExtend) return;
    
    setIsLoading(true);
    try {
      await onExtend(fileId, 30); // Extend by 30 minutes
      await loadLockInfo();
    } catch (error) {
      console.error('Failed to extend lock:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTimeRemaining = (expiresAt: Date): string => {
    const now = new Date();
    const diff = expiresAt.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ${hours % 24}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    return `${minutes}m`;
  };

  const getLockTypeIcon = (type: string) => {
    switch (type) {
      case 'edit': return <Edit className="h-4 w-4" />;
      case 'view': return <Eye className="h-4 w-4" />;
      case 'download': return <Download className="h-4 w-4" />;
      default: return <Lock className="h-4 w-4" />;
    }
  };

  const getLockTypeColor = (type: string) => {
    switch (type) {
      case 'edit': return 'bg-red-100 text-red-800';
      case 'view': return 'bg-blue-100 text-blue-800';
      case 'download': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className={cn(
      "w-full",
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            File Locking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {lockInfo ? (
            <div className="space-y-4">
              {/* Lock Status */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  {getLockTypeIcon(lockInfo.lockType)}
                  <div>
                    <p className="font-medium">File is locked</p>
                    <p className="text-sm text-gray-600">
                      Locked by {lockInfo.userName}
                    </p>
                  </div>
                </div>
                <Badge className={getLockTypeColor(lockInfo.lockType)}>
                  {lockInfo.lockType}
                </Badge>
              </div>

              {/* Lock Details */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="text-gray-600">Locked At</Label>
                  <p className="font-medium">
                    {lockInfo.lockedAt.toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">Expires At</Label>
                  <p className="font-medium">
                    {lockInfo.expiresAt.toLocaleString()}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">Time Remaining</Label>
                  <p className="font-medium text-orange-600">
                    {formatTimeRemaining(lockInfo.expiresAt)}
                  </p>
                </div>
                <div>
                  <Label className="text-gray-600">Lock Type</Label>
                  <p className="font-medium capitalize">
                    {lockInfo.lockType}
                  </p>
                </div>
              </div>

              {/* Lock Reason */}
              {lockInfo.reason && (
                <div>
                  <Label className="text-gray-600">Reason</Label>
                  <p className="text-sm bg-gray-50 p-2 rounded">
                    {lockInfo.reason}
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                {lockInfo.userId === currentUserId && (
                  <>
                    <Button
                      onClick={handleUnlock}
                      disabled={isLoading}
                      variant="outline"
                      size="sm"
                    >
                      <Unlock className="h-4 w-4 mr-2" />
                      Unlock
                    </Button>
                    <Button
                      onClick={handleExtend}
                      disabled={isLoading}
                      variant="outline"
                      size="sm"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Extend (30m)
                    </Button>
                  </>
                )}
                <Button
                  onClick={loadLockInfo}
                  disabled={isLoading}
                  variant="ghost"
                  size="sm"
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <Unlock className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-4">File is not locked</p>
              <Button
                onClick={() => setShowLockModal(true)}
                disabled={isLoading}
              >
                <Lock className="h-4 w-4 mr-2" />
                Lock File
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lock Modal */}
      {showLockModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50">
          <div className="w-full max-w-md bg-white rounded-lg shadow-lg">
            <div className="p-6">
              <h3 className="text-lg font-semibold mb-4">Lock File</h3>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="lockType">Lock Type</Label>
                  <select
                    id="lockType"
                    value={lockType}
                    onChange={(e) => setLockType(e.target.value as any)}
                    className="w-full mt-1 p-2 border border-gray-300 rounded-md"
                  >
                    <option value="edit">Edit Lock</option>
                    <option value="view">View Lock</option>
                    <option value="download">Download Lock</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={lockDuration}
                    onChange={(e) => setLockDuration(parseInt(e.target.value))}
                    min="1"
                    max="1440"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="reason">Reason (optional)</Label>
                  <Input
                    id="reason"
                    value={lockReason}
                    onChange={(e) => setLockReason(e.target.value)}
                    placeholder="Why are you locking this file?"
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-6">
                <Button
                  onClick={handleLock}
                  disabled={isLoading}
                  className="flex-1"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Lock File
                </Button>
                <Button
                  onClick={() => setShowLockModal(false)}
                  variant="outline"
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
