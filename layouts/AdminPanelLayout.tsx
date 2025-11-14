/**
 * Admin Panel Layout
 * 
 * Comprehensive admin dashboard layout with advanced management features
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppSidebar, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Search, Filter, Download, MoreVertical, Edit, Trash2, Eye, Shield, AlertTriangle, CheckCircle, Clock, UserX } from 'lucide-react';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'inactive' | 'suspended';
  lastActive: string;
  joined: string;
}

export interface AdminPanelLayoutProps {
  children?: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
  users?: AdminUser[];
}

export const AdminPanelLayout: React.FC<AdminPanelLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  actions,
  users = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [selectedView, setSelectedView] = useState<'overview' | 'users' | 'settings' | 'analytics'>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const defaultUsers: AdminUser[] = [
    { id: '1', name: 'John Doe', email: 'john@example.com', role: 'Super Admin', status: 'active', lastActive: '2 min ago', joined: 'Jan 2023' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'Admin', status: 'active', lastActive: '15 min ago', joined: 'Feb 2023' },
    { id: '3', name: 'Mike Johnson', email: 'mike@example.com', role: 'Moderator', status: 'inactive', lastActive: '2 days ago', joined: 'Mar 2023' },
    { id: '4', name: 'Sarah Wilson', email: 'sarah@example.com', role: 'Admin', status: 'active', lastActive: '1 hour ago', joined: 'Apr 2023' },
    { id: '5', name: 'Tom Brown', email: 'tom@example.com', role: 'Viewer', status: 'suspended', lastActive: '1 week ago', joined: 'May 2023' },
    { id: '6', name: 'Emily Davis', email: 'emily@example.com', role: 'Admin', status: 'active', lastActive: '30 min ago', joined: 'Jun 2023' },
  ];

  const displayUsers = users.length > 0 ? users : defaultUsers;

  const stats = [
    { label: 'Total Users', value: '12,458', change: '+12.5%', trend: 'up', icon: <Shield className="h-5 w-5" /> },
    { label: 'Active Sessions', value: '1,234', change: '+8.2%', trend: 'up', icon: <CheckCircle className="h-5 w-5" /> },
    { label: 'System Load', value: '45%', change: '-5.1%', trend: 'down', icon: <AlertTriangle className="h-5 w-5" /> },
    { label: 'Pending Actions', value: '23', change: '-12.3%', trend: 'down', icon: <Clock className="h-5 w-5" /> },
  ];

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
      inactive: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-400',
      suspended: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
    };
    return cn('px-2 py-1 rounded-full text-xs font-medium', styles[status as keyof typeof styles]);
  };

  return (
    <div className="flex h-screen overflow-x-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: headerTitle || 'Admin Panel', logo: '⚡' }}
        />
      )}

      <div className="flex flex-col flex-1 overflow-visible">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900 relative z-50 overflow-visible",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader title={headerTitle || 'Admin Panel'} actions={actions} />
            
            {/* Admin Navigation Tabs */}
            <div className="px-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex items-center space-x-1">
                {[
                  { id: 'overview', label: 'Overview', icon: <Shield className="h-4 w-4" /> },
                  { id: 'users', label: 'Users', icon: <UserX className="h-4 w-4" /> },
                  { id: 'analytics', label: 'Analytics', icon: <CheckCircle className="h-4 w-4" /> },
                  { id: 'settings', label: 'Settings', icon: <MoreVertical className="h-4 w-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedView(tab.id as any)}
                    className={cn(
                      "flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors",
                      selectedView === tab.id
                        ? `${colors.bgLight} dark:${colors.bgDark} text-gray-900 dark:text-gray-100 border-b-2 ${colors.border}`
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                    )}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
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
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, i) => (
                  <div key={i} className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-lg ${colors.bgLight} dark:${colors.bgDark}`}>
                        <div className={colors.text}>{stat.icon}</div>
                      </div>
                      <span className={cn(
                        "text-xs font-medium",
                        stat.trend === 'up' ? "text-green-600" : "text-red-600"
                      )}>
                        {stat.change}
                      </span>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                        {stat.value}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Users Management Table */}
              {selectedView === 'users' && (
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        User Management
                      </h2>
                      <div className="flex items-center space-x-2">
                        <button className="px-4 py-2 text-sm border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                          <Download className="h-4 w-4 inline mr-2" />
                          Export
                        </button>
                        <button className={`px-4 py-2 text-sm rounded-lg text-white ${colors.bg}`}>
                          + Add User
                        </button>
                      </div>
                    </div>
                    
                    {/* Search and Filters */}
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search users..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        <Filter className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Users Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">User</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Role</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Last Active</th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
                        {displayUsers.map((user) => (
                          <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className={`h-10 w-10 rounded-full ${colors.bg} flex items-center justify-center text-white font-semibold mr-3`}>
                                  {user.name[0]}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {user.name}
                                  </div>
                                  <div className="text-sm text-gray-500 dark:text-gray-400">
                                    {user.email}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm text-gray-900 dark:text-gray-100">{user.role}</span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={getStatusBadge(user.status)}>
                                {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                              {user.lastActive}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end space-x-2">
                                <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400">
                                  <Eye className="h-4 w-4" />
                                </button>
                                <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400">
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600">
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Overview Content */}
              {selectedView === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Recent Activity
                    </h3>
                    <div className="space-y-4">
                      {[
                        { action: 'User created', user: 'John Doe', time: '2 min ago', type: 'success' },
                        { action: 'Settings updated', user: 'Jane Smith', time: '15 min ago', type: 'info' },
                        { action: 'User suspended', user: 'Tom Brown', time: '1 hour ago', type: 'warning' },
                        { action: 'Backup completed', user: 'System', time: '2 hours ago', type: 'success' },
                      ].map((activity, i) => (
                        <div key={i} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                          <div className={`h-2 w-2 rounded-full mt-2 ${
                            activity.type === 'success' ? 'bg-green-500' :
                            activity.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                          }`}></div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900 dark:text-gray-100">
                              <span className="font-medium">{activity.action}</span> by {activity.user}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{activity.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                      Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: 'Add User', icon: <UserX className="h-5 w-5" />, color: 'blue' },
                        { label: 'System Settings', icon: <Shield className="h-5 w-5" />, color: 'green' },
                        { label: 'View Logs', icon: <Eye className="h-5 w-5" />, color: 'purple' },
                        { label: 'Export Data', icon: <Download className="h-5 w-5" />, color: 'orange' },
                      ].map((action, i) => (
                        <button
                          key={i}
                          className={`p-4 rounded-lg border border-gray-200 dark:border-gray-800 hover:border-${action.color}-300 dark:hover:border-${action.color}-700 transition-colors`}
                        >
                          <div className={`text-${action.color}-600 dark:text-${action.color}-400 mb-2`}>
                            {action.icon}
                          </div>
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {action.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
        {config.footer.enabled && <AppFooter />}
      </div>
    </div>
  );
};

export default AdminPanelLayout;

