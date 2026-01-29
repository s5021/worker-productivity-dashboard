import { Request, Response } from 'express';
import prisma from '../config/database';

export class DataController {
  /**
   * Get all workers
   * GET /api/workers
   */
  async getWorkers(req: Request, res: Response) {
    try {
      const workers = await prisma.worker.findMany({
        orderBy: { workerId: 'asc' },
      });

      return res.status(200).json({
        success: true,
        count: workers.length,
        data: workers,
      });
    } catch (error: any) {
      console.error('Error fetching workers:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get a specific worker
   * GET /api/workers/:workerId
   */
  async getWorker(req: Request, res: Response) {
    try {
      const { workerId } = req.params;

      const worker = await prisma.worker.findUnique({
        where: { workerId },
        include: {
          events: {
            orderBy: { timestamp: 'desc' },
            take: 10,
          },
        },
      });

      if (!worker) {
        return res.status(404).json({
          success: false,
          message: `Worker ${workerId} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        data: worker,
      });
    } catch (error: any) {
      console.error('Error fetching worker:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get all workstations
   * GET /api/workstations
   */
  async getWorkstations(req: Request, res: Response) {
    try {
      const workstations = await prisma.workstation.findMany({
        orderBy: { stationId: 'asc' },
      });

      return res.status(200).json({
        success: true,
        count: workstations.length,
        data: workstations,
      });
    } catch (error: any) {
      console.error('Error fetching workstations:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get a specific workstation
   * GET /api/workstations/:stationId
   */
  async getWorkstation(req: Request, res: Response) {
    try {
      const { stationId } = req.params;

      const workstation = await prisma.workstation.findUnique({
        where: { stationId },
        include: {
          events: {
            orderBy: { timestamp: 'desc' },
            take: 10,
          },
        },
      });

      if (!workstation) {
        return res.status(404).json({
          success: false,
          message: `Workstation ${stationId} not found`,
        });
      }

      return res.status(200).json({
        success: true,
        data: workstation,
      });
    } catch (error: any) {
      console.error('Error fetching workstation:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Refresh dummy data (re-seed database)
   * POST /api/seed
   */
  async seedDatabase(req: Request, res: Response) {
    try {
      // This is a placeholder - actual seeding should be done via seed.ts script
      // But we can provide an API endpoint that triggers it
      return res.status(200).json({
        success: true,
        message: 'To refresh dummy data, please run: npm run prisma:seed',
      });
    } catch (error: any) {
      console.error('Error seeding database:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Health check endpoint
   * GET /api/health
   */
  async healthCheck(req: Request, res: Response) {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;

      return res.status(200).json({
        success: true,
        message: 'API is healthy',
        timestamp: new Date().toISOString(),
        database: 'connected',
      });
    } catch (error: any) {
      console.error('Health check failed:', error);
      return res.status(503).json({
        success: false,
        message: 'Service unavailable',
        error: error.message,
      });
    }
  }
}

export default new DataController();