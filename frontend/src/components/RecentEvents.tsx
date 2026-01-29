import React from 'react';
import { Event } from '../types';
import { Activity } from 'lucide-react';

interface Props {
  events: Event[];
  loading: boolean;
}

const RecentEvents: React.FC<Props> = ({ events, loading }) => {
  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'working': return '🔧';
      case 'idle': return '⏸️';
      case 'absent': return '❌';
      case 'product_count': return '📦';
      default: return '•';
    }
  };

  const getEventColor = (eventType: string) => {
    switch (eventType) {
      case 'working': return 'border-green-200 bg-green-50';
      case 'idle': return 'border-yellow-200 bg-yellow-50';
      case 'absent': return 'border-red-200 bg-red-50';
      case 'product_count': return 'border-blue-200 bg-blue-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  if (loading) {
    return <div className="card animate-pulse"><div className="h-96 bg-gray-200 rounded"></div></div>;
  }

  return (
    <div className="card max-h-[600px] overflow-y-auto">
      <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4">
        <Activity className="w-5 h-5 text-primary-600" />
        Recent Activity
      </h2>

      <div className="space-y-3">
        {events.map((event) => (
          <div key={event.id} className={`p-3 rounded-lg border-l-4 ${getEventColor(event.eventType)}`}>
            <div className="flex items-start gap-3">
              <span className="text-2xl">{getEventIcon(event.eventType)}</span>
              <div className="flex-1">
                <p className="font-medium text-gray-900">
                  {event.worker?.name || event.workerId}
                  <span className="text-gray-500 font-normal ml-2">
                    at {event.workstation?.name || event.workstationId}
                  </span>
                </p>
                <p className="text-sm text-gray-600 capitalize">
                  {event.eventType.replace('_', ' ')}
                  {event.eventType === 'product_count' && <span className="font-semibold ml-1">({event.count} units)</span>}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentEvents;