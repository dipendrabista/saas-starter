/**
 * Generic Comment System Component
 * 
 * Threaded comments system with reactions, mentions, and rich features
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { Avatar } from '@/components/common/Avatar';
import { 
  MessageSquare, 
  Send, 
  Smile, 
  Paperclip, 
  MoreVertical,
  Reply,
  Heart,
  ThumbsUp,
  ThumbsDown,
  Edit,
  Trash2,
  Pin,
  Flag,
  UserPlus,
  AtSign,
  Clock,
  Check,
  X,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CommentUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
}

export interface Comment {
  id: string;
  content: string;
  userId: string;
  user: CommentUser;
  contentType: string; // file, project, task, etc.
  contentId: string;
  parentId?: string;
  isEdited: boolean;
  editedAt?: Date;
  isDeleted: boolean;
  deletedAt?: Date;
  reactions: CommentReaction[];
  mentions: CommentMention[];
  replies: Comment[];
  attachments?: any[];
  metadata?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface CommentReaction {
  id: string;
  emoji: string;
  userId: string;
  user: CommentUser;
  createdAt: Date;
}

export interface CommentMention {
  id: string;
  mentionedUserId: string;
  mentionedUser: CommentUser;
  createdAt: Date;
}

export interface CommentSystemProps {
  contentType: string;
  contentId: string;
  currentUser: CommentUser;
  comments: Comment[];
  onAddComment?: (content: string, parentId?: string) => Promise<void>;
  onEditComment?: (commentId: string, content: string) => Promise<void>;
  onDeleteComment?: (commentId: string) => Promise<void>;
  onReactToComment?: (commentId: string, emoji: string) => Promise<void>;
  onMentionUser?: (userId: string) => void;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export default function GenericCommentSystem({
  contentType,
  contentId,
  currentUser,
  comments,
  onAddComment,
  onEditComment,
  onDeleteComment,
  onReactToComment,
  onMentionUser,
  className,
  theme = 'default',
  size = 'md'
}: CommentSystemProps) {
  const [newComment, setNewComment] = useState('');
  const [editingComment, setEditingComment] = useState<Comment | null>(null);
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [showReplies, setShowReplies] = useState<Set<string>>(new Set());
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMentionPicker, setShowMentionPicker] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  
  const inputRef = useRef<HTMLInputElement>(null);

  // Theme classes
  const themeClasses = {
    default: 'bg-card border border-border shadow-soft',
    minimal: 'bg-transparent border-0',
    modern: 'bg-card/80 backdrop-blur-sm border border-border/50 shadow-medium',
    dark: 'bg-card border border-border shadow-soft'
  };

  // Size classes
  const sizeClasses = {
    sm: 'max-h-96',
    md: 'max-h-[600px]',
    lg: 'max-h-[800px]'
  };

  // Group comments by parent
  const topLevelComments = comments.filter(comment => !comment.parentId);
  const repliesMap = comments.reduce((acc, comment) => {
    if (comment.parentId) {
      if (!acc[comment.parentId]) {
        acc[comment.parentId] = [];
      }
      acc[comment.parentId].push(comment);
    }
    return acc;
  }, {} as Record<string, Comment[]>);

  const handleAddComment = async () => {
    if (!newComment.trim() || !onAddComment) return;

    const content = newComment.trim();
    setNewComment('');
    setReplyingTo(null);

    try {
      await onAddComment(content, replyingTo?.id);
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const handleEditComment = async () => {
    if (!editingComment || !onEditComment) return;

    const content = newComment.trim();
    setNewComment('');
    setEditingComment(null);

    try {
      await onEditComment(editingComment.id, content);
    } catch (error) {
      console.error('Failed to edit comment:', error);
    }
  };

  const handleReaction = async (commentId: string, emoji: string) => {
    if (!onReactToComment) return;
    
    try {
      await onReactToComment(commentId, emoji);
    } catch (error) {
      console.error('Failed to add reaction:', error);
    }
  };

  const handleReply = (comment: Comment) => {
    setReplyingTo(comment);
    setEditingComment(null);
    inputRef.current?.focus();
  };

  const handleEdit = (comment: Comment) => {
    setEditingComment(comment);
    setNewComment(comment.content);
    setReplyingTo(null);
    inputRef.current?.focus();
  };

  const toggleReplies = (commentId: string) => {
    setShowReplies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(commentId)) {
        newSet.delete(commentId);
      } else {
        newSet.add(commentId);
      }
      return newSet;
    });
  };

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const renderComment = (comment: Comment, isReply: boolean = false) => {
    const replies = repliesMap[comment.id] || [];
    const hasReplies = replies.length > 0;
    const showRepliesForThis = showReplies.has(comment.id);

    return (
      <div key={comment.id} className={cn(
        "space-y-3",
        isReply && "ml-8 border-l-2 border-border pl-4"
      )}>
        <div className="flex gap-3 group">
          <Avatar
            src={comment.user.avatar}
            alt={comment.user.name}
            className="h-8 w-8"
          />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm">{comment.user.name}</span>
              {comment.user.role && (
                <Badge variant="outline" className="text-xs">
                  {comment.user.role}
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {formatTimeAgo(comment.createdAt)}
              </span>
              {comment.isEdited && (
                <span className="text-xs text-muted-foreground">(edited)</span>
              )}
            </div>
            
            <div className="bg-card p-3 rounded-lg shadow-sm">
              <p className="text-sm">{comment.content}</p>
            </div>
            
            {/* Reactions */}
            {comment.reactions.length > 0 && (
              <div className="flex gap-1 mt-2">
                {comment.reactions.map((reaction) => (
                  <Button
                    key={reaction.id}
                    variant="outline"
                    size="sm"
                    className="h-6 px-2 text-xs"
                  >
                    {reaction.emoji} {reaction.user.name}
                  </Button>
                ))}
              </div>
            )}
            
            {/* Comment Actions */}
            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 mt-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleReaction(comment.id, '👍')}
              >
                <ThumbsUp className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleReaction(comment.id, '❤️')}
              >
                <Heart className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleReply(comment)}
              >
                <Reply className="h-3 w-3" />
              </Button>
              {comment.userId === currentUser.id && (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(comment)}
                  >
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDeleteComment?.(comment.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </>
              )}
            </div>
            
            {/* Replies Toggle */}
            {hasReplies && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleReplies(comment.id)}
                className="mt-2"
              >
                {showRepliesForThis ? (
                  <ChevronDown className="h-4 w-4 mr-1" />
                ) : (
                  <ChevronRight className="h-4 w-4 mr-1" />
                )}
                {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
              </Button>
            )}
          </div>
        </div>
        
        {/* Replies */}
        {hasReplies && showRepliesForThis && (
          <div className="space-y-3">
            {replies.map(reply => renderComment(reply, true))}
          </div>
        )}
      </div>
    );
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
            <MessageSquare className="h-5 w-5" />
            Comments ({comments.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Comments List */}
          <div className="space-y-4 overflow-y-auto">
            {topLevelComments.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">No comments yet</p>
                <p className="text-sm text-muted-foreground">Be the first to comment!</p>
              </div>
            ) : (
              topLevelComments.map(comment => renderComment(comment))
            )}
          </div>

          {/* Reply Preview */}
          {replyingTo && (
            <div className="p-3 bg-muted/50 rounded-lg border-l-4 border-blue-500">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Replying to {replyingTo.user.name}</p>
                  <p className="text-sm">{replyingTo.content}</p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReplyingTo(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Comment Input */}
          <div className="border-t border-border pt-4">
            <div className="flex gap-3">
              <Avatar
                src={currentUser.avatar}
                alt={currentUser.name}
                className="h-8 w-8"
              />
              <div className="flex-1">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Input
                      ref={inputRef}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder={editingComment ? "Edit comment..." : replyingTo ? "Reply to comment..." : "Add a comment..."}
                      className="pr-20"
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      >
                        <Smile className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowMentionPicker(!showMentionPicker)}
                      >
                        <AtSign className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <Button
                    onClick={editingComment ? handleEditComment : handleAddComment}
                    disabled={!newComment.trim()}
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-2 mt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  >
                    <Smile className="h-4 w-4 mr-1" />
                    Emoji
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowMentionPicker(!showMentionPicker)}
                  >
                    <AtSign className="h-4 w-4 mr-1" />
                    Mention
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                  >
                    <Paperclip className="h-4 w-4 mr-1" />
                    Attach
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
