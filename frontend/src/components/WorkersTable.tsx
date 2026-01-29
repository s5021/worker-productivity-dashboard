import React, { useState } from 'react';
import { WorkerMetrics } from '../types';
import { ArrowUpDown, User } from 'lucide-react';

interface Props {
  workers: WorkerMetrics[];
  loading: boolean;
}

const WorkersTable: React.FC<Props> = ({ workers, loading }) => {
  const [sortKey, setSortKey] = useState<keyof WorkerMetrics>('utilizationPercentage');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (key: keyof WorkerMetrics) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('desc');
    }
  };

  const sortedWorkers = [...workers].sort((a, b) => {
    const aValue = a[sortKey];
    const bValue = b[sortKey];
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    return 0;
  });

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return 'text-green-600 bg-green-100';
    if (utilization >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (loading) {
    return <div className="card animate-pulse"><div className="h-64 bg-gray-200 rounded"></div></div>;
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <User className="w-6 h-6 text-primary-600" />
          Worker Performance
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Worker</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700 cursor-pointer hover:bg-gray-50" onClick={() => handleSort('utilizationPercentage')}>
                <div className="flex items-center gap-1">Utilization <ArrowUpDown className="w-4 h-4" /></div>
              </th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Active Time</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Units Produced</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Units/Hour</th>
            </tr>
          </thead>
          <tbody>
            {sortedWorkers.map((worker) => (
              <tr key={worker.workerId} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-4 px-4">
                  <div>
                    <p className="font-medium text-gray-900">{worker.name}</p>
                    <p className="text-sm text-gray-500">{worker.workerId}</p>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${getUtilizationColor(worker.utilizationPercentage)}`}>
                    {worker.utilizationPercentage.toFixed(1)}%
                  </span>
                </td>
                <td className="py-4 px-4">{worker.totalActiveTime.toFixed(0)} min</td>
                <td className="py-4 px-4">{worker.totalUnitsProduced}</td>
                <td className="py-4 px-4">{worker.unitsPerHour.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WorkersTable;