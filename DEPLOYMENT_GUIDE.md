# 🚀 Complete Deployment Guide

This guide will walk you through deploying the Worker Productivity Dashboard from scratch.

---

## 📋 Prerequisites Checklist

Before you begin, ensure you have:

- [ ] **Git** installed
- [ ] **Docker Desktop** installed (for Mac/Windows) OR Docker + Docker Compose (for Linux)
- [ ] **GitHub account** (for hosting repository)
- [ ] **Code editor** (VS Code recommended)
- [ ] **Terminal/Command Prompt** access

---

## 🏁 Step 1: Project Setup

### 1.1 Create GitHub Repository

```bash
# Navigate to GitHub and create a new repository named:
# worker-productivity-dashboard
```

### 1.2 Clone Your Repository

```bash
git clone https://github.com/YOUR_USERNAME/worker-productivity-dashboard.git
cd worker-productivity-dashboard
```

### 1.3 Copy All Project Files

Copy all the files we created into your repository folder:
- Backend files → `backend/` folder
- Frontend files → `frontend/` folder
- `docker-compose.yml`
- `README.md`
- `.dockerignore`

---

## 🐳 Step 2: Deploy with Docker (Easiest Method)

### 2.1 Verify Docker Installation

```bash
docker --version
docker-compose --version
```

### 2.2 Build and Start Services

```bash
# From project root directory
docker-compose up --build
```

This will:
1. ✅ Build backend Docker image
2. ✅ Build frontend Docker image
3. ✅ Start PostgreSQL database
4. ✅ Run database migrations
5. ✅ Seed database with dummy data
6. ✅ Start backend API on port 5000
7. ✅ Start frontend on port 3000

### 2.3 Verify Deployment

Open your browser:
- **Dashboard**: http://localhost:3000
- **API Health**: http://localhost:5000/api/health
- **API Docs**: http://localhost:5000/

You should see the dashboard with 6 workers and 6 workstations!

### 2.4 Stop Services

```bash
# Press Ctrl+C in terminal, then:
docker-compose down

# To remove volumes (data) as well:
docker-compose down -v
```

---

## 💻 Step 3: Local Development Setup (Alternative)

If you want to run without Docker for development:

### 3.1 Setup PostgreSQL

**Option A: Docker (easier)**
```bash
docker run --name productivity-postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=productivity_db \
  -p 5432:5432 \
  -d postgres:15
```

**Option B: Local Installation**
- Install PostgreSQL from https://www.postgresql.org/download/
- Create database: `productivity_db`

### 3.2 Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Configure environment
# Edit .env file with your database URL

# Setup database
npm run prisma:generate
npm run prisma:migrate

# Seed data
npm run prisma:seed

# Start backend
npm run dev
```

Backend will run on: http://localhost:5000

### 3.3 Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm run dev
```

Frontend will run on: http://localhost:3000

---

## ☁️ Step 4: Deploy to Cloud (Production)

### Option A: Deploy to Render.com (Free Tier)

#### 4.1 Setup Database

1. Go to https://render.com/
2. Create account and new PostgreSQL database
3. Copy the **Internal Database URL**

#### 4.2 Deploy Backend

1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Configure:
   - **Name**: `productivity-backend`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install && npx prisma generate && npm run build`
   - **Start Command**: `npx prisma migrate deploy && npx prisma db seed && npm start`
   - **Environment Variables**:
     - `DATABASE_URL`: [Your database URL]
     - `NODE_ENV`: `production`

#### 4.3 Deploy Frontend

1. Click "New +" → "Static Site"
2. Connect your GitHub repository
3. Configure:
   - **Name**: `productivity-frontend`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
   - **Environment Variables**:
     - `VITE_API_URL`: `https://productivity-backend.onrender.com/api`

### Option B: Deploy to Railway.app

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Deploy
railway up
```

### Option C: Deploy to Heroku

```bash
# Install Heroku CLI
# ... follow Heroku deployment steps
```

---

## 🧪 Step 5: Testing the Deployment

### 5.1 Test API Endpoints

```bash
# Health check
curl http://localhost:5000/api/health

# Get factory metrics
curl http://localhost:5000/api/metrics/factory

# Get workers
curl http://localhost:5000/api/workers

# Ingest test event
curl -X POST http://localhost:5000/api/events/ingest \
  -H "Content-Type: application/json" \
  -d '{
    "timestamp": "2026-01-27T15:30:00Z",
    "worker_id": "W1",
    "workstation_id": "S1",
    "event_type": "working",
    "confidence": 0.96,
    "count": 1
  }'
