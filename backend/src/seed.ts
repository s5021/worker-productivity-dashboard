import prisma from './config/database';
import { EventType } from '@prisma/client';

async function seed() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.event.deleteMany({});
  await prisma.worker.deleteMany({});
  await prisma.workstation.deleteMany({});

  console.log('✅ Cleared existing data');

  // Create 6 Workers
  const workers = await Promise.all([
    prisma.worker.create({
      data: {
        workerId: 'W1',
        name: 'John Smith',
        department: 'Assembly',
        shift: 'Morning',
      },
    }),
    prisma.worker.create({
      data: {
        workerId: 'W2',
        name: 'Sarah Johnson',
        department: 'Assembly',
        shift: 'Morning',
      },
    }),
    prisma.worker.create({
      data: {
        workerId: 'W3',
        name: 'Michael Chen',
        department: 'Quality Control',
        shift: 'Morning',
      },
    }),
    prisma.worker.create({
      data: {
        workerId: 'W4',
        name: 'Emily Davis',
        department: 'Packaging',
        shift: 'Evening',
      },
    }),
    prisma.worker.create({
      data: {
        workerId: 'W5',
        name: 'David Wilson',
        department: 'Assembly',
        shift: 'Evening',
      },
    }),
    prisma.worker.create({
      data: {
        workerId: 'W6',
        name: 'Lisa Anderson',
        department: 'Packaging',
        shift: 'Evening',
      },
    }),
  ]);

  console.log('✅ Created 6 workers');

  // Create 6 Workstations
  const workstations = await Promise.all([
    prisma.workstation.create({
      data: {
        stationId: 'S1',
        name: 'Assembly Line A',
        type: 'Assembly',
        location: 'Floor 1 - Section A',
      },
    }),
    prisma.workstation.create({
      data: {
        stationId: 'S2',
        name: 'Assembly Line B',
        type: 'Assembly',
        location: 'Floor 1 - Section B',
      },
    }),
    prisma.workstation.create({
      data: {
        stationId: 'S3',
        name: 'Quality Check Station',
        type: 'Quality Control',
        location: 'Floor 1 - Section C',
      },
    }),
    prisma.workstation.create({
      data: {
        stationId: 'S4',
        name: 'Packaging Station A',
        type: 'Packaging',
        location: 'Floor 2 - Section A',
      },
    }),
    prisma.workstation.create({
      data: {
        stationId: 'S5',
        name: 'Packaging Station B',
        type: 'Packaging',
        location: 'Floor 2 - Section B',
      },
    }),
    prisma.workstation.create({
      data: {
        stationId: 'S6',
        name: 'Final Inspection',
        type: 'Quality Control',
        location: 'Floor 2 - Section C',
      },
    }),
  ]);

  console.log('✅ Created 6 workstations');

  // Generate realistic events for the past 8 hours
  const events = [];
  const now = new Date();
  const startTime = new Date(now.getTime() - 8 * 60 * 60 * 1000); // 8 hours ago

  const workerIds = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
  const stationIds = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'];

  // Generate events for each worker
  for (let i = 0; i < workerIds.length; i++) {
    const workerId = workerIds[i];
    const stationId = stationIds[i]; // Each worker assigned to one station primarily
    let currentTime = new Date(startTime);

    while (currentTime < now) {
      // Realistic work pattern: work -> idle -> work -> product_count
      
      // Working period (30-60 minutes)
      const workDuration = 30 + Math.random() * 30;
      events.push({
        timestamp: new Date(currentTime),
        workerId,
        workstationId: stationId,
        eventType: EventType.working,
        confidence: 0.85 + Math.random() * 0.14, // 0.85 to 0.99
        count: 1,
      });
      currentTime = new Date(currentTime.getTime() + workDuration * 60 * 1000);

      // Product count during work
      if (Math.random() > 0.3) {
        events.push({
          timestamp: new Date(currentTime),
          workerId,
          workstationId: stationId,
          eventType: EventType.product_count,
          confidence: 0.90 + Math.random() * 0.09,
          count: Math.floor(5 + Math.random() * 15), // 5-20 units
        });
        currentTime = new Date(currentTime.getTime() + 1000); // 1 second later
      }

      // Idle period (5-15 minutes)
      const idleDuration = 5 + Math.random() * 10;
      events.push({
        timestamp: new Date(currentTime),
        workerId,
        workstationId: stationId,
        eventType: EventType.idle,
        confidence: 0.80 + Math.random() * 0.15,
        count: 1,
      });
      currentTime = new Date(currentTime.getTime() + idleDuration * 60 * 1000);

      // Occasional absence (bathroom break, etc.)
      if (Math.random() > 0.7) {
        const absentDuration = 5 + Math.random() * 10;
        events.push({
          timestamp: new Date(currentTime),
          workerId,
          workstationId: stationId,
          eventType: EventType.absent,
          confidence: 0.75 + Math.random() * 0.20,
          count: 1,
        });
        currentTime = new Date(currentTime.getTime() + absentDuration * 60 * 1000);
      }
    }
  }

  // Insert all events
  await prisma.event.createMany({
    data: events,
    skipDuplicates: true,
  });

  console.log(`✅ Created ${events.length} realistic events`);
  console.log('🎉 Database seeding completed successfully!');
}

seed()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });