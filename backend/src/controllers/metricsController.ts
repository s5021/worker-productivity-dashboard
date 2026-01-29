import { Request, Response } from 'express';
import metricsService from '../services/metricsService';

export class MetricsController {
  /**
   * Get metrics for all workers
   * GET /api/metrics/workers
   */
  async getWorkersMetrics(req: Request, res: Response) {
    try {
      const metrics = await metricsService.calculateAllWorkersMetrics();

      return res.status(200).json({
        success: true,
        count: metrics.length,
        data: metrics,
      });
    } catch (error: any) {
      console.error('Error calculating workers metrics:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get metrics for a specific worker
   * GET /api/metrics/workers/:workerId
   */
  async getWorkerMetrics(req: Request, res: Response) {
    try {
      const { workerId } = req.params;

      const metrics = await metricsService.calculateWorkerMetrics(workerId);

      if (!metrics) {
        return res.status(404).json({
          success: false,
          message: `Worker ${workerId} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error: any) {
      console.error('Error calculating worker metrics:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get metrics for all workstations
   * GET /api/metrics/workstations
   */
  async getWorkstationsMetrics(req: Request, res: Response) {
    try {
      const metrics = await metricsService.calculateAllWorkstationsMetrics();

      return res.status(200).json({
        success: true,
        count: metrics.length,
        data: metrics,
      });
    } catch (error: any) {
      console.error('Error calculating workstations metrics:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get metrics for a specific workstation
   * GET /api/metrics/workstations/:stationId
   */
  async getWorkstationMetrics(req: Request, res: Response) {
    try {
      const { stationId } = req.params;

      const metrics = await metricsService.calculateWorkstationMetrics(stationId);

      if (!metrics) {
        return res.status(404).json({
          success: false,
          message: `Workstation ${stationId} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error: any) {
      console.error('Error calculating workstation metrics:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get factory-level metrics
   * GET /api/metrics/factory
   */
  async getFactoryMetrics(req: Request, res: Response) {
    try {
      const metrics = await metricsService.calculateFactoryMetrics();

      return res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error: any) {
      console.error('Error calculating factory metrics:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }
}

export default new MetricsController();