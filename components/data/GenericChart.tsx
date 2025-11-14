/**
 * Generic Chart Component
 * 
 * A flexible chart component using Chart.js
 */

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Pie, Doughnut, PolarArea } from 'react-chartjs-2';
import { cn } from '@/lib/utils';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    fill?: boolean;
    tension?: number;
  }>;
}

export interface GenericChartProps {
  type: 'line' | 'bar' | 'pie' | 'doughnut' | 'polarArea';
  data: ChartData;
  options?: any;
  width?: number;
  height?: number;
  className?: string;
  responsive?: boolean;
  maintainAspectRatio?: boolean;
}

export const GenericChart: React.FC<GenericChartProps> = ({
  type,
  data,
  options = {},
  width,
  height,
  className,
  responsive = true,
  maintainAspectRatio = true,
}) => {
  // Validate and provide fallback data
  const isValidData = data && 
    Array.isArray(data.labels) && 
    Array.isArray(data.datasets) && 
    data.datasets.length > 0 &&
    data.datasets.every(dataset => Array.isArray(dataset.data));

  const safeData: ChartData = isValidData ? data : {
    labels: data?.labels || [],
    datasets: data?.datasets && Array.isArray(data.datasets) && data.datasets.length > 0
      ? data.datasets
      : [{
          label: 'No Data',
          data: [],
          backgroundColor: 'rgba(156, 163, 175, 0.5)',
          borderColor: 'rgba(156, 163, 175, 1)',
          borderWidth: 1,
        }],
  };

  const defaultOptions = {
    responsive,
    maintainAspectRatio,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: type !== 'pie' && type !== 'doughnut' && type !== 'polarArea' ? {
      y: {
        beginAtZero: true,
      },
    } : undefined,
  };

  const mergedOptions = { ...defaultOptions, ...options };

  const chartProps = {
    data: safeData,
    options: mergedOptions,
    width,
    height,
  };

  // Show error message if data is invalid
  if (!isValidData) {
    return (
      <div className={cn(
        'w-full flex items-center justify-center p-8 border border-gray-200 rounded-lg bg-gray-50',
        className
      )}>
        <div className="text-center">
          <p className="text-gray-600 font-medium">Invalid chart data</p>
          <p className="text-sm text-gray-500 mt-1">
            Please provide valid data with labels and datasets
          </p>
        </div>
      </div>
    );
  }

  const renderChart = () => {
    switch (type) {
      case 'line':
        return <Line {...chartProps} />;
      case 'bar':
        return <Bar {...chartProps} />;
      case 'pie':
        return <Pie {...chartProps} />;
      case 'doughnut':
        return <Doughnut {...chartProps} />;
      case 'polarArea':
        return <PolarArea {...chartProps} />;
      default:
        return <Line {...chartProps} />;
    }
  };

  return (
    <div className={cn('w-full', className)}>
      {renderChart()}
    </div>
  );
};

export default GenericChart;