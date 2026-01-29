import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ============================================
// Middleware
// ============================================
// Enable CORS for all routes
app.use(cors());

// Parse JSON request bodies
app.use(express.json());

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// ============================================
// Routes
// ============================================
app.use('/api', routes);

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Worker Productivity Dashboard API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      events: {
        ingest: 'POST /api/events/ingest',
        getAll: 'GET /api/events',
        getRecent: 'GET /api/events/recent',
      },
      metrics: {
        factory: 'GET /api/metrics/factory',
        workers: 'GET /api/metrics/workers',
        worker: 'GET /api/metrics/workers/:workerId',
        workstations: 'GET /api/metrics/workstations',
        workstation: 'GET /api/metrics/workstations/:stationId',
      },
      data: {
        workers: 'GET /api/workers',
        worker: 'GET /api/workers/:workerId',
        workstations: 'GET /api/workstations',
        workstation: 'GET /api/workstations/:stationId',
      },
      seed: 'POST /api/seed',
    },
  });
});

// ============================================
// Error Handling
// ============================================
// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path,
  });
});

// Global error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ============================================
// Start Server
// ============================================
app.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 API Documentation: http://localhost:${PORT}/`);
  console.log(`💚 Health Check: http://localhost:${PORT}/api/health`);
  console.log('='.repeat(50));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});