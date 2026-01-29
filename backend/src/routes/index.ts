import { Router } from 'express';
import eventController from '../controllers/eventController';
import metricsController from '../controllers/metricsController';
import dataController from '../controllers/dataController';

const router = Router();

// ============================================
// Health Check
// ============================================
router.get('/health', dataController.healthCheck);

// ============================================
// Event Routes
// ============================================
// Ingest events from CCTV systems
router.post('/events/ingest', eventController.ingestEvents);

// Get all events (with optional filtering)
router.get('/events', eventController.getEvents);

// Get recent events for real-time feed
router.get('/events/recent', eventController.getRecentEvents);

// ============================================
// Metrics Routes
// ============================================
// Get factory-level metrics
router.get('/metrics/factory', metricsController.getFactoryMetrics);

// Get all workers metrics
router.get('/metrics/workers', metricsController.getWorkersMetrics);

// Get specific worker metrics
router.get('/metrics/workers/:workerId', metricsController.getWorkerMetrics);

// Get all workstations metrics
router.get('/metrics/workstations', metricsController.getWorkstationsMetrics);

// Get specific workstation metrics
router.get('/metrics/workstations/:stationId', metricsController.getWorkstationMetrics);

// ============================================
// Data Routes (Workers & Workstations)
// ============================================
// Get all workers
router.get('/workers', dataController.getWorkers);

// Get specific worker
router.get('/workers/:workerId', dataController.getWorker);

// Get all workstations
router.get('/workstations', dataController.getWorkstations);

// Get specific workstation
router.get('/workstations/:stationId', dataController.getWorkstation);

// Seed database (refresh dummy data)
router.post('/seed', dataController.seedDatabase);

export default router;