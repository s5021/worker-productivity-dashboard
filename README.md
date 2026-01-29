# AI-Powered Worker Productivity Dashboard

A full-stack web application for monitoring manufacturing worker productivity using AI-generated events from CCTV cameras with computer vision.

![Dashboard Preview](https://via.placeholder.com/800x400/0ea5e9/ffffff?text=Worker+Productivity+Dashboard)

## 🚀 Quick Start with Docker

```bash
# Clone the repository
git clone <your-repo-url>
cd worker-productivity-dashboard

# Start all services
docker-compose up --build

# Access the dashboard
open http://localhost:3000
```

That's it! The application will:
- ✅ Start PostgreSQL database
- ✅ Run database migrations
- ✅ Seed with dummy data
- ✅ Start backend API (port 5000)
- ✅ Start frontend dashboard (port 3000)

## 📋 Table of Contents

- [Architecture Overview](#architecture-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Metrics Definitions](#metrics-definitions)
- [Installation](#installation)
- [System Design Decisions](#system-design-decisions)
- [Scaling Strategy](#scaling-strategy)
- [Future Enhancements](#future-enhancements)

---

## 🏗️ Architecture Overview

```
┌─────────────────┐
│   CCTV Cameras  │
│   (Computer     │
│    Vision AI)   │
└────────┬────────┘
         │
         │ Events (JSON)
         ▼
┌─────────────────┐
│  Edge Device    │
│  (Buffer/Queue) │
└────────┬────────┘
         │
         │ HTTP POST
         ▼
┌─────────────────────────────────┐
│      Backend API (Express)       │
│  ┌─────────────────────────┐   │
│  │ Event Ingestion         │   │
│  │ Deduplication Logic     │   │
│  │ Metrics Calculation     │   │
│  └─────────────────────────┘   │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│   Database      │
└─────────────────┘
         │
         │ Read Queries
         ▼
┌─────────────────────────────────┐
│    Frontend Dashboard (React)    │
│  ┌─────────────────────────┐   │
│  │ Factory Overview        │   │
│  │ Worker Metrics          │   │
│  │ Workstation Status      │   │
│  │ Real-time Events        │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘
```

### Data Flow

1. **Edge Layer**: CCTV cameras with CV models detect worker activities
2. **API Layer**: Backend receives events, validates, deduplicates, and stores
3. **Storage Layer**: PostgreSQL stores events with full history
4. **Computation Layer**: Metrics calculated on-demand from event history
5. **Presentation Layer**: React dashboard displays real-time metrics

---

## ✨ Features

### Core Features
- ✅ Event ingestion from AI-powered CCTV systems
- ✅ Real-time productivity metrics calculation
- ✅ Worker performance tracking (6 workers)
- ✅ Workstation utilization monitoring (6 stations)
- ✅ Factory-level overview dashboard
- ✅ Recent activity feed
- ✅ Duplicate event detection
- ✅ Batch event processing

### Advanced Features
- 🎨 Beautiful, responsive UI with Tailwind CSS
- 🔄 Auto-refresh every 30 seconds
- 📊 Sortable worker performance table
- 🎯 Color-coded utilization indicators
- 📈 Real-time event streaming
- 🐳 Fully Dockerized deployment
- 🔒 Data validation and error handling
- 📱 Mobile-responsive design

---

## 🛠️ Tech Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL 15
- **ORM**: Prisma
- **Validation**: Custom middleware

### Frontend
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Date Handling**: date-fns

### DevOps
- **Containerization**: Docker & Docker Compose
- **Web Server**: Nginx (for frontend)
- **Database**: PostgreSQL (containerized)

---

## 🗄️ Database Schema

### Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌──────────────┐
│   Worker    │       │    Event    │       │ Workstation  │
├─────────────┤       ├─────────────┤       ├──────────────┤
│ id (UUID)   │◄─────│ workerId    │──────►│ id (UUID)    │
│ workerId    │       │ workstation │       │ stationId    │
│ name        │       │   Id        │       │ name         │
│ department  │       │ timestamp   │       │ type         │
│ shift       │       │ eventType   │       │ location     │
└─────────────┘       │ confidence  │       └──────────────┘
                      │ count       │
                      │ processed   │
                      └─────────────┘
```

### Schema Details

#### Workers Table
```sql
- id: UUID (Primary Key)
- workerId: String (Unique) - e.g., "W1", "W2"
- name: String - Worker's full name
- department: String (Optional) - Department assignment
- shift: String (Optional) - Shift timing (Morning/Evening/Night)
- createdAt: Timestamp
- updatedAt: Timestamp
```

#### Workstations Table
```sql
- id: UUID (Primary Key)
- stationId: String (Unique) - e.g., "S1", "S2"
- name: String - Station name
- type: String - Station type (Assembly, Packaging, QC)
- location: String (Optional) - Physical location
- createdAt: Timestamp
- updatedAt: Timestamp
```

#### Events Table
```sql
- id: UUID (Primary Key)
- timestamp: Timestamp - When event occurred
- workerId: String (Foreign Key → Worker.workerId)
- workstationId: String (Foreign Key → Workstation.stationId)
- eventType: Enum - working, idle, absent, product_count
- confidence: Float - AI confidence score (0.0 to 1.0)
- count: Integer - Number of units (for product_count events)
- processed: Boolean - Processing status flag
- createdAt: Timestamp

Indexes:
- (timestamp)
- (workerId, timestamp)
- (workstationId, timestamp)
- (eventType)

Unique Constraint:
- (timestamp, workerId, workstationId, eventType)
```

---

## 🔌 API Endpoints

### Health & Status
- `GET /api/health` - Check API health status

### Event Management
- `POST /api/events/ingest` - Ingest AI events (single or batch)
- `GET /api/events` - Get all events with optional filtering
- `GET /api/events/recent?limit=20` - Get recent events

### Metrics
- `GET /api/metrics/factory` - Factory-level overview metrics
- `GET /api/metrics/workers` - All workers' productivity metrics
- `GET /api/metrics/workers/:workerId` - Specific worker metrics
- `GET /api/metrics/workstations` - All workstations' metrics
- `GET /api/metrics/workstations/:stationId` - Specific workstation metrics

### Data Management
- `GET /api/workers` - List all workers
- `GET /api/workers/:workerId` - Get worker details
- `GET /api/workstations` - List all workstations
- `GET /api/workstations/:stationId` - Get workstation details
- `POST /api/seed` - Refresh dummy data

### Example: Event Ingestion

**Request**:
```bash
POST /api/events/ingest
Content-Type: application/json

{
  "timestamp": "2026-01-27T10:15:00Z",
  "worker_id": "W1",
  "workstation_id": "S1",
  "event_type": "working",
  "confidence": 0.95,
  "count": 1
}
```

**Response**:
```json
{
  "success": true,
  "message": "Events processed",
  "summary": {
    "total": 1,
    "processed": 1,
    "duplicates": 0,
    "errors": 0
  }
}
```

---

## 📊 Metrics Definitions

### Worker Metrics

#### **Total Active Time** (minutes)
- Sum of all durations when worker was in 'working' state
- Calculated by measuring time between consecutive 'working' events
- Formula: `Σ(next_event.timestamp - current_event.timestamp)` where event_type = 'working'

#### **Total Idle Time** (minutes)
- Sum of all durations when worker was in 'idle' state
- Measured similarly to active time
- Formula: `Σ(next_event.timestamp - current_event.timestamp)` where event_type = 'idle'

#### **Utilization Percentage**
- Ratio of active time to total available time
- Formula: `(Total Active Time / (Total Active Time + Total Idle Time)) × 100`
- Excludes 'absent' time from calculation

#### **Total Units Produced**
- Sum of all 'product_count' event counts
- Formula: `Σ(count)` where event_type = 'product_count'

#### **Units Per Hour**
- Production rate normalized to hourly output
- Formula: `Total Units Produced / (Total Time in Hours)`

### Workstation Metrics

#### **Occupancy Time** (minutes)
- Total time station was actively being used
- Based on 'working' events at the station
- Formula: `Σ(duration)` when any worker is working at this station

#### **Utilization Percentage**
- Ratio of occupancy time to available time
- Formula: `(Occupancy Time / Available Time) × 100`
- Assumes 8-hour shift (480 minutes) as available time

#### **Throughput Rate** (units/hour)
- Station's production efficiency
- Formula: `Total Units Produced / (Occupancy Time in Hours)`

### Factory Metrics

#### **Total Productive Time**
- Sum of all workers' active times
- Aggregated across entire factory

#### **Average Utilization**
- Mean utilization across all workers
- Formula: `Σ(Worker Utilization) / Number of Workers`

#### **Average Production Rate**
- Factory-wide production efficiency
- Formula: `Total Production / Total Productive Hours`

---

## 💻 Installation

### Prerequisites
- Docker & Docker Compose (recommended)
- OR Node.js 18+, PostgreSQL 15+

### Option 1: Docker (Recommended)

```bash
# 1. Clone repository
git clone <your-repo>
cd worker-productivity-dashboard

# 2. Start services
docker-compose up --build

# 3. Access dashboard
open http://localhost:3000
```

### Option 2: Local Development

#### Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Setup PostgreSQL (create database: productivity_db)

# Configure environment
cp .env.example .env
# Edit .env with your database URL

# Run migrations
npm run prisma:generate
npm run prisma:migrate

# Seed database
npm run prisma:seed

# Start server
npm run dev
```

#### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

---

## 🧠 System Design Decisions

### 1. Handling Edge Cases

#### **Intermittent Connectivity**

**Problem**: Edge devices (CCTV systems) may lose internet connection.

**Solution**:
1. **Edge-side buffering**: Events are queued locally on edge devices
2. **Batch upload**: When connection restored, events sent in batches
3. **Idempotent API**: Backend accepts duplicate events gracefully
4. **Timestamp preservation**: Events retain original timestamp, not arrival time

**Implementation**:
```typescript
// Backend accepts both single and batch events
POST /api/events/ingest
{
  "events": [
    {...},  // Buffered event 1
    {...}   // Buffered event 2
  ]
}

// Deduplication via unique constraint
@@unique([timestamp, workerId, workstationId, eventType])
```

#### **Duplicate Events**

**Problem**: Network retries may cause same event to be sent multiple times.

**Solution**:
1. **Database-level unique constraint**: Prevents duplicates at schema level
2. **Hash-based deduplication**: Create unique identifier from event properties
3. **Graceful handling**: Return 200 OK for duplicates instead of error
4. **Audit trail**: Log duplicates for monitoring

**Implementation**:
```typescript
// Prisma unique constraint
@@unique([timestamp, workerId, workstationId, eventType])

// Response includes duplicate count
{
  "summary": {
    "processed": 5,
    "duplicates": 2
  }
}
```

#### **Out-of-Order Timestamps**

**Problem**: Events may arrive out of chronological order due to network delays.

**Solution**:
1. **Store both timestamps**: Event timestamp + arrival timestamp
2. **Metrics use event timestamp**: Ensures accuracy regardless of arrival order
3. **Recomputation capability**: Metrics recalculated when late events arrive
4. **Sorted processing**: Events always sorted by event timestamp for calculation

**Implementation**:
```typescript
// Metrics service always sorts events
events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

// Calculate durations using sorted order
for (let i = 0; i < events.length - 1; i++) {
  const duration = events[i+1].timestamp - events[i].timestamp;
}
```

### 2. Model Management

#### **Model Versioning**

**Strategy**:
1. **Version tagging**: Add `model_version` field to events table
2. **A/B testing framework**: Route different cameras to different models
3. **Gradual rollout**: Deploy new models to subset of cameras first
4. **Performance comparison**: Compare metrics across model versions

**Database Schema Addition**:
```sql
ALTER TABLE events ADD COLUMN model_version VARCHAR(50);
CREATE INDEX idx_model_version ON events(model_version);
```

**Implementation**:
```typescript
// Event includes model version
{
  "timestamp": "2026-01-27T10:15:00Z",
  "worker_id": "W1",
  "model_version": "cv-model-v2.1.3",
  "confidence": 0.95
}

// Query metrics by model version
SELECT model_version, AVG(confidence)
FROM events
GROUP BY model_version;
```

#### **Drift Detection**

**Monitoring Approach**:
1. **Confidence score tracking**: Monitor distribution of confidence scores
2. **Accuracy validation**: Compare product counts with manual counts
3. **Statistical analysis**: Detect significant changes in event patterns
4. **Alert system**: Trigger notifications when drift detected

**Drift Indicators**:
- Sudden drop in average confidence scores
- Increase in false positives/negatives
- Changes in event frequency distribution
- Discrepancies between predicted and actual output

**Implementation**:
```typescript
// Daily drift check query
SELECT 
  DATE(timestamp) as date,
  AVG(confidence) as avg_confidence,
  COUNT(*) as event_count
FROM events
WHERE event_type = 'product_count'
GROUP BY DATE(timestamp)
ORDER BY date DESC
LIMIT 30;

// Alert if avg_confidence drops > 10%
```

#### **Retraining Triggers**

**Automatic Triggers**:
1. **Confidence threshold**: If avg confidence < 0.80 for 3 consecutive days
2. **Accuracy drop**: If production count error > 15%
3. **Manual reports**: Workers flag incorrect detections
4. **Scheduled**: Monthly retraining regardless of performance

**Retraining Pipeline**:
```
1. Collect labeled data from past month
2. Annotate false positives/negatives
3. Retrain model with augmented dataset
4. A/B test new model vs current model
5. Deploy if performance improves by >5%
```

### 3. Scaling Strategy

#### **From 5 Cameras → 100+ Cameras**

**Challenges**:
- 20x increase in event volume (~2000 events/hour → 40,000 events/hour)
- Database write bottleneck
- Real-time metrics computation delays

**Solutions**:

1. **Message Queue (RabbitMQ/Kafka)**
```
CCTV → Queue → Worker Pool → Database
```
- Decouples event ingestion from processing
- Enables asynchronous processing
- Provides buffer during traffic spikes

2. **Horizontal Scaling**
```
       ┌─ API Server 1 ─┐
LB ────┤─ API Server 2 ─┤─── Database
       └─ API Server 3 ─┘
```
- Load balancer distributes requests
- Stateless API servers (easy to scale)
- Database connection pooling

3. **Database Optimization**
```sql
-- Partitioning by timestamp
CREATE TABLE events_2026_01 PARTITION OF events
FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

-- Read replicas for metrics queries
PRIMARY (writes) → REPLICAS (reads)
```

4. **Caching Layer (Redis)**
```typescript
// Cache metrics for 30 seconds
redis.set(`metrics:factory`, metrics, 'EX', 30);

// Serve from cache if available
const cached = await redis.get(`metrics:factory`);
if (cached) return JSON.parse(cached);
```

5. **Pre-computed Metrics**
```sql
-- Materialized view for common queries
CREATE MATERIALIZED VIEW worker_daily_metrics AS
SELECT 
  worker_id,
  DATE(timestamp) as date,
  SUM(active_time) as total_active,
  SUM(units) as total_units
FROM events
GROUP BY worker_id, DATE(timestamp);

-- Refresh every 5 minutes
REFRESH MATERIALIZED VIEW CONCURRENTLY worker_daily_metrics;
```

**Expected Performance**:
- Event ingestion: < 100ms
- Metrics API: < 500ms
- Dashboard load: < 2 seconds

#### **Multi-Site Scaling**

**Challenges**:
- Geographically distributed factories
- Network latency between sites
- Data sovereignty requirements
- Cross-site analytics

**Architecture**:

```
┌─────────────────────────────────────┐
│         Central Cloud               │
│  ┌─────────────────────────────┐   │
│  │  Aggregation Service         │   │
│  │  Cross-site Analytics        │   │
│  │  Global Dashboard            │   │
│  └─────────────────────────────┘   │
└──────────┬──────────────────────────┘
           │
    ┌──────┴──────┬──────────┬────────┐
    │             │          │        │
┌───▼───┐     ┌───▼───┐  ┌───▼───┐  ...
│Site A │     │Site B │  │Site C │
│DB+API │     │DB+API │  │DB+API │
└───────┘     └───────┘  └───────┘
```

**Solutions**:

1. **Regional Data Partitioning**
- Each site has local database
- Local processing and metrics
- Periodic sync to central database

2. **Site Identifier**
```typescript
// Add site_id to all tables
{
  "site_id": "factory_mumbai",
  "worker_id": "W1",
  ...
}
```

3. **Data Replication**
```sql
-- One-way replication: Site → Central
-- Keep local data on-site
-- Aggregate data centrally
```

4. **Multi-Tenancy Support**
```typescript
// Filter all queries by site_id
WHERE site_id = req.user.site_id

// Cross-site analytics
SELECT site_id, SUM(production)
FROM events
GROUP BY site_id;
```

5. **Edge Computing**
- Metrics computed locally at each site
- Only aggregated data sent to central
- Reduces bandwidth requirements

**Trade-offs**:
- ✅ Low latency for local operations
- ✅ Data sovereignty compliance
- ✅ Resilient to network issues
- ❌ Eventual consistency across sites
- ❌ More complex deployment

---

## 🔮 Future Enhancements

### Phase 2 Features
- [ ] Real-time WebSocket updates
- [ ] Advanced analytics and trends
- [ ] Predictive maintenance alerts
- [ ] Worker skill tracking
- [ ] Shift-based comparisons
- [ ] Mobile app (React Native)

### Phase 3 Features
- [ ] ML-based anomaly detection
- [ ] Automated reporting
- [ ] Integration with HR systems
- [ ] Energy consumption tracking
- [ ] Quality metrics correlation
- [ ] Voice-based alerts

---

## 📝 Assumptions & Trade-offs

### Assumptions
1. **Event Duration**: Time between consecutive events represents duration of current state
2. **Last Event**: Assumed 5-minute default duration for final event
3. **Shift Duration**: 8-hour shift (480 minutes) used for utilization calculations
4. **Absent Events**: Do not count toward active or idle time
5. **Product Counts**: Instantaneous events with negligible duration
6. **Single Assignment**: Each worker primarily uses one workstation

### Trade-offs
1. **Accuracy vs Latency**: Real-time metrics may have slight delays for accuracy
2. **Storage vs Performance**: Store all events (high storage) for accurate historical analysis
3. **Complexity vs Flexibility**: Flexible schema allows for future event types
4. **Consistency vs Availability**: Prioritize data consistency over immediate availability

---

## 🤝 Contributing

This is a technical assessment project. For the actual job submission, you would include:
```
Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request
```

---

## 📄 License

MIT License - See LICENSE file for details

---

## 👤 Author

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- BizTech Analytics for the technical assessment opportunity
- Anthropic for AI assistance in development
- Open-source community for amazing tools

---

**Built with ❤️ for BizTech Analytics Technical Assessment 2026**