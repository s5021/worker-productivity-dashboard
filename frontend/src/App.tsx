import { useState, useEffect } from 'react';
import { Factory, RefreshCw, Activity } from 'lucide-react';
import api from './api';
import { FactoryMetrics, WorkerMetrics, WorkstationMetrics, Event } from './types';
import FactoryOverview from './components/FactoryOverview';
import WorkersTable from './components/WorkersTable';
import WorkstationsGrid from './components/WorkstationsGrid';
import RecentEvents from './components/RecentEvents';

function App() {
  const [factoryMetrics, setFactoryMetrics] = useState<FactoryMetrics | null>(null);
  const [workerMetrics, setWorkerMetrics] = useState<WorkerMetrics[]>([]);
  const [workstationMetrics, setWorkstationMetrics] = useState<WorkstationMetrics[]>([]);
  const [recentEvents, setRecentEvents] = useState<Event[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchAllData = async () => {
    try {
      setError(null);
      
      const [factory, workers, workstations, events] = await Promise.all([
        api.getFactoryMetrics(),
        api.getWorkersMetrics(),
        api.getWorkstationsMetrics(),
        api.getRecentEvents(20),
      ]);

      setFactoryMetrics(factory);
      setWorkerMetrics(workers);
      setWorkstationMetrics(workstations);
      setRecentEvents(events);
      setLastUpdated(new Date());
      setLoading(false);
    } catch (err: any) {
      console.error('Error fetching data:', err);
      setError(err.message || 'Failed to fetch data');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchAllData();
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const handleRefresh = () => {
    setLoading(true);
    fetchAllData();
  };

  if (error && !factoryMetrics) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Connection Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={handleRefresh}
            className="btn-primary"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary-600 p-2 rounded-lg">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Worker Productivity Dashboard
                </h1>
                <p className="text-sm text-gray-500">
                  Real-time factory monitoring system
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              {/* Auto-refresh Toggle */}
              <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="rounded"
                />
                Auto-refresh
              </label>

              {/* Last Updated */}
              <div className="text-sm text-gray-500">
                Updated: {lastUpdated.toLocaleTimeString()}
              </div>

              {/* Refresh Button */}
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Factory Overview */}
          {factoryMetrics && (
            <FactoryOverview metrics={factoryMetrics} loading={loading} />
          )}

          {/* Workers Performance */}
          <WorkersTable workers={workerMetrics} loading={loading} />

          {/* Workstations Grid */}
          <WorkstationsGrid workstations={workstationMetrics} loading={loading} />

          {/* Recent Events */}
          <RecentEvents events={recentEvents} loading={loading} />
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Activity className="w-4 h-4" />
              <span>
                Monitoring {factoryMetrics?.totalWorkers || 0} workers across{' '}
                {factoryMetrics?.totalStations || 0} workstations
              </span>
            </div>
            <div className="text-sm text-gray-500">
              BizTech Analytics © 2026
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;