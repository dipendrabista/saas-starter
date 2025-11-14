/**
 * Advanced Message Search & Filtering System
 * 
 * Comprehensive search functionality for messages, comments, and content
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface SearchFilters {
  query?: string;
  userId?: string;
  roomId?: string;
  contentType?: string;
  contentId?: string;
  messageType?: string;
  dateFrom?: Date;
  dateTo?: Date;
  hasAttachments?: boolean;
  hasMentions?: boolean;
  isEdited?: boolean;
  isDeleted?: boolean;
  limit?: number;
  offset?: number;
  sortBy?: 'relevance' | 'date' | 'user';
  sortOrder?: 'asc' | 'desc';
}

export interface SearchResult {
  id: string;
  content: string;
  type: 'message' | 'comment';
  userId: string;
  userName: string;
  userAvatar?: string;
  roomId?: string;
  roomName?: string;
  contentType?: string;
  contentId?: string;
  messageType?: string;
  createdAt: Date;
  updatedAt: Date;
  relevanceScore?: number;
  highlights?: string[];
  attachments?: any[];
  metadata?: any;
}

export interface SearchStats {
  totalResults: number;
  resultsByType: { messages: number; comments: number };
  resultsByUser: Record<string, number>;
  resultsByRoom: Record<string, number>;
  searchTime: number;
}

export class SearchService {
  
  // Main search function
  async search(filters: SearchFilters): Promise<{
    results: SearchResult[];
    stats: SearchStats;
  }> {
    const startTime = Date.now();
    
    // Build search conditions
    const conditions = this.buildSearchConditions(filters);
    
    // Search messages
    const messageResults = await this.searchMessages(conditions, filters);
    
    // Search comments
    const commentResults = await this.searchComments(conditions, filters);
    
    // Combine and sort results
    const allResults = [...messageResults, ...commentResults];
    const sortedResults = this.sortResults(allResults, filters);
    
    // Calculate statistics
    const stats: SearchStats = {
      totalResults: sortedResults.length,
      resultsByType: {
        messages: messageResults.length,
        comments: commentResults.length
      },
      resultsByUser: this.calculateUserStats(sortedResults),
      resultsByRoom: this.calculateRoomStats(sortedResults),
      searchTime: Date.now() - startTime
    };
    
    return {
      results: sortedResults.slice(filters.offset || 0, (filters.offset || 0) + (filters.limit || 50)),
      stats
    };
  }

  private buildSearchConditions(filters: SearchFilters): any {
    const conditions: any = {};
    
    if (filters.userId) {
      conditions.userId = filters.userId;
    }
    
    if (filters.roomId) {
      conditions.roomId = filters.roomId;
    }
    
    if (filters.contentType) {
      conditions.contentType = filters.contentType;
    }
    
    if (filters.contentId) {
      conditions.contentId = filters.contentId;
    }
    
    if (filters.messageType) {
      conditions.messageType = filters.messageType;
    }
    
    if (filters.dateFrom || filters.dateTo) {
      conditions.createdAt = {};
      if (filters.dateFrom) conditions.createdAt.gte = filters.dateFrom;
      if (filters.dateTo) conditions.createdAt.lte = filters.dateTo;
    }
    
    if (filters.isEdited !== undefined) {
      conditions.isEdited = filters.isEdited;
    }
    
    if (filters.isDeleted !== undefined) {
      conditions.isDeleted = filters.isDeleted;
    } else {
      conditions.isDeleted = false; // Default to exclude deleted content
    }
    
    return conditions;
  }

  private async searchMessages(conditions: any, filters: SearchFilters): Promise<SearchResult[]> {
    const query = filters.query?.toLowerCase();
    
    let whereClause: any = {
      ...conditions,
      deletedAt: null
    };
    
    // Add text search if query provided
    if (query) {
      whereClause.content = {
        contains: query,
        mode: 'insensitive'
      };
    }
    
    // Add attachment filter
    if (filters.hasAttachments !== undefined) {
      if (filters.hasAttachments) {
        whereClause.attachments = { not: null };
      } else {
        whereClause.attachments = null;
      }
    }
    
    const messages = await prisma.chatMessage.findMany({
      where: whereClause,
      include: {
        user: {
          select: { id: true, name: true, image: true }
        },
        room: {
          select: { id: true, name: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 50
    });
    
    return messages.map(msg => ({
      id: msg.id,
      content: msg.content,
      type: 'message' as const,
      userId: msg.userId,
      userName: msg.user.name || 'Unknown',
      userAvatar: msg.user.image || undefined,
      roomId: msg.roomId,
      roomName: msg.room.name,
      messageType: msg.messageType,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt,
      relevanceScore: query ? this.calculateRelevanceScore(msg.content, query) : undefined,
      highlights: query ? this.generateHighlights(msg.content, query) : undefined,
      attachments: msg.attachments ? JSON.parse(msg.attachments) : undefined,
      metadata: msg.metadata ? JSON.parse(msg.metadata) : undefined
    }));
  }

  private async searchComments(conditions: any, filters: SearchFilters): Promise<SearchResult[]> {
    const query = filters.query?.toLowerCase();
    
    let whereClause: any = {
      ...conditions,
      isDeleted: false
    };
    
    // Add text search if query provided
    if (query) {
      whereClause.content = {
        contains: query,
        mode: 'insensitive'
      };
    }
    
    // Add attachment filter
    if (filters.hasAttachments !== undefined) {
      if (filters.hasAttachments) {
        whereClause.attachments = { not: null };
      } else {
        whereClause.attachments = null;
      }
    }
    
    const comments = await prisma.comment.findMany({
      where: whereClause,
      include: {
        user: {
          select: { id: true, name: true, image: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: filters.limit || 50
    });
    
    return comments.map(comment => ({
      id: comment.id,
      content: comment.content,
      type: 'comment' as const,
      userId: comment.userId,
      userName: comment.user.name || 'Unknown',
      userAvatar: comment.user.image || undefined,
      contentType: comment.contentType,
      contentId: comment.contentId,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      relevanceScore: query ? this.calculateRelevanceScore(comment.content, query) : undefined,
      highlights: query ? this.generateHighlights(comment.content, query) : undefined,
      attachments: comment.attachments ? JSON.parse(comment.attachments) : undefined,
      metadata: comment.metadata ? JSON.parse(comment.metadata) : undefined
    }));
  }

  private calculateRelevanceScore(content: string, query: string): number {
    const contentLower = content.toLowerCase();
    const queryLower = query.toLowerCase();
    
    let score = 0;
    
    // Exact match gets highest score
    if (contentLower.includes(queryLower)) {
      score += 100;
    }
    
    // Word boundary matches get high score
    const wordBoundaryRegex = new RegExp(`\\b${queryLower}\\b`, 'g');
    const wordMatches = contentLower.match(wordBoundaryRegex);
    if (wordMatches) {
      score += wordMatches.length * 50;
    }
    
    // Partial word matches get medium score
    const partialMatches = contentLower.split(queryLower).length - 1;
    score += partialMatches * 10;
    
    // Shorter content with matches gets bonus
    if (content.length < 100) {
      score += 20;
    }
    
    return Math.min(score, 1000); // Cap at 1000
  }

  private generateHighlights(content: string, query: string): string[] {
    const highlights: string[] = [];
    const queryLower = query.toLowerCase();
    const contentLower = content.toLowerCase();
    
    let index = contentLower.indexOf(queryLower);
    while (index !== -1) {
      const start = Math.max(0, index - 50);
      const end = Math.min(content.length, index + query.length + 50);
      const snippet = content.substring(start, end);
      
      // Highlight the query in the snippet
      const highlightedSnippet = snippet.replace(
        new RegExp(query, 'gi'),
        `<mark>$&</mark>`
      );
      
      highlights.push(highlightedSnippet);
      
      index = contentLower.indexOf(queryLower, index + 1);
    }
    
    return highlights.slice(0, 3); // Limit to 3 highlights
  }

  private sortResults(results: SearchResult[], filters: SearchFilters): SearchResult[] {
    const sortBy = filters.sortBy || 'relevance';
    const sortOrder = filters.sortOrder || 'desc';
    
    return results.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'relevance':
          comparison = (a.relevanceScore || 0) - (b.relevanceScore || 0);
          break;
        case 'date':
          comparison = a.createdAt.getTime() - b.createdAt.getTime();
          break;
        case 'user':
          comparison = a.userName.localeCompare(b.userName);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  private calculateUserStats(results: SearchResult[]): Record<string, number> {
    const stats: Record<string, number> = {};
    results.forEach(result => {
      stats[result.userName] = (stats[result.userName] || 0) + 1;
    });
    return stats;
  }

  private calculateRoomStats(results: SearchResult[]): Record<string, number> {
    const stats: Record<string, number> = {};
    results.forEach(result => {
      if (result.roomName) {
        stats[result.roomName] = (stats[result.roomName] || 0) + 1;
      }
    });
    return stats;
  }

  // Advanced search features
  async searchByUser(userId: string, query?: string, limit: number = 50): Promise<SearchResult[]> {
    return this.search({
      userId,
      query,
      limit
    }).then(result => result.results);
  }

  async searchByRoom(roomId: string, query?: string, limit: number = 50): Promise<SearchResult[]> {
    return this.search({
      roomId,
      query,
      limit
    }).then(result => result.results);
  }

  async searchByDateRange(
    dateFrom: Date, 
    dateTo: Date, 
    query?: string, 
    limit: number = 50
  ): Promise<SearchResult[]> {
    return this.search({
      dateFrom,
      dateTo,
      query,
      limit
    }).then(result => result.results);
  }

  async searchWithAttachments(query?: string, limit: number = 50): Promise<SearchResult[]> {
    return this.search({
      hasAttachments: true,
      query,
      limit
    }).then(result => result.results);
  }

  async searchMentions(userId: string, limit: number = 50): Promise<SearchResult[]> {
    // Find messages/comments that mention the user
    const mentions = await prisma.mention.findMany({
      where: { mentionedUserId: userId },
      include: {
        message: {
          include: {
            user: { select: { id: true, name: true, image: true } },
            room: { select: { id: true, name: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: limit
    });

    return mentions.map(mention => ({
      id: mention.message.id,
      content: mention.message.content,
      type: 'message' as const,
      userId: mention.message.userId,
      userName: mention.message.user.name || 'Unknown',
      userAvatar: mention.message.user.image || undefined,
      roomId: mention.message.roomId,
      roomName: mention.message.room.name,
      messageType: mention.message.messageType,
      createdAt: mention.message.createdAt,
      updatedAt: mention.message.updatedAt,
      metadata: { mentionId: mention.id, mentionerId: mention.mentionerId }
    }));
  }

  // Search suggestions
  async getSearchSuggestions(query: string, limit: number = 10): Promise<{
    users: string[];
    rooms: string[];
    hashtags: string[];
    commonWords: string[];
  }> {
    const suggestions = {
      users: [] as string[],
      rooms: [] as string[],
      hashtags: [] as string[],
      commonWords: [] as string[]
    };

    if (query.length < 2) return suggestions;

    // User suggestions
    const users = await prisma.user.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive'
        }
      },
      select: { name: true },
      take: limit
    });
    suggestions.users = users.map(u => u.name || '').filter(Boolean);

    // Room suggestions
    const rooms = await prisma.chatRoom.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive'
        }
      },
      select: { name: true },
      take: limit
    });
    suggestions.rooms = rooms.map(r => r.name);

    // Hashtag suggestions (extract from message content)
    const hashtagRegex = /#\w+/g;
    const messages = await prisma.chatMessage.findMany({
      where: {
        content: {
          contains: query,
          mode: 'insensitive'
        }
      },
      select: { content: true },
      take: 100
    });

    const hashtags = new Set<string>();
    messages.forEach(msg => {
      const matches = msg.content.match(hashtagRegex);
      if (matches) {
        matches.forEach(tag => {
          if (tag.toLowerCase().includes(query.toLowerCase())) {
            hashtags.add(tag);
          }
        });
      }
    });
    suggestions.hashtags = Array.from(hashtags).slice(0, limit);

    return suggestions;
  }

  // Search analytics
  async getSearchAnalytics(days: number = 30): Promise<{
    totalSearches: number;
    uniqueUsers: number;
    popularQueries: Array<{ query: string; count: number }>;
    searchTrends: Array<{ date: string; searches: number }>;
  }> {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // This would require a search_logs table in production
    // For now, return mock data
    return {
      totalSearches: 0,
      uniqueUsers: 0,
      popularQueries: [],
      searchTrends: []
    };
  }
}

export default SearchService;
