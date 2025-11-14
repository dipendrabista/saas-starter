/**
 * Communication Components Index
 * 
 * Centralized exports for all communication components
 */

// ============================================================================
// MAIN COMPONENTS
// ============================================================================

export { default as GenericChatSystem } from './GenericChatSystem';
export { default as GenericCommentSystem } from './GenericCommentSystem';
export { default as GenericActivityFeed } from './GenericActivityFeed';
export { default as GenericMentionsSystem } from './GenericMentionsSystem';
export { default as GenericMessageTemplates } from './GenericMessageTemplates';

// Advanced Communication Features
export { default as GenericRealtimeCommunication } from './GenericRealtimeCommunication';
export { default as GenericPushNotifications } from './GenericPushNotifications';
export { default as GenericVideoCalling } from './GenericVideoCalling';
export { default as GenericAdvancedSearch } from './GenericAdvancedSearch';

// Additional Enterprise Features
export { default as GenericVoiceMessages } from './GenericVoiceMessages';
export { default as GenericPollsSurveys } from './GenericPollsSurveys';
export { default as GenericFileCollaboration } from './GenericFileCollaboration';
export { default as GenericBotIntegration } from './GenericBotIntegration';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type {
  ChatUser,
  ChatRoom,
  ChatMessage,
  ChatReaction,
  ChatMention
} from './GenericChatSystem';

export type {
  CommentUser,
  Comment,
  CommentReaction,
  CommentMention
} from './GenericCommentSystem';

export type {
  ActivityUser,
  ActivityItem,
  ActivityFilter
} from './GenericActivityFeed';

export type {
  MentionUser,
  Mention,
  MentionSettings
} from './GenericMentionsSystem';

export type {
  MessageTemplate,
  TemplateUsage
} from './GenericMessageTemplates';

// ============================================================================
// UTILITIES
// ============================================================================

export const CommunicationUtils = {
  /**
   * Format time ago
   */
  formatTimeAgo: (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(days / 30);
    
    if (months > 0) return `${months}mo ago`;
    if (weeks > 0) return `${weeks}w ago`;
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  },

  /**
   * Extract mentions from text
   */
  extractMentions: (text: string): string[] => {
    const mentionRegex = /@(\w+)/g;
    const matches = text.match(mentionRegex);
    return matches ? matches.map(match => match.slice(1)) : [];
  },

  /**
   * Process template variables
   */
  processTemplate: (content: string, variables: Record<string, string>): string => {
    let processed = content;
    Object.entries(variables).forEach(([key, value]) => {
      processed = processed.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value);
    });
    return processed;
  },

  /**
   * Get user status color
   */
  getStatusColor: (status: string): string => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'busy': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  },

  /**
   * Get action icon
   */
  getActionIcon: (action: string): string => {
    switch (action) {
      case 'uploaded':
      case 'created':
        return 'Plus';
      case 'edited':
      case 'updated':
        return 'Edit';
      case 'deleted':
        return 'Trash2';
      case 'shared':
        return 'Share2';
      case 'commented':
        return 'MessageSquare';
      case 'downloaded':
        return 'Download';
      case 'viewed':
        return 'Eye';
      default:
        return 'Activity';
    }
  },

  /**
   * Get message type icon
   */
  getMessageTypeIcon: (type: string): string => {
    switch (type) {
      case 'text': return 'MessageSquare';
      case 'image': return 'Image';
      case 'file': return 'FileText';
      case 'audio': return 'Music';
      case 'video': return 'Video';
      case 'location': return 'MapPin';
      case 'poll': return 'BarChart3';
      case 'system': return 'Settings';
      default: return 'MessageSquare';
    }
  }
};

// ============================================================================
// THEME CONFIGURATIONS
// ============================================================================

export const CommunicationThemes = {
  default: {
    chat: 'bg-white border border-gray-200',
    comment: 'bg-white border border-gray-200',
    activity: 'bg-white border border-gray-200',
    mention: 'bg-white border border-gray-200',
    template: 'bg-white border border-gray-200'
  },
  minimal: {
    chat: 'bg-transparent border-0',
    comment: 'bg-transparent border-0',
    activity: 'bg-transparent border-0',
    mention: 'bg-transparent border-0',
    template: 'bg-transparent border-0'
  },
  modern: {
    chat: 'bg-gray-50 border border-gray-200 rounded-lg',
    comment: 'bg-gray-50 border border-gray-200 rounded-lg',
    activity: 'bg-gray-50 border border-gray-200 rounded-lg',
    mention: 'bg-gray-50 border border-gray-200 rounded-lg',
    template: 'bg-gray-50 border border-gray-200 rounded-lg'
  },
  dark: {
    chat: 'bg-gray-900 border border-gray-700',
    comment: 'bg-gray-900 border border-gray-700',
    activity: 'bg-gray-900 border border-gray-700',
    mention: 'bg-gray-900 border border-gray-700',
    template: 'bg-gray-900 border border-gray-700'
  }
};

// ============================================================================
// SIZE CONFIGURATIONS
// ============================================================================

export const CommunicationSizes = {
  sm: {
    chat: 'h-96',
    comment: 'max-h-96',
    activity: 'max-h-96',
    mention: 'max-h-96',
    template: 'max-h-96'
  },
  md: {
    chat: 'h-[600px]',
    comment: 'max-h-[600px]',
    activity: 'max-h-[600px]',
    mention: 'max-h-[600px]',
    template: 'max-h-[600px]'
  },
  lg: {
    chat: 'h-[800px]',
    comment: 'max-h-[800px]',
    activity: 'max-h-[800px]',
    mention: 'max-h-[800px]',
    template: 'max-h-[800px]'
  }
};

