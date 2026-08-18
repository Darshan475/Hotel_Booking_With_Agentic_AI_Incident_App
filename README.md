# Hotel Booking + Agentic AI Incident Platform

A comprehensive full-stack hotel booking application demonstrating production-grade architecture with integrated incident simulation and Agentic AI observability workflows.

## Repository Structure

```
Hotel_Booking_With_Agentic_AI_Incident_App/
├── agentic-ai-app/           # Existing Agentic AI platform (reference)
│   ├── backend/              # Python FastAPI + OpenTelemetry
│   └── frontend/             # React dashboard
│
├── hotel-booking-app/        # NEW: Production Hotel Booking System
│   ├── backend/              # Node.js Express + Lambda-ready
│   │   ├── src/
│   │   │   ├── config.js
│   │   │   ├── index.js
│   │   │   ├── handler.js
│   │   │   └── services/
│   │   │       ├── bookingService.js
│   │   │       ├── telemetry.js
│   │   │       ├── dynamodb.js
│   │   │       ├── agenticAiAdapter.js
│   │   │       └── incidentScenarios.js
│   │   ├── package.json
│   │   └── .env.example
│   │
│   └── frontend/             # React + Tailwind
│       ├── src/
│       │   └── App.jsx       # Dual UI: Booking + Operations
│       ├── package.json
│       └── vite.config.js
│
└── scripts/                  # DevOps & local development
```

## System Architecture

### Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│                   USER INTERFACES                           │
├──────────────────┬──────────────────┬──────────────────────┤
│ Customer Booking │ Operations Panel │ Agentic AI Dashboard │
└────────┬─────────┴────────┬─────────┴──────────┬───────────┘
         │                  │                    │
         │                  └────────┬───────────┘
         └─────────────────┬─────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │    Hotel Booking API (Lambda)       │
        │  - Hotel Search / Booking           │
        │  - Incident Simulation              │
        │  - OpenTelemetry Integration        │
        └──────────────────┬──────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │        AWS Services                 │
        ├──────────────────────────────────┤
        │ - Lambda (Serverless API)        │
        │ - DynamoDB (Persistence)         │
        │ - CloudWatch (Logging/Metrics)   │
        │ - EventBridge (Events/Routing)   │
        └──────────────────┬──────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │  Observability Stack                │
        ├──────────────────────────────────┤
        │ - OpenTelemetry (Abstraction)    │
        │ - Local Collector (Dev)          │
        │ - Datadog (Prod - Optional)      │
        └──────────────────┬──────────────────┘
                           │
        ┌──────────────────▼──────────────────┐
        │  Existing Agentic AI Application    │
        ├──────────────────────────────────┤
        │ - Incident Detection             │
        │ - Root Cause Analysis            │
        │ - Remediation Workflows          │
        │ - Team Notifications             │
        └──────────────────────────────────┘
```

## Quick Start

### Prerequisites
```bash
Node.js 18+
npm or yarn
Docker (optional, for DynamoDB)
```

### Hotel Booking Backend

```bash
cd hotel-booking-app/backend

# Install
npm install

# Configure
cp .env.example .env
# Edit .env as needed

# Run
npm run dev

# Server: http://localhost:4000
```

### Hotel Booking Frontend

```bash
cd hotel-booking-app/frontend

# Install
npm install

# Configure
echo "VITE_API_BASE_URL=http://localhost:4000" > .env.local

# Run
npm run dev

# App: http://localhost:5173
```

### Agentic AI (Reference)

```bash
# Backend
cd agentic-ai-app/backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001

