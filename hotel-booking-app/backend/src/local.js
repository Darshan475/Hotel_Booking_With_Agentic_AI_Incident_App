/**
 * Local Development Server
 * Runs the Express API locally for development
 */

const { app } = require('./index');
const { config } = require('./config');

const server = app.listen(config.port, config.host, () => {
  console.log(`
╔═══════════════════════════════════════╗
║   Hotel Booking API - Development     ║
╚═══════════════════════════════════════╝

✓ Server running at http://${config.host}:${config.port}
✓ Environment: ${config.environment}
✓ OpenTelemetry: ${config.otelEnabled ? 'Enabled' : 'Disabled'}
✓ Datadog: ${config.datadogEnabled ? 'Enabled' : 'Disabled'}
✓ Agentic AI: ${config.agenticAiBaseUrl}
✓ Incident Simulation: ${config.incidentEnabled ? 'Enabled' : 'Disabled'}
✓ Current Scenario: ${config.incidentScenario}

API Endpoints:
  GET    /health                - Health check
  GET    /api/config            - Configuration
  GET    /api/hotels            - Search hotels
  GET    /api/hotels/:id        - Hotel details
  POST   /api/bookings          - Create booking
  GET    /api/bookings/:id      - Get booking
  GET    /api/bookings          - Booking history
  POST   /api/incidents/trigger - Trigger incident scenario
  GET    /api/agentic-ai/health - Agentic AI status

Documentation: http://${config.host}:${config.port}/docs
  `);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${config.port} is already in use`);
  } else {
    console.error('Server error:', error);
  }
  process.exit(1);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