// ============================================================================
// COMMON CONFIGURATIONS
// ============================================================================

export const CommonCommunicationConfigs = {
  chat: {
    default: {
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: true,
      enableTypingIndicators: true,
      enableReadReceipts: true,
      maxMessageLength: 2000,
      maxFileSize: 10 * 1024 * 1024, // 10MB
      allowedFileTypes: ['image', 'document', 'video', 'audio']
    },
    minimal: {
      enableReactions: false,
      enableMentions: false,
      enableFileUpload: false,
      enableTypingIndicators: false,
      enableReadReceipts: false,
      maxMessageLength: 1000,
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedFileTypes: ['image', 'document']
    }
  },
  comment: {
    default: {
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: true,
      enableNestedReplies: true,
      maxNestingLevel: 5,
      maxCommentLength: 1000,
      maxFileSize: 5 * 1024 * 1024, // 5MB
      allowedFileTypes: ['image', 'document']
    },
    minimal: {
      enableReactions: false,
      enableMentions: false,
      enableFileUpload: false,
      enableNestedReplies: false,
      maxNestingLevel: 1,
      maxCommentLength: 500,
      maxFileSize: 2 * 1024 * 1024, // 2MB
      allowedFileTypes: ['image']
    }
  },
  activity: {
    default: {
      enableFiltering: true,
      enableSearch: true,
      enablePagination: true,
      enableRealTime: true,
      itemsPerPage: 50,
      maxItems: 1000,
      enablePrivacyControls: true
    },
    minimal: {
      enableFiltering: false,
      enableSearch: false,
      enablePagination: false,
      enableRealTime: false,
      itemsPerPage: 20,
      maxItems: 100,
      enablePrivacyControls: false
    }
  },
  mention: {
    default: {
      enableNotifications: true,
      enableSound: true,
      enableEmail: true,
      enablePush: true,
      maxMentionsPerMessage: 10,
      enableAutoComplete: true
    },
    minimal: {
      enableNotifications: false,
      enableSound: false,
      enableEmail: false,
      enablePush: false,
      maxMentionsPerMessage: 5,
      enableAutoComplete: false
    }
  },
  template: {
    default: {
      enableVariables: true,
      enableCategories: true,
      enableSharing: true,
      enableAnalytics: true,
      maxVariables: 20,
      maxTemplateLength: 5000,
      enableUsageTracking: true
    },
    minimal: {
      enableVariables: false,
      enableCategories: false,
      enableSharing: false,
      enableAnalytics: false,
      maxVariables: 5,
      maxTemplateLength: 1000,
      enableUsageTracking: false
    }
  }
};

// ============================================================================
// PRESETS
// ============================================================================

export const CommunicationPresets = {
  // Chat presets
  chatPresets: {
    general: {
      name: 'General Chat',
      type: 'group',
      isPrivate: false,
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: true
    },
    project: {
      name: 'Project Chat',
      type: 'project',
      isPrivate: false,
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: true,
      enablePolls: true
    },
    support: {
      name: 'Support Chat',
      type: 'support',
      isPrivate: true,
      enableReactions: false,
      enableMentions: true,
      enableFileUpload: true,
      enableTranscripts: true
    }
  },

  // Comment presets
  commentPresets: {
    file: {
      contentType: 'file',
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: true,
      enableNestedReplies: true
    },
    project: {
      contentType: 'project',
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: false,
      enableNestedReplies: true
    },
    task: {
      contentType: 'task',
      enableReactions: true,
      enableMentions: true,
      enableFileUpload: true,
      enableNestedReplies: false
    }
  },

  // Activity presets
  activityPresets: {
    user: {
      userId: 'current-user',
      enableFiltering: true,
      enableSearch: true,
      enableRealTime: true,
      isPublic: false
    },
    public: {
      enableFiltering: true,
      enableSearch: true,
      enableRealTime: true,
      isPublic: true
    },
    team: {
      enableFiltering: true,
      enableSearch: true,
      enableRealTime: true,
      isPublic: false,
      organizationId: 'current-org'
    }
  },

  // Mention presets
  mentionPresets: {
    chat: {
      contextType: 'chat',
      enableNotifications: true,
      enableSound: true,
      enableEmail: false,
      enablePush: true
    },
    comment: {
      contextType: 'comment',
      enableNotifications: true,
      enableSound: false,
      enableEmail: true,
      enablePush: true
    },
    activity: {
      contextType: 'activity',
      enableNotifications: false,
      enableSound: false,
      enableEmail: false,
      enablePush: false
    }
  },

  // Template presets
  templatePresets: {
    greeting: {
      category: 'greeting',
      enableVariables: true,
      enableSharing: true,
      isPublic: true,
      variables: ['name', 'company']
    },
    notification: {
      category: 'notification',
      enableVariables: true,
      enableSharing: false,
      isPublic: false,
      variables: ['title', 'message', 'date']
    },
    reminder: {
      category: 'reminder',
      enableVariables: true,
      enableSharing: true,
      isPublic: true,
      variables: ['event', 'date', 'time', 'location']
    }
  }
};

// ============================================================================
// EXPORT ALL
// ============================================================================

// All components and utilities are exported above as named exports
// This provides better tree-shaking and explicit imports
