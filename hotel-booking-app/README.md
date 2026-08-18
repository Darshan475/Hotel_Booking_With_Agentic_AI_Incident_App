# Hotel Booking with Agentic AI Incident Platform

A **production-grade full-stack hotel booking application** with integrated incident simulation and Agentic AI observability.

## Architecture

```
Next.js Frontend          Node.js Lambda Backend       DynamoDB
   ↓                            ↓                         ↓
(Customer Booking)     (API Gateway + Lambda)     (Persistent Data)
(Ops Dashboard)              ↓
(Incident Trigger)      OpenTelemetry
                              ↓
                    CloudWatch Logs & Metrics
                              ↓
                    Existing Agentic AI App
                    (Incident Analysis & Response)
```

## Features

### 🏨 Hotel Booking
- **Hotel Search**: Find hotels by city with real-time availability
- **Booking Management**: Create, view, and manage bookings
- **Guest Experience**: Clean, responsive UI with booking confirmation

### 📊 Operations & Incidents
- **Incident Dashboard**: View triggered incidents and current state
- **Incident Simulation**: Controlled failure scenarios for testing
  - Lambda Timeouts
  - Booking Failures
  - High Latency
  - DynamoDB Failures
  - Duplicate Bookings
  - Payment Failures
  - Notification Failures

### 🔍 Observability
- **OpenTelemetry**: Built-in telemetry without vendor lock-in
- **Optional Datadog**: Connect Datadog later without code changes
- **Local Development**: Works offline with local telemetry logging
- **Metrics & Traces**: Automatic span collection and metric recording

### 🤖 Agentic AI Integration
- **Clean Boundary**: Adapter pattern separates hotel app from Agentic AI
- **Incident Reporting**: Automatic incident reporting to Agentic AI
- **Configurable Protocol**: REST, SSE, or WebSocket support
- **Health Checking**: Monitor Agentic AI availability

## Local Development

### Prerequisites
- Node.js 18+
- Docker (for DynamoDB Local)
- npm or yarn

### Backend Setup

```bash
cd hotel-booking-app/backend

# Copy environment template
cp .env.example .env

# Install dependencies
npm install

# Start local DynamoDB (optional)
docker run -p 8000:8000 amazon/dynamodb-local

# Run development server
npm run dev
```

Backend runs on `http://localhost:4000`

### Frontend Setup

```bash
cd hotel-booking-app/frontend

# Install dependencies
npm install

# Create .env.local
echo "VITE_API_BASE_URL=http://localhost:4000" > .env.local

# Run dev server
npm run dev
```

Frontend runs on `http://localhost:5173`

## Environment Configuration

### Backend (.env)

```env
# Server
PORT=4000
NODE_ENV=development

# AWS
AWS_REGION=us-east-1
USE_LOCAL_DYNAMODB=true
LOCAL_DYNAMODB_ENDPOINT=http://localhost:8000

# OpenTelemetry
OTEL_ENABLED=true
OTEL_EXPORTER_ENDPOINT=http://localhost:4317

# Agentic AI
AGENTIC_AI_BASE_URL=http://localhost:8001
AGENTIC_AI_API_KEY=
AGENTIC_AI_PROTOCOL=rest

# Incident Simulation
INCIDENT_ENABLED=true
INCIDENT_SCENARIO=none
```

### Frontend (.env.local)

```env
VITE_API_BASE_URL=http://localhost:4000
VITE_OTEL_ENABLED=true
```

## API Endpoints

### Hotels
- `GET /api/hotels?city=New York` - Search hotels
- `GET /api/hotels/{id}` - Get hotel details

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/{id}` - Get booking details
- `GET /api/bookings?guest_name=John` - List bookings

### Observability
- `GET /api/config` - Application configuration
- `GET /api/agentic-ai/health` - Agentic AI connection status
- `POST /api/incidents/trigger` - Trigger incident scenario

### Health
- `GET /health` - Service health check

## Incident Scenarios

Trigger controlled failures for testing Agentic AI:

```bash
# Trigger Lambda timeout
curl -X POST http://localhost:4000/api/incidents/trigger \
  -H "Content-Type: application/json" \
  -d '{"scenario": "timeout"}'

