/**
 * CRM Layout
 * 
 * Customer Relationship Management layout with contacts, deals, and pipeline
 */

'use client';

import React, { useState } from 'react';
import { useLayout } from '@/context/LayoutProvider';
import { AppHeader, AppSidebar, AppFooter } from '@/components/layout';
import { useColorScheme } from '@/hooks/useColorScheme';
import { cn } from '@/lib/utils';
import { Search, Filter, Plus, Phone, Mail, Building, DollarSign, Calendar, TrendingUp, User, Briefcase } from 'lucide-react';

export interface CRMContact {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'lead' | 'customer' | 'partner';
  value: number;
  lastContact: string;
}

export interface CRMDeal {
  id: string;
  name: string;
  company: string;
  value: number;
  stage: 'prospecting' | 'qualification' | 'proposal' | 'negotiation' | 'closed';
  probability: number;
  closeDate: string;
}

export interface CRMLayoutProps {
  children?: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  actions?: React.ReactNode;
  contacts?: CRMContact[];
  deals?: CRMDeal[];
}

export const CRMLayout: React.FC<CRMLayoutProps> = ({
  children,
  sidebarItems = [],
  headerTitle,
  actions,
  contacts = [],
  deals = [],
}) => {
  const { config } = useLayout();
  const { colors } = useColorScheme();
  const [activeTab, setActiveTab] = useState<'contacts' | 'deals' | 'pipeline'>('contacts');

  const defaultContacts: CRMContact[] = [
    { id: '1', name: 'John Smith', company: 'Tech Corp', email: 'john@techcorp.com', phone: '+1 234-567-8900', status: 'customer', value: 50000, lastContact: '2 days ago' },
    { id: '2', name: 'Sarah Johnson', company: 'Design Studio', email: 'sarah@design.com', phone: '+1 234-567-8901', status: 'lead', value: 25000, lastContact: '1 week ago' },
    { id: '3', name: 'Mike Davis', company: 'Global Inc', email: 'mike@global.com', phone: '+1 234-567-8902', status: 'partner', value: 100000, lastContact: '1 day ago' },
    { id: '4', name: 'Emily Brown', company: 'StartupXYZ', email: 'emily@startup.com', phone: '+1 234-567-8903', status: 'lead', value: 15000, lastContact: '3 days ago' },
    { id: '5', name: 'Tom Wilson', company: 'Enterprise Co', email: 'tom@enterprise.com', phone: '+1 234-567-8904', status: 'customer', value: 75000, lastContact: 'Today' },
  ];

  const defaultDeals: CRMDeal[] = [
    { id: '1', name: 'Enterprise License', company: 'Tech Corp', value: 50000, stage: 'negotiation', probability: 75, closeDate: '2024-02-15' },
    { id: '2', name: 'Annual Subscription', company: 'Design Studio', value: 25000, stage: 'proposal', probability: 50, closeDate: '2024-02-20' },
    { id: '3', name: 'Premium Package', company: 'StartupXYZ', value: 15000, stage: 'qualification', probability: 30, closeDate: '2024-03-01' },
    { id: '4', name: 'Custom Solution', company: 'Global Inc', value: 100000, stage: 'closed', probability: 100, closeDate: '2024-01-30' },
    { id: '5', name: 'Basic Plan', company: 'Enterprise Co', value: 75000, stage: 'prospecting', probability: 20, closeDate: '2024-03-15' },
  ];

  const displayContacts = contacts.length > 0 ? contacts : defaultContacts;
  const displayDeals = deals.length > 0 ? deals : defaultDeals;

  const pipelineStages = [
    { id: 'prospecting', label: 'Prospecting', deals: displayDeals.filter(d => d.stage === 'prospecting') },
    { id: 'qualification', label: 'Qualification', deals: displayDeals.filter(d => d.stage === 'qualification') },
    { id: 'proposal', label: 'Proposal', deals: displayDeals.filter(d => d.stage === 'proposal') },
    { id: 'negotiation', label: 'Negotiation', deals: displayDeals.filter(d => d.stage === 'negotiation') },
    { id: 'closed', label: 'Closed', deals: displayDeals.filter(d => d.stage === 'closed') },
  ];

  const totalValue = displayDeals.reduce((sum, deal) => sum + deal.value, 0);
  const weightedValue = displayDeals.reduce((sum, deal) => sum + (deal.value * deal.probability / 100), 0);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {config.sidebar.enabled && (
        <AppSidebar
          items={sidebarItems}
          brand={{ name: headerTitle || 'CRM', logo: '💼' }}
        />
      )}

      <div className="flex flex-col flex-1 overflow-hidden">
        {config.header.enabled && (
          <div className={cn(
            "bg-white dark:bg-gray-900",
            `border-b ${colors.border} dark:${colors.borderDark}`
          )}>
            <AppHeader title={headerTitle || 'CRM Dashboard'} actions={actions} />
            
            {/* CRM Tabs */}
            <div className="px-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex items-center space-x-1">
                {[
                  { id: 'contacts', label: 'Contacts', icon: <User className="h-4 w-4" /> },
                  { id: 'deals', label: 'Deals', icon: <Briefcase className="h-4 w-4" /> },
                  { id: 'pipeline', label: 'Pipeline', icon: <TrendingUp className="h-4 w-4" /> },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={cn(
                      "flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-t-lg transition-colors",
                      activeTab === tab.id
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
              {/* CRM Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30`}>
                      <User className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <span className="text-xs text-green-600 font-medium">+12%</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                      {displayContacts.length}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Total Contacts</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-green-100 dark:bg-green-900/30`}>
                      <Briefcase className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-xs text-green-600 font-medium">+8%</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                      {displayDeals.length}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active Deals</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-purple-100 dark:bg-purple-900/30`}>
                      <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <span className="text-xs text-green-600 font-medium">+23%</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                      ${(totalValue / 1000).toFixed(0)}K
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Pipeline Value</p>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-orange-100 dark:bg-orange-900/30`}>
                      <TrendingUp className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                    </div>
                    <span className="text-xs text-green-600 font-medium">+15%</span>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                      ${(weightedValue / 1000).toFixed(0)}K
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Weighted Value</p>
                  </div>
                </div>
              </div>

              {/* Contacts View */}
              {activeTab === 'contacts' && (
                <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-800">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                        Contacts
                      </h2>
                      <button className={`px-4 py-2 text-sm rounded-lg text-white ${colors.bg} flex items-center space-x-2`}>
                        <Plus className="h-4 w-4" />
                        <span>Add Contact</span>
                      </button>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search contacts..."
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <button className="p-2 border border-gray-300 dark:border-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                        <Filter className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  </div>

                  <div className="divide-y divide-gray-200 dark:divide-gray-800">
                    {displayContacts.map((contact) => (
                      <div key={contact.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`h-12 w-12 rounded-full ${colors.bg} flex items-center justify-center text-white font-semibold`}>
                              {contact.name[0]}
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                {contact.name}
                              </h3>
                              <div className="flex items-center space-x-4 mt-1">
                                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                                  <Building className="h-4 w-4 mr-1" />
                                  {contact.company}
                                </span>
                                <span className={cn(
                                  "px-2 py-1 rounded-full text-xs font-medium",
                                  contact.status === 'customer' ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" :
                                  contact.status === 'lead' ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400" :
                                  "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                                )}>
                                  {contact.status}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                              ${contact.value.toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {contact.lastContact}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
                          <a href={`mailto:${contact.email}`} className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                            <Mail className="h-4 w-4 mr-2" />
                            {contact.email}
                          </a>
                          <a href={`tel:${contact.phone}`} className="flex items-center text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400">
                            <Phone className="h-4 w-4 mr-2" />
                            {contact.phone}
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Pipeline View */}
              {activeTab === 'pipeline' && (
                <div className="overflow-x-auto">
                  <div className="flex space-x-4 min-w-max pb-4">
                    {pipelineStages.map((stage) => (
                      <div key={stage.id} className="flex-shrink-0 w-80">
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4 mb-4">
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                            {stage.label}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {stage.deals.length} deals • ${stage.deals.reduce((sum, d) => sum + d.value, 0).toLocaleString()}
                          </p>
                        </div>
                        <div className="space-y-3">
                          {stage.deals.map((deal) => (
                            <div key={deal.id} className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 hover:shadow-md transition-shadow">
                              <h4 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                                {deal.name}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                                {deal.company}
                              </p>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-lg font-bold text-gray-900 dark:text-gray-100">
                                  ${deal.value.toLocaleString()}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {deal.probability}%
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full transition-all"
                                  style={{ width: `${deal.probability}%` }}
                                ></div>
                              </div>
                              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                <Calendar className="h-3 w-3 mr-1" />
                                {deal.closeDate}
                              </div>
                            </div>
                          ))}
                          <button className={`w-full py-2 border-2 border-dashed ${colors.border} rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:${colors.bgLight} dark:hover:${colors.bgDark} transition-colors`}>
                            + Add Deal
                          </button>
                        </div>
                      </div>
                    ))}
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

export default CRMLayout;

