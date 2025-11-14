/**
 * Layout Renderer Component
 * 
 * Dynamically renders the selected layout
 */

'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLayout } from '@/context/LayoutProvider';
import {
  ClassicLayout,
  MinimalLayout,
  HorizontalLayout,
  CompactLayout,
  SplitLayout,
  CenteredLayout,
  DashboardLayout,
  DashboardProLayout,
  WorkspaceLayout,
  KanbanLayout,
  TableLayout,
  ThreeColumnLayout,
  CommandPaletteLayout,
  DocumentLayout,
  ChatLayout,
  CalendarLayout,
  AILayout,
  AdminPanelLayout,
  CRMLayout,
  AnalyticsDashboardLayout,
  FileManagerLayout,
  SaaSLandingLayout,
  SettingsCenterLayout,
  DataGridLayout,
  CompanyPortfolioLayout,
} from '@/layouts';

export interface LayoutRendererProps {
  children: React.ReactNode;
  sidebarItems?: any[];
  headerTitle?: string;
  headerLogo?: React.ReactNode;
  [key: string]: any;
}

export const LayoutRenderer: React.FC<LayoutRendererProps> = ({
  children,
  sidebarItems = [],
  headerTitle = 'Dashboard',
  headerLogo,
  ...props
}) => {
  const { config } = useLayout();

  // For certain marketing-style layouts, we want to render their built-in
  // content instead of demo children passed from the playground.
  const suppressChildrenFor: Array<string> = ['saas-landing', 'company-portfolio'];
  const effectiveChildren = suppressChildrenFor.includes(config.variant) ? undefined : children;

  const layoutProps = {
    children: effectiveChildren,
    sidebarItems,
    headerTitle,
    headerLogo,
    ...props,
  };

  const layoutVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  const renderLayout = () => {
    switch (config.variant) {
    case 'classic':
      return <ClassicLayout {...layoutProps} />;
    case 'minimal':
      return <MinimalLayout {...layoutProps} />;
    case 'horizontal':
      return <HorizontalLayout {...layoutProps} />;
    case 'compact':
      return <CompactLayout {...layoutProps} />;
    case 'split':
      return <SplitLayout {...layoutProps} />;
    case 'centered':
      return <CenteredLayout {...layoutProps} />;
    case 'dashboard':
      return <DashboardLayout {...layoutProps} />;
    case 'dashboard-pro':
      return <DashboardProLayout {...layoutProps} />;
    case 'workspace':
      return <WorkspaceLayout {...layoutProps} />;
    case 'kanban':
      return <KanbanLayout {...layoutProps} />;
    case 'table':
      return <TableLayout {...layoutProps} />;
    case 'three-column':
      return <ThreeColumnLayout {...layoutProps} />;
    case 'command-palette':
      return <CommandPaletteLayout {...layoutProps} />;
    case 'document':
      return <DocumentLayout {...layoutProps} />;
    case 'chat':
      return <ChatLayout {...layoutProps} />;
    case 'calendar':
      return <CalendarLayout {...layoutProps} />;
    case 'ai':
      return <AILayout {...layoutProps} />;
    case 'admin-panel':
      return <AdminPanelLayout {...layoutProps} />;
    case 'crm':
      return <CRMLayout {...layoutProps} />;
    case 'analytics-dashboard':
      return <AnalyticsDashboardLayout {...layoutProps} />;
    case 'file-manager':
      return <FileManagerLayout {...layoutProps} />;
    case 'saas-landing':
      return <SaaSLandingLayout {...layoutProps} />;
    case 'company-portfolio':
      return <CompanyPortfolioLayout {...layoutProps} />;
    case 'settings-center':
      return <SettingsCenterLayout {...layoutProps} />;
    case 'data-grid':
      return <DataGridLayout {...layoutProps} />;
    default:
      return <ClassicLayout {...layoutProps} />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={config.variant}
        variants={layoutVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.3 }}
      >
        {renderLayout()}
      </motion.div>
    </AnimatePresence>
  );
};

export default LayoutRenderer;
