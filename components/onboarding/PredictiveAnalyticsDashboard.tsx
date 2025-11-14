/**
 * Predictive Analytics Dashboard Component
 * 
 * ML-powered insights and recommendations for onboarding optimization
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown,
  Target,
  Users,
  Zap,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Activity,
  Lightbulb,
  Shield,
  Clock,
  Award,
  Eye,
  Cpu
} from 'lucide-react';

interface UserPrediction {
  userId: string;
  successProbability: number;
  churnRisk: number;
  engagementScore: number;
  optimalPath: string[];
  recommendations: Recommendation[];
  confidence: number;
  lastUpdated: Date;
}

interface Recommendation {
  id: string;
  type: 'intervention' | 'optimization' | 'personalization' | 'retention';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  impact: number;
  effort: 'low' | 'medium' | 'high';
  action: string;
  data: any;
}

interface CohortAnalysis {
  cohortId: string;
  name: string;
  size: number;
  characteristics: any;
  behavior: any;
  predictions: any;
  recommendations: Recommendation[];
}

interface MLModel {
  id: string;
  name: string;
  type: 'classification' | 'regression' | 'clustering' | 'recommendation';
  status: 'training' | 'ready' | 'deployed' | 'retired';
  accuracy: number;
  lastTrained: Date;
  features: string[];
  predictions: number;
}

interface PredictionInsight {
  insight: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  actionable: boolean;
  evidence: string[];
  recommendations: string[];
}

export function PredictiveAnalyticsDashboard() {
  const [predictions, setPredictions] = useState<UserPrediction[]>([]);
  const [cohorts, setCohorts] = useState<CohortAnalysis[]>([]);
  const [models, setModels] = useState<MLModel[]>([]);
  const [insights, setInsights] = useState<PredictionInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'predictions' | 'cohorts' | 'models' | 'insights'>('overview');

  useEffect(() => {
    fetchPredictiveData();
  }, []);

  const fetchPredictiveData = async () => {
    try {
      setLoading(true);
      
      // Fetch predictions
      const predictionsResponse = await fetch('/api/onboarding/predictive/predictions');
      if (predictionsResponse.ok) {
        const predictionsData = await predictionsResponse.json();
        setPredictions(predictionsData.data);
      }

      // Fetch cohorts
      const cohortsResponse = await fetch('/api/onboarding/predictive/cohorts');
      if (cohortsResponse.ok) {
        const cohortsData = await cohortsResponse.json();
        setCohorts(cohortsData.data);
      }

      // Fetch models
      const modelsResponse = await fetch('/api/onboarding/predictive/models');
      if (modelsResponse.ok) {
        const modelsData = await modelsResponse.json();
        setModels(modelsData.data);
      }

      // Fetch insights
      const insightsResponse = await fetch('/api/onboarding/predictive/insights');
      if (insightsResponse.ok) {
        const insightsData = await insightsResponse.json();
        setInsights(insightsData.data);
      }
    } catch (error) {
      console.error('Failed to fetch predictive data:', error);
    } finally {
      setLoading(false);
    }
  };

  const trainModel = async (modelId: string) => {
    try {
      const response = await fetch(`/api/onboarding/predictive/models/${modelId}/train`, {
        method: 'POST'
      });
      
      if (response.ok) {
        await fetchPredictiveData();
      }
    } catch (error) {
      console.error('Failed to train model:', error);
    }
  };

  const deployModel = async (modelId: string) => {
    try {
      const response = await fetch(`/api/onboarding/predictive/models/${modelId}/deploy`, {
        method: 'POST'
      });
      
      if (response.ok) {
        await fetchPredictiveData();
      }
    } catch (error) {
      console.error('Failed to deploy model:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'ready': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'training': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'retired': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 dark:text-red-400';
      case 'medium': return 'text-yellow-600 dark:text-yellow-400';
      case 'low': return 'text-green-600 dark:text-green-400';
      default: return 'text-gray-600 dark:text-gray-400';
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
            Predictive Analytics
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            ML-powered insights and recommendations for onboarding optimization
          </p>
        </div>
        <Button onClick={fetchPredictiveData} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Models</CardTitle>
            <Cpu className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {models.filter(m => m.status === 'deployed').length}
            </div>
            <p className="text-xs text-muted-foreground">
              ML models deployed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predictions</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {models.reduce((sum, m) => sum + m.predictions, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Total predictions made
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cohorts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cohorts.length}</div>
            <p className="text-xs text-muted-foreground">
              User cohorts analyzed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Insights</CardTitle>
            <Lightbulb className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.length}</div>
            <p className="text-xs text-muted-foreground">
              Actionable insights
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'predictions', label: 'Predictions', icon: Target },
          { id: 'cohorts', label: 'Cohorts', icon: Users },
          { id: 'models', label: 'Models', icon: Cpu },
          { id: 'insights', label: 'Insights', icon: Lightbulb }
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
          {/* Model Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Model Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {models.slice(0, 3).map((model) => (
                  <div key={model.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{model.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {model.type} • {model.features.length} features
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(model.status)}>
                        {model.status}
                      </Badge>
                      <div className="text-right">
                        <div className="text-lg font-bold">{Math.round(model.accuracy * 100)}%</div>
                        <p className="text-xs text-gray-500">Accuracy</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key Insights */}
          <Card>
            <CardHeader>
              <CardTitle>Key Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {insights.slice(0, 3).map((insight, index) => (
                  <div key={index} className="p-3 border rounded-lg">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {insight.impact === 'high' ? (
                          <AlertTriangle className="h-5 w-5 text-red-500" />
                        ) : insight.impact === 'medium' ? (
                          <Eye className="h-5 w-5 text-yellow-500" />
                        ) : (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-sm">{insight.insight}</p>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {Math.round(insight.confidence * 100)}% confidence
                          </Badge>
                          <Badge className={getPriorityColor(insight.impact)}>
                            {insight.impact} impact
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'predictions' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Predictions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {predictions.slice(0, 5).map((prediction) => (
                  <div key={prediction.userId} className="p-4 border rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {Math.round(prediction.successProbability * 100)}%
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Success Probability</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {Math.round(prediction.churnRisk * 100)}%
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Churn Risk</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {Math.round(prediction.engagementScore * 100)}%
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Engagement</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {Math.round(prediction.confidence * 100)}%
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Confidence</p>
                      </div>
                    </div>
                    
                    {prediction.recommendations.length > 0 && (
                      <div className="mt-4">
                        <h5 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                          Recommendations:
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          {prediction.recommendations.slice(0, 3).map((rec) => (
                            <Badge
                              key={rec.id}
                              className={getPriorityColor(rec.priority)}
                            >
                              {rec.title}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'cohorts' && (
        <div className="space-y-6">
          {cohorts.map((cohort) => (
            <Card key={cohort.cohortId}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{cohort.name}</span>
                  <Badge variant="outline">{cohort.size} users</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <h4 className="font-medium">Predictions</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Success Rate:</span>
                        <span className="font-medium">{Math.round(cohort.predictions.successRate * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Churn Rate:</span>
                        <span className="font-medium">{Math.round(cohort.predictions.churnRate * 100)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Time to Value:</span>
                        <span className="font-medium">{cohort.predictions.timeToValue} days</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Characteristics</h4>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Engagement: <Badge variant="outline">{cohort.characteristics.engagementLevel}</Badge>
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Experience: <Badge variant="outline">{cohort.characteristics.technicalProfile.experience}</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium">Behavior Patterns</h4>
                    <div className="space-y-1">
                      {cohort.behavior.onboardingPatterns.slice(0, 2).map((pattern, index) => (
                        <div key={index} className="text-sm text-gray-600 dark:text-gray-400">
                          {pattern.pattern}: {Math.round(pattern.frequency * 100)}%
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'models' && (
        <div className="space-y-4">
          {models.map((model) => (
            <Card key={model.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-lg">{model.name}</h3>
                      <Badge className={getStatusColor(model.status)}>
                        {model.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {model.type} model • {model.features.length} features • {model.predictions} predictions
                    </p>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold">{Math.round(model.accuracy * 100)}%</div>
                        <p className="text-xs text-gray-500">Accuracy</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{model.predictions}</div>
                        <p className="text-xs text-gray-500">Predictions</p>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold">{model.features.length}</div>
                        <p className="text-xs text-gray-500">Features</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {model.status === 'ready' && (
                      <Button
                        size="sm"
                        onClick={() => deployModel(model.id)}
                      >
                        Deploy
                      </Button>
                    )}
                    {model.status === 'deployed' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => trainModel(model.id)}
                      >
                        Retrain
                      </Button>
                    )}
                    {model.status === 'training' && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled
                      >
                        Training...
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <Card key={index} className={`border-l-4 ${
              insight.impact === 'high' ? 'border-red-500' :
              insight.impact === 'medium' ? 'border-yellow-500' : 'border-green-500'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {insight.impact === 'high' ? (
                      <AlertTriangle className="h-6 w-6 text-red-500" />
                    ) : insight.impact === 'medium' ? (
                      <Eye className="h-6 w-6 text-yellow-500" />
                    ) : (
                      <CheckCircle className="h-6 w-6 text-green-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-2">{insight.insight}</h3>
                    <div className="flex items-center space-x-2 mb-4">
                      <Badge variant="outline">
                        {Math.round(insight.confidence * 100)}% confidence
                      </Badge>
                      <Badge className={getPriorityColor(insight.impact)}>
                        {insight.impact} impact
                      </Badge>
                      {insight.actionable && (
                        <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          Actionable
                        </Badge>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                          Evidence:
                        </h4>
                        <ul className="list-disc list-inside space-y-1">
                          {insight.evidence.map((evidence, i) => (
                            <li key={i} className="text-sm text-gray-600 dark:text-gray-400">
                              {evidence}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-2">
                          Recommendations:
                        </h4>
                        <ul className="list-disc list-inside space-y-1">
                          {insight.recommendations.map((rec, i) => (
                            <li key={i} className="text-sm text-gray-600 dark:text-gray-400">
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
