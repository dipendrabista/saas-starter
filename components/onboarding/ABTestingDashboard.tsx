/**
 * A/B Testing Dashboard Component
 * 
 * Built-in A/B testing for onboarding optimization
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  FlaskConical, 
  TrendingUp, 
  Users, 
  Target, 
  BarChart3,
  Play,
  Pause,
  Square,
  CheckCircle,
  AlertTriangle,
  Clock,
  Award,
  Zap,
  Activity
} from 'lucide-react';

interface Experiment {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'cancelled';
  startDate: Date;
  endDate?: Date;
  targetAudience: {
    userRoles: string[];
    userSegments: string[];
    conditions: any[];
    percentage: number;
  };
  variants: Variant[];
  metrics: Metric[];
  results?: ExperimentResults;
  createdAt: Date;
  updatedAt: Date;
}

interface Variant {
  id: string;
  name: string;
  description: string;
  weight: number;
  config: any;
  isControl: boolean;
}

interface Metric {
  id: string;
  name: string;
  description: string;
  type: 'conversion' | 'engagement' | 'retention' | 'custom';
  target: string;
  primary: boolean;
}

interface ExperimentResults {
  totalUsers: number;
  variants: VariantResults[];
  statisticalSignificance: number;
  confidenceLevel: number;
  winner?: string;
  recommendation: string;
}

interface VariantResults {
  variantId: string;
  users: number;
  conversions: number;
  conversionRate: number;
  engagement: number;
  retention: number;
  metrics: MetricResult[];
}

interface MetricResult {
  metricId: string;
  value: number;
  improvement: number;
}

export function ABTestingDashboard() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [selectedExperiment, setSelectedExperiment] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'experiments' | 'results' | 'create'>('overview');

  useEffect(() => {
    fetchExperiments();
  }, []);

  const fetchExperiments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/onboarding/ab-testing/experiments');
      
      if (response.ok) {
        const data = await response.json();
        setExperiments(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const startExperiment = async (experimentId: string) => {
    try {
      const response = await fetch(`/api/onboarding/ab-testing/experiments/${experimentId}/start`, {
        method: 'POST'
      });
      
      if (response.ok) {
        await fetchExperiments();
      }
    } catch (error) {
      console.error('Failed to start experiment:', error);
    }
  };

  const stopExperiment = async (experimentId: string) => {
    try {
      const response = await fetch(`/api/onboarding/ab-testing/experiments/${experimentId}/stop`, {
        method: 'POST'
      });
      
      if (response.ok) {
        await fetchExperiments();
      }
    } catch (error) {
      console.error('Failed to stop experiment:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'completed': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running': return <Play className="h-4 w-4" />;
      case 'paused': return <Pause className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'cancelled': return <Square className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            A/B Testing Dashboard
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Optimize onboarding with data-driven experiments
          </p>
        </div>
        <Button onClick={fetchExperiments} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Experiments</CardTitle>
            <FlaskConical className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{experiments.length}</div>
            <p className="text-xs text-muted-foreground">
              All experiments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {experiments.filter(e => e.status === 'running').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently running
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {experiments.filter(e => e.status === 'completed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Finished experiments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">78%</div>
            <p className="text-xs text-muted-foreground">
              Experiments with positive results
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'experiments', label: 'Experiments', icon: FlaskConical },
          { id: 'results', label: 'Results', icon: Target },
          { id: 'create', label: 'Create', icon: Zap }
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
          {/* Recent Experiments */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Experiments</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {experiments.slice(0, 5).map((experiment) => (
                  <div key={experiment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{experiment.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {experiment.description}
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(experiment.status)}>
                        {experiment.status}
                      </Badge>
                      {experiment.status === 'running' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => stopExperiment(experiment.id)}
                        >
                          <Square className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Average Conversion Rate</span>
                  <span className="text-2xl font-bold text-green-600">24.5%</span>
                </div>
                <Progress value={24.5} className="w-full" />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Average Engagement</span>
                  <span className="text-2xl font-bold text-blue-600">78.2%</span>
                </div>
                <Progress value={78.2} className="w-full" />
                
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Statistical Significance</span>
                  <span className="text-2xl font-bold text-purple-600">89.3%</span>
                </div>
                <Progress value={89.3} className="w-full" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'experiments' && (
        <div className="space-y-4">
          {experiments.map((experiment) => (
            <Card key={experiment.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{experiment.name}</CardTitle>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {experiment.description}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge className={getStatusColor(experiment.status)}>
                      {getStatusIcon(experiment.status)}
                      <span className="ml-1">{experiment.status}</span>
                    </Badge>
                    {experiment.status === 'draft' && (
                      <Button
                        size="sm"
                        onClick={() => startExperiment(experiment.id)}
                      >
                        <Play className="h-3 w-3 mr-1" />
                        Start
                      </Button>
                    )}
                    {experiment.status === 'running' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => stopExperiment(experiment.id)}
                      >
                        <Square className="h-3 w-3 mr-1" />
                        Stop
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Hypothesis */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                      Hypothesis
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {experiment.hypothesis}
                    </p>
                  </div>

                  {/* Variants */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                      Variants
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {experiment.variants.map((variant) => (
                        <div key={variant.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-medium">{variant.name}</h5>
                            {variant.isControl && (
                              <Badge variant="outline" className="text-xs">
                                Control
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {variant.description}
                          </p>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">Weight:</span>
                            <Progress value={variant.weight} className="w-16" />
                            <span className="text-sm text-gray-500">{variant.weight}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Metrics */}
                  <div>
                    <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                      Metrics
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {experiment.metrics.map((metric) => (
                        <Badge
                          key={metric.id}
                          variant={metric.primary ? 'default' : 'outline'}
                          className="flex items-center space-x-1"
                        >
                          <Target className="h-3 w-3" />
                          <span>{metric.name}</span>
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Results */}
                  {experiment.results && (
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                        Results
                      </h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Total Users:</span>
                          <span className="font-medium">{experiment.results.totalUsers}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Confidence Level:</span>
                          <span className="font-medium">{experiment.results.confidenceLevel.toFixed(1)}%</span>
                        </div>
                        {experiment.results.winner && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Winner:</span>
                            <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                              {experiment.results.winner}
                            </Badge>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'results' && (
        <div className="space-y-6">
          {experiments.filter(e => e.results).map((experiment) => (
            <Card key={experiment.id}>
              <CardHeader>
                <CardTitle>{experiment.name} - Results</CardTitle>
              </CardHeader>
              <CardContent>
                {experiment.results && (
                  <div className="space-y-6">
                    {/* Summary */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{experiment.results.totalUsers}</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Total Users</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{experiment.results.confidenceLevel.toFixed(1)}%</div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Confidence Level</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">
                          {experiment.results.winner ? '✓' : '?'}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {experiment.results.winner ? 'Clear Winner' : 'Inconclusive'}
                        </p>
                      </div>
                    </div>

                    {/* Variant Results */}
                    <div className="space-y-4">
                      <h4 className="font-medium">Variant Performance</h4>
                      {experiment.results.variants.map((variant) => (
                        <div key={variant.variantId} className="p-4 border rounded-lg">
                          <div className="flex items-center justify-between mb-4">
                            <h5 className="font-medium">{variant.variantId}</h5>
                            <div className="flex items-center space-x-4">
                              <div className="text-center">
                                <div className="text-lg font-bold">{variant.conversionRate.toFixed(1)}%</div>
                                <p className="text-xs text-gray-500">Conversion</p>
                              </div>
                              <div className="text-center">
                                <div className="text-lg font-bold">{variant.users}</div>
                                <p className="text-xs text-gray-500">Users</p>
                              </div>
                            </div>
                          </div>
                          <Progress value={variant.conversionRate} className="w-full" />
                        </div>
                      ))}
                    </div>

                    {/* Recommendation */}
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
                        Recommendation
                      </h4>
                      <p className="text-sm text-blue-800 dark:text-blue-200">
                        {experiment.results.recommendation}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'create' && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Experiment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <FlaskConical className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                Create New A/B Test
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Set up a new experiment to optimize your onboarding flow
              </p>
              <Button>
                <Zap className="h-4 w-4 mr-2" />
                Create Experiment
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
