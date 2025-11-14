'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { X, ArrowRight, Lightbulb, Zap, Link, TrendingUp } from 'lucide-react';

interface OnboardingRecommendation {
  id: string;
  type: 'setup' | 'feature' | 'integration' | 'upgrade';
  title: string;
  description: string;
  action?: string;
  priority: number;
  isActive: boolean;
  dismissed: boolean;
}

const typeIcons = {
  setup: Lightbulb,
  feature: Zap,
  integration: Link,
  upgrade: TrendingUp
};

const typeColors = {
  setup: 'bg-blue-100 text-blue-800',
  feature: 'bg-green-100 text-green-800',
  integration: 'bg-purple-100 text-purple-800',
  upgrade: 'bg-orange-100 text-orange-800'
};

export function OnboardingRecommendations() {
  const [recommendations, setRecommendations] = useState<OnboardingRecommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const response = await fetch('/api/onboarding/recommendations');
      if (response.ok) {
        const data = await response.json();
        setRecommendations(data.recommendations);
      }
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const dismissRecommendation = async (recommendationId: string) => {
    try {
      const response = await fetch(`/api/onboarding/recommendations?id=${recommendationId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setRecommendations(prev => 
          prev.filter(rec => rec.id !== recommendationId)
        );
      }
    } catch (error) {
      console.error('Failed to dismiss recommendation:', error);
    }
  };

  const handleAction = (action?: string) => {
    if (action) {
      // Navigate to the action URL or trigger the action
      if (action.startsWith('/')) {
        window.location.href = action;
      } else {
        // Handle other actions (e.g., open modal, trigger function)
        console.log('Action triggered:', action);
      }
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="space-y-2">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <div className="text-gray-500">
            <Lightbulb className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            <p>No recommendations at the moment.</p>
            <p className="text-sm">We'll suggest personalized tips as you use the platform.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-yellow-500" />
          Personalized Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((recommendation) => {
          const Icon = typeIcons[recommendation.type];
          const colorClass = typeColors[recommendation.type];
          
          return (
            <div
              key={recommendation.id}
              className="border rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-lg ${colorClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">
                        {recommendation.title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {recommendation.description}
                      </p>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => dismissRecommendation(recommendation.id)}
                      className="flex-shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${colorClass}`}
                      >
                        {recommendation.type}
                      </Badge>
                      <Badge 
                        variant="secondary" 
                        className="text-xs"
                      >
                        Priority {recommendation.priority}
                      </Badge>
                    </div>
                    
                    {recommendation.action && (
                      <Button
                        size="sm"
                        onClick={() => handleAction(recommendation.action)}
                        className="ml-2"
                      >
                        {recommendation.type === 'setup' && 'Get Started'}
                        {recommendation.type === 'feature' && 'Explore'}
                        {recommendation.type === 'integration' && 'Connect'}
                        {recommendation.type === 'upgrade' && 'Upgrade'}
                        <ArrowRight className="h-4 w-4 ml-1" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        
        {recommendations.length > 3 && (
          <div className="text-center pt-2">
            <p className="text-sm text-gray-500">
              Showing top {Math.min(3, recommendations.length)} recommendations
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