# Frontend
cd agentic-ai-app/frontend
npm install
npm run dev
```

## Default Local URLs

| Service | URL |
|---------|-----|
| Hotel Booking (Frontend) | http://localhost:5173 |
| Hotel Booking (Backend) | http://localhost:4000 |
| Agentic AI (Frontend) | http://localhost:3001 |
| Agentic AI (Backend) | http://localhost:8001 |

## Key Features

### 🏨 Hotel Booking System
- Real-time hotel search
- Booking management
- Guest profiles
- Reservation history

### 📊 Operations Dashboard
- System health monitoring
- Incident simulation controls
- Real-time incident tracking
- Agentic AI integration status

### 🔍 Observability
- **OpenTelemetry** abstraction layer (vendor-agnostic)
- **Local telemetry** for development
- **Optional Datadog** integration for production
- **CloudWatch** native logging

### 🤖 Incident Simulation
Controlled failure scenarios for testing:
- Lambda timeouts
- Booking failures
- High latency
- DynamoDB failures
- Duplicate bookings
- Payment failures
- Notification failures

## API Endpoints

### Hotels
```
GET /api/hotels?city=New York         # Search
GET /api/hotels/{id}                  # Details
```

### Bookings
```
POST /api/bookings                    # Create
GET /api/bookings/{id}                # Retrieve
GET /api/bookings?guest_name=John     # History
```

### Observability
```
GET /api/config                       # Configuration
GET /api/agentic-ai/health            # AI status
POST /api/incidents/trigger           # Trigger scenario
```

## Environment Configuration

### Backend (.env)
```
PORT=4000
NODE_ENV=development
AWS_REGION=us-east-1
USE_LOCAL_DYNAMODB=true
OTEL_ENABLED=true
AGENTIC_AI_BASE_URL=http://localhost:8001
INCIDENT_ENABLED=true
INCIDENT_SCENARIO=none
```

### Frontend (.env.local)
```
VITE_API_BASE_URL=http://localhost:4000
VITE_OTEL_ENABLED=true
```

## Integration Architecture

### 1. Observability Layer
```
Application Code
       ↓
TelemetryProvider (Interface)
       ↓
    ┌──┴──┐
    ↓     ↓
  OTEL   Local
   ↓
Collector
   ↓
 ┌─┴────┐
 ↓      ↓
Local Datadog
```

### 2. Incident Flow
```
Hotel App triggers scenario
        ↓
Incident reported via OpenTelemetry
        ↓
CloudWatch logs/metrics
        ↓
Agentic AI receives event
        ↓
AI analyzes & generates recommendations
        ↓
HITL workflow for approval
        ↓
Remediation execution
        ↓
Verification
```

## Testing

### Manual Testing

1. **Booking Workflow**
   - Go to http://localhost:5173
   - Search for hotels by city
   - Create booking
   - Verify confirmation

2. **Incident Simulation**
   - Click "Operations & Incidents" tab
   - Select incident scenario
   - Click "Trigger Incident"
   - Observe in logs and Agentic AI

### API Testing

```bash
# Search hotels
curl http://localhost:4000/api/hotels?city=New%20York

# Create booking
curl -X POST http://localhost:4000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{"hotel_id":"H-1001","guest_name":"John","nights":2}'

# Trigger incident
curl -X POST http://localhost:4000/api/incidents/trigger \
  -H "Content-Type: application/json" \
  -d '{"scenario":"timeout"}'
```

## Deployment

### AWS Lambda

```bash
cd backend
npm install --production
zip -r dist.zip .
aws lambda update-function-code --function-name hotel-booking-api --zip-file fileb://dist.zip
```

### Frontend (Vercel/Netlify)

```bash
cd frontend
npm run build
# Deploy dist/ folder
```

## Architecture Decisions

| Decision | Why |
|----------|-----|
| **Node.js + Lambda** | Fast cold starts, JavaScript ecosystem |
| **DynamoDB** | Serverless, auto-scaling, managed |
| **OpenTelemetry** | Vendor-agnostic, future-proof |
| **Event-Driven** | Decoupled, scalable, supports multiple consumers |
| **React + Tailwind** | Modern UI, responsive design |

## Production Checklist

- [ ] AWS IAM roles configured
- [ ] Secrets Manager for credentials
- [ ] HTTPS enabled everywhere
- [ ] CORS configured properly
- [ ] Authentication implemented
- [ ] Datadog monitoring enabled
- [ ] CloudWatch alarms configured
- [ ] DynamoDB auto-scaling enabled
- [ ] Lambda concurrency limits set
- [ ] Circuit breakers implemented

## Documentation

- [Hotel App README](./hotel-booking-app/README.md)
- [Observability Guide](./docs/OBSERVABILITY.md)
- [Agentic AI Integration](./docs/AGENTIC_AI_INTEGRATION.md)
- [API Documentation](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## Contributing

1. Create feature branch
2. Make changes
3. Test locally
4. Submit PR

## License

MIT

---

**Production-grade hotel booking platform with built-in incident simulation and Agentic AI integration.**

## Required config for production

- AWS account and IAM credentials for DynamoDB and Lambda deployment
- OpenTelemetry collector endpoint
- Optional Datadog integration keys
- OpenAI or model provider API key for agentic intelligence
- Optional LangChain / LangGraph environment values

## Notes

- Datadog is optional and off by default.
- OpenTelemetry remains the app-level abstraction layer.
- Local dev defaults are safe and do not require real cloud credentials.
