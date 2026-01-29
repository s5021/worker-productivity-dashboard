# Backend Setup Instructions

## Prerequisites

Make sure you have installed:
- Node.js (v18 or higher) - Download from https://nodejs.org/
- PostgreSQL (v14 or higher) - Download from https://www.postgresql.org/download/

## Step-by-Step Setup

### 1. Install Dependencies

Open terminal in the `backend` folder and run:

```bash
npm install
```

This will install all required packages.

### 2. Setup PostgreSQL Database

#### Option A: Using Docker (Recommended - Easier)
```bash
# Run PostgreSQL in Docker
docker run --name productivity-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=productivity_db -p 5432:5432 -d postgres:15
```

#### Option B: Using Local PostgreSQL
1. Open PostgreSQL and create a new database:
```sql
CREATE DATABASE productivity_db;
```

2. Update the `.env` file with your PostgreSQL credentials if different from defaults

### 3. Generate Prisma Client

```bash
npm run prisma:generate
```

### 4. Run Database Migrations

```bash
npm run prisma:migrate
```

When prompted, name the migration something like: `initial_migration`

### 5. Seed the Database with Dummy Data

```bash
npm run prisma:seed
```

You should see:
```
✅ Cleared existing data
✅ Created 6 workers
✅ Created 6 workstations
✅ Created [X] realistic events
🎉 Database seeding completed successfully!
```

### 6. Start the Development Server

```bash
npm run dev
```

You should see:
```
==================================================
🚀 Server running on http://localhost:5000
📊 API Documentation: http://localhost:5000/
💚 Health Check: http://localhost:5000/api/health
==================================================
```

## Testing the API

### Test Health Check
Open your browser or use curl:
```bash
curl http://localhost:5000/api/health
```

### Test Factory Metrics
```bash
curl http://localhost:5000/api/metrics/factory
```

### Test Worker Metrics
```bash
curl http://localhost:5000/api/metrics/workers
```

### Test Event Ingestion
```bash
curl -X POST http://localhost:5000/api/events/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "timestamp": "2026-01-27T10:15:00Z",
    "worker_id": "W1",
    "workstation_id": "S1",
    "event_type": "working",
    "confidence": 0.95,
    "count": 1
  }'
```

## Viewing the Database

You can use Prisma Studio to view your data in a nice UI:

```bash
npm run prisma:studio
```

This opens http://localhost:5555 with a visual database browser.

## Common Issues

### Issue: Database connection error
**Solution:** Make sure PostgreSQL is running. Check your DATABASE_URL in `.env` file.

### Issue: Port 5000 already in use
**Solution:** Change PORT in `.env` file to another number like 5001.

### Issue: Prisma migration fails
**Solution:** Drop and recreate the database:
```bash
npm run prisma:migrate reset
npm run prisma:seed
```

## API Endpoints Summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check API health |
| POST | `/api/events/ingest` | Ingest events from CCTV |
| GET | `/api/events` | Get all events |
| GET | `/api/events/recent` | Get recent events |
| GET | `/api/metrics/factory` | Factory-level metrics |
| GET | `/api/metrics/workers` | All workers metrics |
| GET | `/api/metrics/workers/:workerId` | Specific worker metrics |
| GET | `/api/metrics/workstations` | All workstations metrics |
| GET | `/api/metrics/workstations/:stationId` | Specific workstation metrics |
| GET | `/api/workers` | Get all workers |
| GET | `/api/workstations` | Get all workstations |
| POST | `/api/seed` | Refresh dummy data |

## Next Steps

Once the backend is running successfully:
1. ✅ Backend is complete!
2. ⏭️ Move to frontend setup
3. ⏭️ Then containerize with Docker