/**
 * AI-Powered Scheduling Component
 * 
 * Smart scheduling suggestions and conflict resolution
 */

'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Input } from '@/components/common/Input';
import { 
  Brain,
  Zap,
  Clock,
  Users,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  Target,
  TrendingUp,
  BarChart3,
  Settings,
  RefreshCw,
  Play,
  Pause,
  Stop
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface SchedulingSuggestion {
  id: string;
  type: 'optimal_time' | 'conflict_resolution' | 'resource_optimization' | 'attendee_preference';
  title: string;
  description: string;
  confidence: number; // 0-100
  impact: 'high' | 'medium' | 'low';
  timeSlot?: {
    start: Date;
    end: Date;
    duration: number;
  };
  attendees?: string[];
  resources?: string[];
  conflicts?: Array<{
    id: string;
    title: string;
    type: 'time_conflict' | 'resource_conflict' | 'attendee_conflict';
    severity: 'high' | 'medium' | 'low';
  }>;
  alternatives?: Array<{
    start: Date;
    end: Date;
    attendees: string[];
    resources: string[];
  }>;
}

interface GenericAISchedulingProps {
  suggestions: SchedulingSuggestion[];
  onApplySuggestion: (suggestionId: string) => void;
  onRejectSuggestion: (suggestionId: string, reason: string) => void;
  onGenerateSuggestions: (criteria: any) => Promise<void>;
  onOptimizeSchedule: (scheduleId: string) => Promise<void>;
  className?: string;
  theme?: 'default' | 'minimal' | 'modern' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  enableConflictResolution?: boolean;
  enableResourceOptimization?: boolean;
  enableAttendeePreferences?: boolean;
  enableSmartSuggestions?: boolean;
}

export default function GenericAIScheduling({
  suggestions = [],
  onApplySuggestion,
  onRejectSuggestion,
  onGenerateSuggestions,
  onOptimizeSchedule,
  className = '',
  theme = 'default',
  size = 'md',
  enableConflictResolution = true,
  enableResourceOptimization = true,
  enableAttendeePreferences = true,
  enableSmartSuggestions = true
}: GenericAISchedulingProps) {
  const [activeTab, setActiveTab] = useState<'suggestions' | 'conflicts' | 'optimization' | 'analytics'>('suggestions');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState<SchedulingSuggestion | null>(null);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'optimal_time': return Clock;
      case 'conflict_resolution': return AlertTriangle;
      case 'resource_optimization': return Target;
      case 'attendee_preference': return Users;
      default: return Lightbulb;
    }
  };

  const themeClasses = {
    default: 'bg-white border border-gray-200 shadow-sm',
    minimal: 'bg-transparent border-0',
    modern: 'bg-white/95 backdrop-blur-sm border border-gray-200/50 shadow-md',
    dark: 'bg-white border border-gray-200 shadow-sm'
  };

  const sizeClasses = {
    sm: 'h-96',
    md: 'h-[600px]',
    lg: 'h-[800px]'
  };

  return (
    <div className={cn(
      'w-full rounded-lg',
      themeClasses[theme],
      sizeClasses[size],
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Brain className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">AI-Powered Scheduling</h2>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setIsGenerating(true);
                onGenerateSuggestions({}).finally(() => setIsGenerating(false));
              }}
              disabled={isGenerating}
            >
              {isGenerating ? (
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Zap className="w-4 h-4 mr-2" />
              )}
              Generate Suggestions
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{suggestions.length}</div>
            <div className="text-sm text-gray-500">Suggestions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {suggestions.filter(s => s.confidence >= 80).length}
            </div>
            <div className="text-sm text-gray-500">High Confidence</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {suggestions.filter(s => s.impact === 'high').length}
            </div>
            <div className="text-sm text-gray-500">High Impact</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {suggestions.reduce((acc, s) => acc + s.conflicts?.length || 0, 0)}
            </div>
            <div className="text-sm text-gray-500">Conflicts</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex space-x-8 px-4">
          {[
            { id: 'suggestions', label: 'Smart Suggestions', icon: Lightbulb },
            { id: 'conflicts', label: 'Conflict Resolution', icon: AlertTriangle },
            { id: 'optimization', label: 'Resource Optimization', icon: Target },
            { id: 'analytics', label: 'Analytics', icon: BarChart3 }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                'flex items-center space-x-2 py-4 border-b-2 transition-colors',
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'suggestions' && (
          <div className="p-4">
            <div className="space-y-4">
              {suggestions.map(suggestion => {
                const SuggestionIcon = getSuggestionIcon(suggestion.type);
                return (
                  <Card key={suggestion.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <SuggestionIcon className="w-6 h-6 text-blue-600" />
                          <div>
                            <CardTitle className="text-lg">{suggestion.title}</CardTitle>
                            <p className="text-sm text-gray-500">{suggestion.description}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge className={getImpactColor(suggestion.impact)}>
                              {suggestion.impact} impact
                            </Badge>
                            <Badge variant="outline" className={getConfidenceColor(suggestion.confidence)}>
                              {suggestion.confidence}% confidence
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            size="sm"
                            onClick={() => onApplySuggestion(suggestion.id)}
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Apply
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onRejectSuggestion(suggestion.id, 'Not suitable')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    
                    {suggestion.timeSlot && (
                      <CardContent>
                        <div className="space-y-3">
                          <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-1">Suggested Time</h4>
                            <p className="text-sm text-gray-500">
                              {suggestion.timeSlot.start.toLocaleString()} - {suggestion.timeSlot.end.toLocaleString()}
                            </p>
                          </div>
                          
                          {suggestion.attendees && suggestion.attendees.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-1">Attendees</h4>
                              <div className="flex flex-wrap gap-1">
                                {suggestion.attendees.map(attendee => (
                                  <Badge key={attendee} variant="secondary" className="text-xs">
                                    {attendee}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          {suggestion.resources && suggestion.resources.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 mb-1">Resources</h4>
                              <div className="flex flex-wrap gap-1">
                                {suggestion.resources.map(resource => (
                                  <Badge key={resource} variant="outline" className="text-xs">
                                    {resource}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'conflicts' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <AlertTriangle className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Conflict resolution coming soon</p>
              <p className="text-sm">Automatically detect and resolve scheduling conflicts</p>
            </div>
          </div>
        )}

        {activeTab === 'optimization' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Resource optimization coming soon</p>
              <p className="text-sm">Optimize resource allocation and utilization</p>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="p-4">
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Analytics dashboard coming soon</p>
              <p className="text-sm">Track AI suggestion performance and accuracy</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