```

### 5.2 Test Dashboard Features

1. ✅ Factory overview cards display correctly
2. ✅ Workers table is sortable
3. ✅ Workstations show color-coded status
4. ✅ Recent events feed updates
5. ✅ Auto-refresh toggle works
6. ✅ Manual refresh button works

---

## 📊 Step 6: Add More Test Data

### 6.1 Use Prisma Studio

```bash
cd backend
npm run prisma:studio
```

Opens http://localhost:5555 where you can:
- View all data
- Add new workers/workstations
- Insert test events

### 6.2 Use API to Generate Events

```bash
# Bash script to generate random events
for i in {1..100}; do
  curl -X POST http://localhost:5000/api/events/ingest \
    -H "Content-Type: application/json" \
    -d "{
      \"timestamp\": \"$(date -u +"%Y-%m-%dT%H:%M:%SZ")\",
      \"worker_id\": \"W$((1 + RANDOM % 6))\",
      \"workstation_id\": \"S$((1 + RANDOM % 6))\",
      \"event_type\": \"working\",
      \"confidence\": 0.$((80 + RANDOM % 20)),
      \"count\": 1
    }"
  sleep 0.1
done
```

---

## 🔧 Step 7: Customization

### 7.1 Change Number of Workers/Stations

Edit `backend/src/seed.ts`:
```typescript
// Add more workers
prisma.worker.create({
  data: {
    workerId: 'W7',
    name: 'New Worker',
    department: 'Assembly',
    shift: 'Night',
  },
}),
```

Then re-seed:
```bash
npm run prisma:seed
```

### 7.2 Change Colors/Branding

Edit `frontend/tailwind.config.js`:
```javascript
colors: {
  primary: {
    500: '#your-color',
    600: '#your-darker-color',
  }
}
```

### 7.3 Add Custom Metrics

Edit `backend/src/services/metricsService.ts` to add new calculations.

---

## 🐛 Troubleshooting

### Issue: Docker containers won't start

```bash
# Check logs
docker-compose logs

# Restart services
docker-compose restart

# Remove everything and start fresh
docker-compose down -v
docker-compose up --build
```

### Issue: Database connection error

```bash
# Check if PostgreSQL is running
docker ps

# Check database URL
cat backend/.env

# Test connection
docker exec -it productivity-postgres psql -U postgres -d productivity_db
```

### Issue: Frontend can't connect to backend

1. Check CORS settings in `backend/src/server.ts`
2. Verify API URL in `frontend/.env`
3. Check browser console for errors

### Issue: Port already in use

```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 [PID]

# Or change port in .env file
```

---

## 📈 Monitoring & Maintenance

### Check Application Health

```bash
# Backend health
curl http://localhost:5000/api/health

# Database connection
docker exec -it productivity-postgres pg_isready

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Database Backup

```bash
# Backup database
docker exec productivity-postgres pg_dump -U postgres productivity_db > backup.sql

# Restore database
docker exec -i productivity-postgres psql -U postgres productivity_db < backup.sql
```

### Update Application

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose up --build
```

---

## 🎯 Submission Checklist

Before submitting your assessment:

- [ ] GitHub repository is public
- [ ] README.md is complete and clear
- [ ] All code is well-commented
- [ ] Docker deployment works (`docker-compose up`)
- [ ] Dashboard loads with data
- [ ] All 6 workers show metrics
- [ ] All 6 workstations show status
- [ ] API endpoints respond correctly
- [ ] Recent events feed works
- [ ] No console errors in browser
- [ ] Repository has meaningful commit history
- [ ] Optional: Deploy to cloud and share live link

---

## 📝 Submission Format

### GitHub Repository Structure
```
worker-productivity-dashboard/
├── backend/
│   ├── src/
│   ├── prisma/
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── README.md
├── DEPLOYMENT_GUIDE.md
└── .gitignore
```

### Google Form Submission
1. **GitHub Repository Link**: https://github.com/YOUR_USERNAME/worker-productivity-dashboard
2. **Live Application Link** (if deployed): https://your-app.onrender.com
3. **Demo Video** (optional): Brief walkthrough showing functionality

---

## 🎊 You're Done!

Congratulations! You've successfully built and deployed a production-ready Worker Productivity Dashboard. This assessment demonstrates:

✅ Full-stack development skills
✅ Database design expertise
✅ API development proficiency
✅ Modern frontend development
✅ Docker containerization
✅ System design thinking
✅ Production deployment capability

**Good luck with your assessment! 🚀**

---

Need help? Check the main README.md or reach out to your contact at BizTech Analytics.