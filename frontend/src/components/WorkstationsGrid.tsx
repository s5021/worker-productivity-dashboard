import React from 'react';
import { WorkstationMetrics } from '../types';
import { Box, Gauge } from 'lucide-react';

interface Props {
  workstations: WorkstationMetrics[];
  loading: boolean;
}

const WorkstationsGrid: React.FC<Props> = ({ workstations, loading }) => {
  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return 'border-green-500 bg-green-50';
    if (utilization >= 60) return 'border-yellow-500 bg-yellow-50';
    return 'border-red-500 bg-red-50';
  };

  if (loading) {
    return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="card animate-pulse"><div className="h-32 bg-gray-100 rounded"></div></div>
      ))}
    </div>;
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
        <Box className="w-6 h-6 text-primary-600" />
        Workstation Status
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workstations.map((station) => (
          <div key={station.stationId} className={`card border-l-4 ${getUtilizationColor(station.utilizationPercentage)}`}>
            <h3 className="text-lg font-bold text-gray-900">{station.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{station.stationId} • {station.type}</p>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gray-600">
                  <Gauge className="w-4 h-4" />
                  <span className="text-sm">Utilization</span>
                </div>
                <span className="font-bold">{station.utilizationPercentage.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Units Produced</span>
                <span className="font-semibold">{station.totalUnitsProduced}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Throughput</span>
                <span className="font-semibold">{station.throughputRate.toFixed(1)} u/h</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkstationsGrid;