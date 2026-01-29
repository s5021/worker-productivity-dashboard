import prisma from '../config/database';
import { EventType } from '@prisma/client';

interface WorkerMetrics {
  workerId: string;
  name: string;
  totalActiveTime: number; // in minutes
  totalIdleTime: number; // in minutes
  utilizationPercentage: number;
  totalUnitsProduced: number;
  unitsPerHour: number;
  department?: string;
  shift?: string;
}

interface WorkstationMetrics {
  stationId: string;
  name: string;
  occupancyTime: number; // in minutes
  utilizationPercentage: number;
  totalUnitsProduced: number;
  throughputRate: number; // units per hour
  type: string;
  location?: string;
}

interface FactoryMetrics {
  totalProductiveTime: number; // in minutes
  totalProductionCount: number;
  averageProductionRate: number; // units per hour across all workers
  averageUtilization: number; // percentage
  activeWorkers: number;
  activeStations: number;
  totalWorkers: number;
  totalStations: number;
}

export class MetricsService {
  /**
   * Calculate metrics for a specific worker
   */
  async calculateWorkerMetrics(workerId: string): Promise<WorkerMetrics | null> {
    const worker = await prisma.worker.findUnique({
      where: { workerId },
      include: {
        events: {
          orderBy: { timestamp: 'asc' },
        },
      },
    });

    if (!worker) {
      return null;
    }

    const events = worker.events;
    if (events.length === 0) {
      return {
        workerId: worker.workerId,
        name: worker.name,
        totalActiveTime: 0,
        totalIdleTime: 0,
        utilizationPercentage: 0,
        totalUnitsProduced: 0,
        unitsPerHour: 0,
        department: worker.department || undefined,
        shift: worker.shift || undefined,
      };
    }

    let totalActiveTime = 0;
    let totalIdleTime = 0;
    let totalUnitsProduced = 0;

    // Calculate time-based metrics
    for (let i = 0; i < events.length - 1; i++) {
      const currentEvent = events[i];
      const nextEvent = events[i + 1];

      // Calculate duration between events in milliseconds
      const duration = nextEvent.timestamp.getTime() - currentEvent.timestamp.getTime();
      const durationInMinutes = duration / (1000 * 60);

      // Accumulate time based on event type
      if (currentEvent.eventType === EventType.working) {
        totalActiveTime += durationInMinutes;
      } else if (currentEvent.eventType === EventType.idle) {
        totalIdleTime += durationInMinutes;
      }
      // Note: 'absent' events don't count toward active or idle time

      // Accumulate production count
      if (currentEvent.eventType === EventType.product_count) {
        totalUnitsProduced += currentEvent.count;
      }
    }

    // Handle last event (assume 5-minute default duration)
    const lastEvent = events[events.length - 1];
    if (lastEvent.eventType === EventType.working) {
      totalActiveTime += 5;
    } else if (lastEvent.eventType === EventType.idle) {
      totalIdleTime += 5;
    }
    if (lastEvent.eventType === EventType.product_count) {
      totalUnitsProduced += lastEvent.count;
    }

    // Calculate utilization
    const totalTime = totalActiveTime + totalIdleTime;
    const utilizationPercentage = totalTime > 0 ? (totalActiveTime / totalTime) * 100 : 0;

    // Calculate units per hour
    const totalHours = totalTime / 60;
    const unitsPerHour = totalHours > 0 ? totalUnitsProduced / totalHours : 0;

    return {
      workerId: worker.workerId,
      name: worker.name,
      totalActiveTime: Math.round(totalActiveTime * 100) / 100,
      totalIdleTime: Math.round(totalIdleTime * 100) / 100,
      utilizationPercentage: Math.round(utilizationPercentage * 100) / 100,
      totalUnitsProduced,
      unitsPerHour: Math.round(unitsPerHour * 100) / 100,
      department: worker.department || undefined,
      shift: worker.shift || undefined,
    };
  }

  /**
   * Calculate metrics for all workers
   */
  async calculateAllWorkersMetrics(): Promise<WorkerMetrics[]> {
    const workers = await prisma.worker.findMany({
      orderBy: { workerId: 'asc' },
    });

    const metricsPromises = workers.map((worker) =>
      this.calculateWorkerMetrics(worker.workerId)
    );

    const metrics = await Promise.all(metricsPromises);
    return metrics.filter((m): m is WorkerMetrics => m !== null);
  }

  /**
   * Calculate metrics for a specific workstation
   */
  async calculateWorkstationMetrics(stationId: string): Promise<WorkstationMetrics | null> {
    const workstation = await prisma.workstation.findUnique({
      where: { stationId },
      include: {
        events: {
          orderBy: { timestamp: 'asc' },
        },
      },
    });

    if (!workstation) {
      return null;
    }

    const events = workstation.events;
    if (events.length === 0) {
      return {
        stationId: workstation.stationId,
        name: workstation.name,
        occupancyTime: 0,
        utilizationPercentage: 0,
        totalUnitsProduced: 0,
        throughputRate: 0,
        type: workstation.type,
        location: workstation.location || undefined,
      };
    }

    let occupancyTime = 0;
    let totalUnitsProduced = 0;

    // Calculate occupancy time (when station is being used)
    for (let i = 0; i < events.length - 1; i++) {
      const currentEvent = events[i];
      const nextEvent = events[i + 1];

      const duration = nextEvent.timestamp.getTime() - currentEvent.timestamp.getTime();
      const durationInMinutes = duration / (1000 * 60);

      // Station is occupied during 'working' events
      if (currentEvent.eventType === EventType.working) {
        occupancyTime += durationInMinutes;
      }

      // Accumulate production
      if (currentEvent.eventType === EventType.product_count) {
        totalUnitsProduced += currentEvent.count;
      }
    }

    // Handle last event
    const lastEvent = events[events.length - 1];
    if (lastEvent.eventType === EventType.working) {
      occupancyTime += 5;
    }
    if (lastEvent.eventType === EventType.product_count) {
      totalUnitsProduced += lastEvent.count;
    }

    // Calculate utilization (occupancy vs total available time)
    // Assume 8-hour shift = 480 minutes
    const availableTime = 480;
    const utilizationPercentage = (occupancyTime / availableTime) * 100;

    // Calculate throughput rate
    const occupancyHours = occupancyTime / 60;
    const throughputRate = occupancyHours > 0 ? totalUnitsProduced / occupancyHours : 0;

    return {
      stationId: workstation.stationId,
      name: workstation.name,
      occupancyTime: Math.round(occupancyTime * 100) / 100,
      utilizationPercentage: Math.round(utilizationPercentage * 100) / 100,
      totalUnitsProduced,
      throughputRate: Math.round(throughputRate * 100) / 100,
      type: workstation.type,
      location: workstation.location || undefined,
    };
  }

  /**
   * Calculate metrics for all workstations
   */
  async calculateAllWorkstationsMetrics(): Promise<WorkstationMetrics[]> {
    const workstations = await prisma.workstation.findMany({
      orderBy: { stationId: 'asc' },
    });

    const metricsPromises = workstations.map((station) =>
      this.calculateWorkstationMetrics(station.stationId)
    );

    const metrics = await Promise.all(metricsPromises);
    return metrics.filter((m): m is WorkstationMetrics => m !== null);
  }

  /**
   * Calculate factory-level metrics
   */
  async calculateFactoryMetrics(): Promise<FactoryMetrics> {
    const workerMetrics = await this.calculateAllWorkersMetrics();
    const workstationMetrics = await this.calculateAllWorkstationsMetrics();

    const totalProductiveTime = workerMetrics.reduce(
      (sum, worker) => sum + worker.totalActiveTime,
      0
    );

    const totalProductionCount = workerMetrics.reduce(
      (sum, worker) => sum + worker.totalUnitsProduced,
      0
    );

    const averageUtilization =
      workerMetrics.length > 0
        ? workerMetrics.reduce((sum, worker) => sum + worker.utilizationPercentage, 0) /
          workerMetrics.length
        : 0;

    const totalHours = totalProductiveTime / 60;
    const averageProductionRate = totalHours > 0 ? totalProductionCount / totalHours : 0;

    const activeWorkers = workerMetrics.filter((w) => w.totalActiveTime > 0).length;
    const activeStations = workstationMetrics.filter((s) => s.occupancyTime > 0).length;

    return {
      totalProductiveTime: Math.round(totalProductiveTime * 100) / 100,
      totalProductionCount,
      averageProductionRate: Math.round(averageProductionRate * 100) / 100,
      averageUtilization: Math.round(averageUtilization * 100) / 100,
      activeWorkers,
      activeStations,
      totalWorkers: workerMetrics.length,
      totalStations: workstationMetrics.length,
    };
  }
}

export default new MetricsService();