/**
 * Interactive Checklist Component
 * 
 * Gamified checklist with progress rewards and achievements
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { Progress } from '@/components/common/Progress';
import { 
  CheckCircle, 
  Star, 
  Trophy, 
  Target, 
  Zap, 
  Fire,
  Crown,
  Gift,
  Users,
  Award,
  Lock,
  Unlock,
  TrendingUp,
  Clock,
  Medal
} from 'lucide-react';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  points: number;
  difficulty: 'easy' | 'medium' | 'hard';
  prerequisites: string[];
  rewards: Reward[];
  isCompleted: boolean;
  completedAt?: Date;
  timeSpent: number;
  attempts: number;
}

interface Reward {
  id: string;
  type: 'badge' | 'points' | 'unlock' | 'achievement';
  name: string;
  description: string;
  icon: string;
  value: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  requirements: any[];
  isUnlocked: boolean;
  unlockedAt?: Date;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

interface UserProgress {
  userId: string;
  totalPoints: number;
  level: number;
  experience: number;
  completedItems: number;
  totalItems: number;
  completionRate: number;
  streak: number;
  lastActivity: Date;
  achievements: Achievement[];
  rewards: Reward[];
  leaderboardPosition: number;
}

interface LeaderboardEntry {
  userId: string;
  userName: string;
  totalPoints: number;
  level: number;
  completedItems: number;
  rank: number;
  avatar?: string;
}

export function InteractiveChecklist() {
  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'checklist' | 'achievements' | 'leaderboard' | 'rewards'>('checklist');
  const [showRewards, setShowRewards] = useState(false);
  const [newRewards, setNewRewards] = useState<Reward[]>([]);
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    fetchChecklistData();
  }, []);

  const fetchChecklistData = async () => {
    try {
      setLoading(true);
      
      // Fetch user progress
      const progressResponse = await fetch('/api/onboarding/checklist/progress');
      if (progressResponse.ok) {
        const progressData = await progressResponse.json();
        setProgress(progressData.data);
      }

      // Fetch checklist items
      const itemsResponse = await fetch('/api/onboarding/checklist/items');
      if (itemsResponse.ok) {
        const itemsData = await itemsResponse.json();
        setChecklistItems(itemsData.data);
      }

      // Fetch achievements
      const achievementsResponse = await fetch('/api/onboarding/checklist/achievements');
      if (achievementsResponse.ok) {
        const achievementsData = await achievementsResponse.json();
        setAchievements(achievementsData.data);
      }

      // Fetch leaderboard
      const leaderboardResponse = await fetch('/api/onboarding/checklist/leaderboard');
      if (leaderboardResponse.ok) {
        const leaderboardData = await leaderboardResponse.json();
        setLeaderboard(leaderboardData.data);
      }
    } catch (error) {
      console.error('Failed to fetch checklist data:', error);
    } finally {
      setLoading(false);
    }
  };

  const completeItem = async (itemId: string) => {
    try {
      const response = await fetch('/api/onboarding/checklist/complete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemId }),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Update local state
        setChecklistItems(prevItems =>
          prevItems.map(item =>
            item.id === itemId
              ? { ...item, isCompleted: true, completedAt: new Date() }
              : item
          )
        );

        // Show rewards if any
        if (result.data.rewards.length > 0) {
          setNewRewards(result.data.rewards);
          setShowRewards(true);
        }

        // Show achievements if any
        if (result.data.achievements.length > 0) {
          setNewAchievements(result.data.achievements);
        }

        // Update progress
        if (progress) {
          setProgress({
            ...progress,
            totalPoints: progress.totalPoints + result.data.points,
            completedItems: progress.completedItems + 1,
            completionRate: ((progress.completedItems + 1) / progress.totalItems) * 100,
            level: result.data.levelUp ? result.data.newLevel : progress.level
          });
        }
      }
    } catch (error) {
      console.error('Failed to complete item:', error);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-500';
      case 'uncommon': return 'text-green-500';
      case 'rare': return 'text-blue-500';
      case 'epic': return 'text-purple-500';
      case 'legendary': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case 'common': return <Star className="h-4 w-4" />;
      case 'uncommon': return <Award className="h-4 w-4" />;
      case 'rare': return <Trophy className="h-4 w-4" />;
      case 'epic': return <Crown className="h-4 w-4" />;
      case 'legendary': return <Medal className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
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
            Interactive Checklist
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Complete tasks to earn points, badges, and achievements
          </p>
        </div>
        <Button onClick={fetchChecklistData} variant="outline">
          Refresh
        </Button>
      </div>

      {/* Progress Overview */}
      {progress && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Level</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.level}</div>
              <Progress value={(progress.experience % 200) / 200 * 100} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {progress.experience % 200} / 200 XP
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Points</CardTitle>
              <Star className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.totalPoints}</div>
              <p className="text-xs text-muted-foreground">
                Total points earned
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progress</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.completedItems}/{progress.totalItems}</div>
              <Progress value={progress.completionRate} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {progress.completionRate.toFixed(1)}% complete
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Streak</CardTitle>
              <Fire className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progress.streak}</div>
              <p className="text-xs text-muted-foreground">
                Day streak
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
        {[
          { id: 'checklist', label: 'Checklist', icon: CheckCircle },
          { id: 'achievements', label: 'Achievements', icon: Trophy },
          { id: 'leaderboard', label: 'Leaderboard', icon: Users },
          { id: 'rewards', label: 'Rewards', icon: Gift }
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
      {activeTab === 'checklist' && (
        <div className="space-y-4">
          {checklistItems.map((item) => (
            <Card key={item.id} className={`${item.isCompleted ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : ''}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      {item.isCompleted ? (
                        <CheckCircle className="h-6 w-6 text-green-500" />
                      ) : (
                        <div className="h-6 w-6 rounded-full border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {item.points}
                          </span>
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 mb-4">
                      <Badge className={getDifficultyColor(item.difficulty)}>
                        {item.difficulty}
                      </Badge>
                      <Badge variant="outline" className="flex items-center space-x-1">
                        <Star className="h-3 w-3" />
                        <span>{item.points} pts</span>
                      </Badge>
                      <Badge variant="outline" className="flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{item.timeSpent}m</span>
                      </Badge>
                    </div>

                    {/* Rewards */}
                    {item.rewards.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Rewards:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.rewards.map((reward) => (
                            <Badge
                              key={reward.id}
                              variant="outline"
                              className={`flex items-center space-x-1 ${getRarityColor(reward.rarity)}`}
                            >
                              {getRarityIcon(reward.rarity)}
                              <span>{reward.name}</span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Prerequisites */}
                    {item.prerequisites.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Prerequisites:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {item.prerequisites.map((prereq) => (
                            <Badge key={prereq} variant="outline" className="flex items-center space-x-1">
                              <Lock className="h-3 w-3" />
                              <span>{prereq}</span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="ml-4">
                    {!item.isCompleted ? (
                      <Button
                        onClick={() => completeItem(item.id)}
                        className="bg-blue-600 hover:bg-blue-700"
                      >
                        Complete
                      </Button>
                    ) : (
                      <div className="text-center">
                        <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                        <p className="text-sm text-green-600 dark:text-green-400 font-medium">
                          Completed
                        </p>
                        {item.completedAt && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(item.completedAt).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((achievement) => (
            <Card key={achievement.id} className={`${achievement.isUnlocked ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : ''}`}>
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">{achievement.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{achievement.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {achievement.description}
                </p>
                <div className="flex items-center justify-center space-x-2 mb-4">
                  <Badge className={getDifficultyColor(achievement.rarity)}>
                    {achievement.rarity}
                  </Badge>
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Star className="h-3 w-3" />
                    <span>{achievement.points} pts</span>
                  </Badge>
                </div>
                {achievement.isUnlocked ? (
                  <div className="text-green-600 dark:text-green-400">
                    <Unlock className="h-5 w-5 mx-auto mb-2" />
                    <p className="text-sm font-medium">Unlocked!</p>
                    {achievement.unlockedAt && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(achievement.unlockedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="text-gray-400">
                    <Lock className="h-5 w-5 mx-auto mb-2" />
                    <p className="text-sm">Locked</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'leaderboard' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="h-5 w-5" />
              <span>Leaderboard</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {leaderboard.map((entry, index) => (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    index === 0 ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700' :
                    index === 1 ? 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700' :
                    index === 2 ? 'bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700' :
                    'border border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800">
                      {index === 0 && <Crown className="h-5 w-5 text-yellow-500" />}
                      {index === 1 && <Medal className="h-5 w-5 text-gray-500" />}
                      {index === 2 && <Award className="h-5 w-5 text-orange-500" />}
                      {index > 2 && <span className="text-sm font-bold">{index + 1}</span>}
                    </div>
                    <div>
                      <p className="font-medium">{entry.userName}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Level {entry.level} • {entry.completedItems} items
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">{entry.totalPoints}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">points</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'rewards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {progress?.rewards.map((reward) => (
            <Card key={reward.id} className="border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20">
              <CardContent className="p-6 text-center">
                <div className="text-4xl mb-4">{reward.icon}</div>
                <h3 className="font-semibold text-lg mb-2">{reward.name}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {reward.description}
                </p>
                <div className="flex items-center justify-center space-x-2">
                  <Badge className={getDifficultyColor(reward.rarity)}>
                    {reward.rarity}
                  </Badge>
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Star className="h-3 w-3" />
                    <span>{reward.value}</span>
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Rewards Modal */}
      {showRewards && newRewards.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="text-center text-2xl">🎉 Congratulations!</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-lg mb-6">You've earned new rewards!</p>
              <div className="space-y-4">
                {newRewards.map((reward) => (
                  <div key={reward.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                    <span className="text-2xl">{reward.icon}</span>
                    <div className="flex-1 text-left">
                      <h4 className="font-semibold">{reward.name}</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{reward.description}</p>
                    </div>
                    <Badge className={getDifficultyColor(reward.rarity)}>
                      {reward.rarity}
                    </Badge>
                  </div>
                ))}
              </div>
              <Button
                onClick={() => setShowRewards(false)}
                className="mt-6 w-full"
              >
                Awesome!
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
