/**
 * Analytics Dashboard Layout
 * 
 * Advanced analytics dashboard with charts, metrics, and insights
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppSidebar, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Users, DollarSign, ShoppingCart, BarChart3, PieChart, LineChart, Download, Filter, Calendar } from 'lucide-react';

export interface AnalyticsMetric {
  id: string;
  label: string;
  value: string | number;
  change: number;
  trend: 'up' | 'down';
  icon: React.ReactNode;
}

export interface AnalyticsChart {
  id: string;
  title: string;
  type: 'line' | 'bar' | 'pie' | 'area';
  data: any;
}

export interface AnalyticsDashboardLayoutProps {
  children?: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
  metrics?: AnalyticsMetric[];
  charts?: AnalyticsChart[];
}

export const AnalyticsDashboardLayout: React.FC<AnalyticsDashboardLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  actions,
  metrics = [],
  charts = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const defaultMetrics: AnalyticsMetric[] = [
    { id: '1', label: 'Total Revenue', value: '$124,563', change: 12.5, trend: 'up', icon: <DollarSign className="h-5 w-5" /> },
    { id: '2', label: 'Active Users', value: '8,942', change: 8.2, trend: 'up', icon: <Users className="h-5 w-5" /> },
    { id: '3', label: 'Total Orders', value: '1,423', change: -5.1, trend: 'down', icon: <ShoppingCart className="h-5 w-5" /> },
    { id: '4', label: 'Conversion Rate', value: '3.24%', change: 2.4, trend: 'up', icon: <TrendingUp className="h-5 w-5" /> },
    { id: '5', label: 'Avg. Order Value', value: '$87.50', change: 4.8, trend: 'up', icon: <BarChart3 className="h-5 w-5" /> },
    { id: '6', label: 'Customer Lifetime Value', value: '$342', change: 15.2, trend: 'up', icon: <TrendingUp className="h-5 w-5" /> },
  ];

  const displayMetrics = metrics.length > 0 ? metrics : defaultMetrics;

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: headerTitle || 'Analytics', logo: '📊' }}
        />
      )}

      <div className="flex flex-col flex-1 overflow-hidden">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader title={headerTitle || 'Analytics Dashboard'} actions={actions} />
            
            {/* Analytics Controls */}
            <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                {(['7d', '30d', '90d', '1y'] as const).map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    className={cn(
                      "px-3 py-1.5 text-sm font-medium rounded-lg transition-colors",
                      timeRange === range
                        ? `${colors.bg} text-white`
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    )}
                  >
                    {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : '1 Year'}
                  </button>
                ))}
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <Calendar className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
                <button className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <Filter className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
                <button className={`px-4 py-2 text-sm rounded-lg text-white ${colors.bg} flex items-center space-x-2`}>
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <main className={cn(
          'flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950',
          config.content.padding === 'sm' && 'p-2 sm:p-3',
          config.content.padding === 'md' && 'p-3 sm:p-4 md:p-6',
          config.content.padding === 'lg' && 'p-4 sm:p-6 lg:p-8',
        )}>
          {children || (
            <div className="space-y-6">
              {/* Key Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayMetrics.map((metric) => (
                  <div key={metric.id} className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark}`}>
                        <div className={colors.text}>{metric.icon}</div>
                      </div>
                      <div className={cn(
                        "flex items-center space-x-1 text-xs font-medium",
                        metric.trend === 'up' ? "text-green-600" : "text-red-600"
                      )}>
                        {metric.trend === 'up' ? (
                          <TrendingUp className="h-4 w-4" />
                        ) : (
                          <TrendingDown className="h-4 w-4" />
                        )}
                        <span>{Math.abs(metric.change)}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {metric.value}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {metric.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Chart */}
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Revenue Overview
                    </h3>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                      <BarChart3 className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                  <div className="h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
                    <div className="text-center">
                      <BarChart3 className="h-16 w-16 text-blue-500 dark:text-blue-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">Revenue Chart</p>
                    </div>
                  </div>
                </div>

                {/* User Growth Chart */}
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      User Growth
                    </h3>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                      <LineChart className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                  <div className="h-64 flex items-center justify-center bg-gradient-to-br from-green-50 to-teal-50 dark:from-green-900/20 dark:to-teal-900/20 rounded-lg">
                    <div className="text-center">
                      <LineChart className="h-16 w-16 text-green-500 dark:text-green-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">Growth Chart</p>
                    </div>
                  </div>
                </div>

                {/* Traffic Sources */}
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Traffic Sources
                    </h3>
                    <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                      <PieChart className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {[
                      { source: 'Organic Search', value: 45, color: 'blue' },
                      { source: 'Direct', value: 25, color: 'green' },
                      { source: 'Social Media', value: 20, color: 'purple' },
                      { source: 'Referrals', value: 10, color: 'orange' },
                    ].map((item, i) => (
                      <div key={i}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm text-gray-700 dark:text-gray-300">{item.source}</span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{item.value}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`bg-${item.color}-500 h-2 rounded-full transition-all`}
                            style={{ width: `${item.value}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      Top Performing Products
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {[
                      { name: 'Premium Plan', revenue: 45230, orders: 523 },
                      { name: 'Basic Plan', revenue: 28150, orders: 845 },
                      { name: 'Enterprise Plan', revenue: 18920, orders: 124 },
                      { name: 'Pro Plan', revenue: 12450, orders: 342 },
                    ].map((product, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-gray-100">{product.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{product.orders} orders</p>
                        </div>
                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          ${product.revenue.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Insights Section */}
              <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Key Insights
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { insight: 'Revenue increased by 12.5% compared to last period', type: 'positive', icon: <TrendingUp className="h-5 w-5" /> },
                    { insight: 'User acquisition rate improved significantly', type: 'positive', icon: <Users className="h-5 w-5" /> },
                    { insight: 'Mobile traffic increased by 8% this month', type: 'positive', icon: <TrendingUp className="h-5 w-5" /> },
                    { insight: 'Conversion rate optimization needed for landing pages', type: 'neutral', icon: <BarChart3 className="h-5 w-5" /> },
                  ].map((item, i) => (
                    <div key={i} className={`p-4 rounded-lg border ${
                      item.type === 'positive' 
                        ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                        : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                    }`}>
                      <div className="flex items-start space-x-3">
                        <div className={item.type === 'positive' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}>
                          {item.icon}
                        </div>
                        <p className="text-sm text-gray-900 dark:text-gray-100">{item.insight}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default AnalyticsDashboardLayout;

