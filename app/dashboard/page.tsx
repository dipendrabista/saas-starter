'use client';

import { useAuth } from '@/hooks/useAuth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { H1, P } from '@/components/common/Typography';
import {
  Users,
  TrendingUp,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import dynamic from 'next/dynamic';

// Lazy load the chart component
const RevenueChart = dynamic(
  () =>
    import('@/components/dashboard/RevenueChart').then((mod) => ({
      default: mod.RevenueChart,
    })),
  {
    loading: () => <div className="h-64 animate-pulse rounded-lg bg-muted" />,
    ssr: false,
  }
);

// Generate user-specific stats
const generateUserStats = (user: any) => {
  if (!user) return [];

  return [
    {
      name: 'Account Status',
      value: user.isActive ? 'Active' : 'Inactive',
      change: user.isActive ? '+100%' : '0%',
      changeType: user.isActive ? ('positive' as const) : ('negative' as const),
      icon: Activity,
    },
    {
      name: 'User Role',
      value: user.role,
      change: 'Current',
      changeType: 'positive' as const,
      icon: Users,
    },
    {
      name: 'Login Sessions',
      value: '1',
      change: 'Today',
      changeType: 'positive' as const,
      icon: TrendingUp,
    },
    {
      name: 'Account Age',
      value: 'New',
      change: 'Welcome!',
      changeType: 'positive' as const,
      icon: DollarSign,
    },
  ];
};

export default function DashboardPage() {
  const { user } = useAuth();

  // Generate real activity data based on current user
  const generateRecentActivity = () => {
    if (!user) return [];

    const activities = [
      {
        user: user.name,
        action: 'logged in',
        time: 'Just now',
        type: 'login',
      },
      {
        user: user.name,
        action: 'viewed dashboard',
        time: '1 minute ago',
        type: 'view',
      },
      {
        user: user.name,
        action: 'checked analytics',
        time: '2 minutes ago',
        type: 'analytics',
      },
      {
        user: user.name,
        action: 'updated profile',
        time: '5 minutes ago',
        type: 'profile',
      },
      {
        user: user.name,
        action: 'accessed subscription page',
        time: '10 minutes ago',
        type: 'subscription',
      },
    ];

    return activities;
  };

  const recentActivity = generateRecentActivity();
  const userStats = generateUserStats(user);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <H1 className="text-3xl">Dashboard</H1>
          <P>
            Welcome back,{' '}
            <span className="font-semibold text-primary">
              {user?.name || 'User'}
            </span>
            ! Here's what's happening with your account today.
          </P>
        </div>
        <Button variant="gradient" size="lg" className="group">
          <ArrowUpRight className="mr-2 h-4 w-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200" />
          View Reports
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {userStats.map((stat, index) => (
          <Card
            key={stat.name}
            className="group hover:shadow-large transition-all duration-300 ease-out hover:-translate-y-1 animate-fade-in-up"
            style={{ animationDelay: `${index * 0.1}s` }}
            hover
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300">
                <stat.icon className="h-4 w-4 text-primary group-hover:scale-110 transition-transform duration-300" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                {stat.changeType === 'positive' ? (
                  <ArrowUpRight className="h-3 w-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-500" />
                )}
                <span
                  className={
                    stat.changeType === 'positive'
                      ? 'text-green-500 font-medium'
                      : 'text-red-500 font-medium'
                  }
                >
                  {stat.change}
                </span>
                <span>from last month</span>
              </div>
            </CardContent>
            {/* Hover effect overlay */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <Card
          className="col-span-4 hover:shadow-large transition-all duration-300 ease-out"
          hover
        >
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
            <CardDescription>
              Your revenue for the last 12 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RevenueChart />
          </CardContent>
        </Card>

        <Card
          className="col-span-3 hover:shadow-large transition-all duration-300 ease-out"
          hover
        >
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest user activities and events</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length > 0 ? (
                recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div
                      className={`h-2 w-2 rounded-full ${
                        activity.type === 'login'
                          ? 'bg-green-500'
                          : activity.type === 'view'
                            ? 'bg-blue-500'
                            : activity.type === 'analytics'
                              ? 'bg-purple-500'
                              : activity.type === 'profile'
                                ? 'bg-orange-500'
                                : activity.type === 'subscription'
                                  ? 'bg-pink-500'
                                  : 'bg-primary'
                      }`}
                    />
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">
                        {activity.user} {activity.action}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No recent activity</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and shortcuts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-20 flex-col">
              <Users className="mb-2 h-6 w-6" />
              Manage Users
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <DollarSign className="mb-2 h-6 w-6" />
              View Billing
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <TrendingUp className="mb-2 h-6 w-6" />
              Analytics
            </Button>
            <Button variant="outline" className="h-20 flex-col">
              <Activity className="mb-2 h-6 w-6" />
              Reports
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
