import { Request, Response } from 'express';
import prisma from '../config/database';
import { EventType } from '@prisma/client';

interface EventInput {
  timestamp: string;
  worker_id: string;
  workstation_id: string;
  event_type: string;
  confidence: number;
  count?: number;
}

export class EventController {
  /**
   * Ingest a single event or batch of events
   * POST /api/events/ingest
   */
  async ingestEvents(req: Request, res: Response) {
    try {
      const events: EventInput | EventInput[] = req.body;

      // Handle both single event and batch of events
      const eventArray = Array.isArray(events) ? events : [events];

      // Validate events
      const validationErrors = [];
      for (let i = 0; i < eventArray.length; i++) {
        const event = eventArray[i];
        const errors = validateEvent(event, i);
        if (errors.length > 0) {
          validationErrors.push(...errors);
        }
      }

      if (validationErrors.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validationErrors,
        });
      }

      // Process events
      const processedEvents = [];
      const duplicates = [];
      const errors = [];

      for (const event of eventArray) {
        try {
          // Convert event format
          const eventData = {
            timestamp: new Date(event.timestamp),
            workerId: event.worker_id,
            workstationId: event.workstation_id,
            eventType: event.event_type.toLowerCase() as EventType,
            confidence: event.confidence,
            count: event.count || 1,
          };

          // Check if worker exists
          const worker = await prisma.worker.findUnique({
            where: { workerId: event.worker_id },
          });

          if (!worker) {
            errors.push({
              event: event,
              error: `Worker ${event.worker_id} not found`,
            });
            continue;
          }

          // Check if workstation exists
          const workstation = await prisma.workstation.findUnique({
            where: { stationId: event.workstation_id },
          });

          if (!workstation) {
            errors.push({
              event: event,
              error: `Workstation ${event.workstation_id} not found`,
            });
            continue;
          }

          // Try to create event (will fail if duplicate due to unique constraint)
          const createdEvent = await prisma.event.create({
            data: eventData,
          });

          processedEvents.push(createdEvent);
        } catch (error: any) {
          // Check if it's a duplicate error
          if (error.code === 'P2002') {
            duplicates.push({
              event: event,
              message: 'Event already exists (duplicate)',
            });
          } else {
            errors.push({
              event: event,
              error: error.message,
            });
          }
        }
      }

      // Return response
      return res.status(200).json({
        success: true,
        message: 'Events processed',
        summary: {
          total: eventArray.length,
          processed: processedEvents.length,
          duplicates: duplicates.length,
          errors: errors.length,
        },
        duplicates: duplicates.length > 0 ? duplicates : undefined,
        errors: errors.length > 0 ? errors : undefined,
      });
    } catch (error: any) {
      console.error('Error ingesting events:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get all events with optional filtering
   * GET /api/events
   */
  async getEvents(req: Request, res: Response) {
    try {
      const { worker_id, workstation_id, event_type, limit } = req.query;

      const events = await prisma.event.findMany({
        where: {
          ...(worker_id && { workerId: worker_id as string }),
          ...(workstation_id && { workstationId: workstation_id as string }),
          ...(event_type && { eventType: event_type as EventType }),
        },
        orderBy: { timestamp: 'desc' },
        take: limit ? parseInt(limit as string) : 100,
        include: {
          worker: true,
          workstation: true,
        },
      });

      return res.status(200).json({
        success: true,
        count: events.length,
        data: events,
      });
    } catch (error: any) {
      console.error('Error fetching events:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }

  /**
   * Get recent events (for real-time feed)
   * GET /api/events/recent
   */
  async getRecentEvents(req: Request, res: Response) {
    try {
      const { limit } = req.query;

      const events = await prisma.event.findMany({
        orderBy: { timestamp: 'desc' },
        take: limit ? parseInt(limit as string) : 20,
        include: {
          worker: {
            select: {
              workerId: true,
              name: true,
            },
          },
          workstation: {
            select: {
              stationId: true,
              name: true,
            },
          },
        },
      });

      return res.status(200).json({
        success: true,
        count: events.length,
        data: events,
      });
    } catch (error: any) {
      console.error('Error fetching recent events:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: error.message,
      });
    }
  }
}

// Helper function to validate event
function validateEvent(event: EventInput, index: number): string[] {
  const errors: string[] = [];

  if (!event.timestamp) {
    errors.push(`Event ${index}: timestamp is required`);
  } else {
    const timestamp = new Date(event.timestamp);
    if (isNaN(timestamp.getTime())) {
      errors.push(`Event ${index}: invalid timestamp format`);
    }
  }

  if (!event.worker_id) {
    errors.push(`Event ${index}: worker_id is required`);
  }

  if (!event.workstation_id) {
    errors.push(`Event ${index}: workstation_id is required`);
  }

  if (!event.event_type) {
    errors.push(`Event ${index}: event_type is required`);
  } else {
    const validTypes = ['working', 'idle', 'absent', 'product_count'];
    if (!validTypes.includes(event.event_type.toLowerCase())) {
      errors.push(
        `Event ${index}: event_type must be one of: ${validTypes.join(', ')}`
      );
    }
  }

  if (event.confidence === undefined || event.confidence === null) {
    errors.push(`Event ${index}: confidence is required`);
  } else if (event.confidence < 0 || event.confidence > 1) {
    errors.push(`Event ${index}: confidence must be between 0 and 1`);
  }

  if (event.event_type?.toLowerCase() === 'product_count' && !event.count) {
    errors.push(`Event ${index}: count is required for product_count events`);
  }

  return errors;
}

export default new EventController();