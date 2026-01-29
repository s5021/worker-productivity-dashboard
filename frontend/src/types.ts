// Worker Metrics Types
export interface WorkerMetrics {
    workerId: string;
    name: string;
    totalActiveTime: number;
    totalIdleTime: number;
    utilizationPercentage: number;
    totalUnitsProduced: number;
    unitsPerHour: number;
    department?: string;
    shift?: string;
  }
  
  // Workstation Metrics Types
  export interface WorkstationMetrics {
    stationId: string;
    name: string;
    occupancyTime: number;
    utilizationPercentage: number;
    totalUnitsProduced: number;
    throughputRate: number;
    type: string;
    location?: string;
  }
  
  // Factory Metrics Types
  export interface FactoryMetrics {
    totalProductiveTime: number;
    totalProductionCount: number;
    averageProductionRate: number;
    averageUtilization: number;
    activeWorkers: number;
    activeStations: number;
    totalWorkers: number;
    totalStations: number;
  }
  
  // Worker Type
  export interface Worker {
    id: string;
    workerId: string;
    name: string;
    department: string | null;
    shift: string | null;
    createdAt: string;
    updatedAt: string;
  }
  
  // Workstation Type
  export interface Workstation {
    id: string;
    stationId: string;
    name: string;
    type: string;
    location: string | null;
    createdAt: string;
    updatedAt: string;
  }
  
  // Event Type
  export interface Event {
    id: string;
    timestamp: string;
    workerId: string;
    workstationId: string;
    eventType: 'working' | 'idle' | 'absent' | 'product_count';
    confidence: number;
    count: number;
    processed: boolean;
    createdAt: string;
    worker?: {
      workerId: string;
      name: string;
    };
    workstation?: {
      stationId: string;
      name: string;
    };
  }
  
  // API Response Types
  export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    count?: number;
    message?: string;
    error?: string;
  }