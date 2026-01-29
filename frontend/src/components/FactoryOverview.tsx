import React from 'react';
import { FactoryMetrics } from '../types';
import { Activity, Users, Gauge, TrendingUp } from 'lucide-react';

interface Props {
  metrics: FactoryMetrics;
  loading: boolean;
}

const FactoryOverview: React.FC<Props> = ({ metrics, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="metric-card animate-pulse">
            <div className="h-20 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const metricCards = [
    {
      title: 'Total Production',
      value: metrics.totalProductionCount.toLocaleString(),
      subtitle: 'Units Produced',
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    {
      title: 'Average Utilization',
      value: `${metrics.averageUtilization.toFixed(1)}%`,
      subtitle: 'Across All Workers',
      icon: Gauge,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
    {
      title: 'Production Rate',
      value: metrics.averageProductionRate.toFixed(1),
      subtitle: 'Units Per Hour',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    {
      title: 'Active Workers',
      value: `${metrics.activeWorkers}/${metrics.totalWorkers}`,
      subtitle: 'Currently Working',
      icon: Users,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800">Factory Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="metric-card hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600 mb-1">{card.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{card.value}</p>
                  <p className="text-xs text-gray-500">{card.subtitle}</p>
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg`}>
                  <Icon className={`w-6 h-6 ${card.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FactoryOverview;