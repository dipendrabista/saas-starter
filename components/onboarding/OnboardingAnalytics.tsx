/**
 * Onboarding Analytics Dashboard
 * 
 * Comprehensive analytics and insights for onboarding system
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { Button } from '@/components/common/Button';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  BarChart3,
  Activity,
  Target,
  Zap
} from 'lucide-react';

interface OnboardingMetrics {
  totalUsers: number;
  completedUsers: number;
  completionRate: number;
  averageCompletionTime: number;
  dropOffPoints: DropOffPoint[];
  userSatisfaction: number;
  stepPerformance: StepPerformance[];
  cohortAnalysis: CohortAnalysis[];
  realTimeStats: RealTimeStats;
}

interface DropOffPoint {
  stepId: string;
  stepName: string;
  dropOffRate: number;
  averageTimeSpent: number;
  commonReasons: string[];
}

interface StepPerformance {
  stepId: string;
  stepName: string;
  completionRate: number;
  averageTime: number;
  successRate: number;
  userFeedback: number;
}

interface CohortAnalysis {
  cohort: string;
  size: number;
  completionRate: number;
  averageTime: number;
  satisfaction: number;
  retention: number;
}

interface RealTimeStats {
  activeUsers: number;
  currentStep: string;
  completionRate: number;
  issues: Issue[];
  performance: PerformanceMetric[];
}

interface Issue {
  type: string;
  severity: 'low' | 'medium' | 'high';
  count: number;
  description: string;
  affectedUsers: number;
}

interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

export function OnboardingAnalytics() {
  const [metrics, setMetrics] = useState<OnboardingMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'performance' | 'cohorts' | 'realtime'>('overview');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/onboarding/analytics');
      
      if (!response.ok) {
        throw new Error('Failed to fetch analytics');
      }

      const data = await response.json();
      setMetrics(data.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const trackEvent = async (event: string, data?: any) => {
    try {
      await fetch('/api/onboarding/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ event, data }),
      });
    } catch (error) {
      console.error('Failed to track event:', error);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            Failed to Load Analytics
          </p>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {error || 'Unable to load onboarding analytics data'}
          </p>
          <Button onClick={fetchAnalytics}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Onboarding Analytics
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive insights into user onboarding performance
          </p>
        </div>
        <Button onClick={fetchAnalytics} variant="outline">
          Refresh Data
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.completionRate.toFixed(1)}%</div>
            <Progress value={metrics.completionRate} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {metrics.completedUsers} of {metrics.totalUsers} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.averageCompletionTime}m</div>
            <p className="text-xs text-muted-foreground">
              Time to complete onboarding
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.userSatisfaction.toFixed(1)}/5</div>
            <p className="text-xs text-muted-foreground">
              User satisfaction score
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'performance', label: 'Performance', icon: TrendingUp },
          { id: 'cohorts', label: 'Cohorts', icon: Users },
          { id: 'realtime', label: 'Real-time', icon: Activity }
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as any)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === id
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Step Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Step Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.stepPerformance.map((step, index) => (
                  <div key={step.stepId} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{step.stepName}</span>
                        <Badge variant={step.completionRate > 80 ? 'default' : 'secondary'}>
                          {step.completionRate.toFixed(1)}%
                        </Badge>
                      </div>
                      <Progress value={step.completionRate} className="mt-1" />
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-600 dark:text-gray-400">
                        <span>Time: {step.averageTime}m</span>
                        <span>Success: {step.successRate}%</span>
                        <span>Rating: {step.userFeedback.toFixed(1)}/5</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Drop-off Points */}
          <Card>
            <CardHeader>
              <CardTitle>Drop-off Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.dropOffPoints.map((point, index) => (
                  <div key={point.stepId} className="border-l-4 border-red-500 pl-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{point.stepName}</span>
                      <Badge variant="destructive">
                        {point.dropOffRate.toFixed(1)}% drop-off
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Avg. time: {point.averageTimeSpent}m
                    </p>
                    <div className="mt-2">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        Common reasons:
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {point.commonReasons.map((reason, i) => (
                          <Badge key={i} variant="outline" className="text-xs">
                            {reason}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'performance' && (
        <div className="space-y-6">
          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {metrics.realTimeStats.performance.map((metric, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{metric.name}</p>
                      <p className="text-2xl font-bold">
                        {metric.value} {metric.unit}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      {metric.trend === 'up' && <TrendingUp className="h-4 w-4 text-green-500" />}
                      {metric.trend === 'down' && <TrendingDown className="h-4 w-4 text-red-500" />}
                      {metric.trend === 'stable' && <div className="h-4 w-4 bg-gray-400 rounded-full" />}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cohorts' && (
        <div className="space-y-6">
          {/* Cohort Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Cohort Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Cohort</th>
                      <th className="text-left py-2">Size</th>
                      <th className="text-left py-2">Completion</th>
                      <th className="text-left py-2">Avg. Time</th>
                      <th className="text-left py-2">Satisfaction</th>
                      <th className="text-left py-2">Retention</th>
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.cohortAnalysis.map((cohort, index) => (
                      <tr key={cohort.cohort} className="border-b">
                        <td className="py-2 font-medium">{cohort.cohort}</td>
                        <td className="py-2">{cohort.size}</td>
                        <td className="py-2">
                          <div className="flex items-center space-x-2">
                            <span>{cohort.completionRate.toFixed(1)}%</span>
                            <Progress value={cohort.completionRate} className="w-16" />
                          </div>
                        </td>
                        <td className="py-2">{cohort.averageTime}m</td>
                        <td className="py-2">{cohort.satisfaction.toFixed(1)}/5</td>
                        <td className="py-2">{cohort.retention}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'realtime' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Real-time Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Real-time Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Active Users</span>
                  <span className="text-2xl font-bold">{metrics.realTimeStats.activeUsers}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Current Step</span>
                  <Badge variant="outline">{metrics.realTimeStats.currentStep}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">Today's Completion</span>
                  <span className="text-2xl font-bold">{metrics.realTimeStats.completionRate}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Issues */}
          <Card>
            <CardHeader>
              <CardTitle>Current Issues</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.realTimeStats.issues.map((issue, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <AlertTriangle className={`h-5 w-5 mt-0.5 ${
                      issue.severity === 'high' ? 'text-red-500' :
                      issue.severity === 'medium' ? 'text-yellow-500' : 'text-green-500'
                    }`} />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{issue.type}</span>
                        <Badge variant={
                          issue.severity === 'high' ? 'destructive' :
                          issue.severity === 'medium' ? 'secondary' : 'default'
                        }>
                          {issue.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {issue.description}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {issue.count} occurrences, {issue.affectedUsers} users affected
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