# Trigger booking failure
curl -X POST http://localhost:4000/api/incidents/trigger \
  -H "Content-Type: application/json" \
  -d '{"scenario": "failure"}'
```

Supported scenarios:
- `none` - No incident
- `timeout` - Lambda function timeout (35s delay)
- `failure` - Generic booking failure
- `high_latency` - Response time 5-10 seconds
- `dynamodb_failure` - DynamoDB service unavailable
- `duplicate_booking` - Duplicate booking detection
- `payment_failure` - Payment gateway error
- `notification_failure` - Email notification failure

## Observability Architecture

The application uses **OpenTelemetry** as the observability abstraction layer:

```
Application Code
        ↓
  TelemetryProvider (Interface)
        ↓
 OpenTelemetryProvider
        ↓
  OTLP Exporter
        ↓
   ┌─────┴─────┐
   ↓           ↓
 Jaeger    CloudWatch
   
Optional: Datadog Agent
```

This design allows:
- ✅ Work offline with local telemetry
- ✅ Connect to OpenTelemetry Collector
- ✅ Add Datadog without code changes
- ✅ Switch backends by configuration
- ✅ No vendor lock-in

## Integration with Agentic AI

The application communicates with the **existing Agentic AI application** through:

1. **Incident Reporting**: Hotel API reports incidents to Agentic AI
2. **CloudWatch Integration**: Events flow through CloudWatch and EventBridge
3. **Incident Analysis**: Agentic AI analyzes logs, metrics, and traces
4. **Recommendations**: Receives remediation recommendations
5. **Automation**: Executes approved actions

See [Agentic AI Integration](./docs/agentic-ai-integration.md) for details.

## Deployment

### AWS Lambda

```bash
cd backend
npm install --production
zip -r dist.zip .
aws lambda update-function-code \
  --function-name hotel-booking-api \
  --zip-file fileb://dist.zip
```

### Frontend (Vercel/Netlify)

```bash
cd frontend
npm run build
# Deploy 'dist' directory
```

## Architecture Decisions

### Why Node.js + Lambda?
- Lightweight, fast cold starts
- JavaScript/TypeScript for both frontend and backend
- Easy DynamoDB integration
- Natural fit for API Gateway

### Why Not Python/FastAPI?
- Already have Python Agentic AI app
- Reduce stack complexity
- JavaScript ecosystemfor consistency

### Why OpenTelemetry?
- Vendor-agnostic standard
- Works offline during development
- Easy to add Datadog later
- Future-proof investment

### Why Event-Driven Architecture?
- Decouples hotel app from incident processing
- Scales independently
- Naturally supports multiple consumers (Agentic AI, dashboards, etc.)

## Project Structure

```
hotel-booking-app/
├── backend/
│   ├── src/
│   │   ├── config.js           # Configuration
│   │   ├── index.js            # Express app
│   │   ├── local.js            # Dev server
│   │   ├── handler.js          # Lambda handler
│   │   └── services/
│   │       ├── bookingService.js
│   │       ├── telemetry.js
│   │       ├── dynamodb.js
│   │       ├── agenticAiAdapter.js
│   │       └── incidentScenarios.js
│   ├── package.json
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Main component with tabs
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── .env.local
└── README.md
```

## Contributing

1. Create a feature branch
2. Make your changes
3. Test locally
4. Submit a PR

## License

MIT

## Support

For issues or questions:
1. Check the [Architecture Documentation](./docs/)
2. Review [Agentic AI Integration Guide](./docs/agentic-ai-integration.md)
3. Open an issue on GitHub

---

**Built for production. Designed for incidents. Ready for Agentic AI.**
