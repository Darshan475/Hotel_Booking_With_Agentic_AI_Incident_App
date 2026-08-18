require('dotenv').config();

const config = {
  // App
  app_name: 'Hotel Booking API',
  app_version: '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  debug: process.env.DEBUG === 'true',
  
  // Server
  port: Number(process.env.PORT || 4000),
  host: process.env.HOST || '0.0.0.0',
  
  // AWS
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  awsAccountId: process.env.AWS_ACCOUNT_ID || '',
  
  // DynamoDB
  dynamoTablePrefix: process.env.DYNAMODB_TABLE_PREFIX || 'hotel_booking',
  useLocalDynamo: String(process.env.USE_LOCAL_DYNAMODB || 'true').toLowerCase() === 'true',
  localDynamoEndpoint: process.env.LOCAL_DYNAMODB_ENDPOINT || 'http://localhost:8000',
  
  // OpenTelemetry & Observability
  otelEnabled: String(process.env.OTEL_ENABLED || 'true').toLowerCase() === 'true',
  otelExporterEndpoint: process.env.OTEL_EXPORTER_ENDPOINT || 'http://localhost:4317',
  otelServiceName: process.env.OTEL_SERVICE_NAME || 'hotel-booking-api',
  
  // Datadog (Optional)
  datadogEnabled: String(process.env.DATADOG_ENABLED || 'false').toLowerCase() === 'true',
  datadogApiKey: process.env.DATADOG_API_KEY || '',
  datadogSite: process.env.DATADOG_SITE || 'datadoghq.com',
  
  // Agentic AI Integration
  agenticAiBaseUrl: process.env.AGENTIC_AI_BASE_URL || 'http://localhost:8001',
  agenticAiApiKey: process.env.AGENTIC_AI_API_KEY || '',
  agenticAiProtocol: process.env.AGENTIC_AI_PROTOCOL || 'rest',
  
  // Incident Simulation
  incidentScenario: process.env.INCIDENT_SCENARIO || 'none',
  incidentEnabled: String(process.env.INCIDENT_ENABLED || 'true').toLowerCase() === 'true',
  incidentFailureRate: Number(process.env.INCIDENT_FAILURE_RATE || 0),
  
  // CloudWatch & EventBridge
  cloudwatchNamespace: 'HotelBookingAPI',
  eventbridgeDetailType: 'HotelBooking.Incident',
  eventbridgeBusName: process.env.EVENTBRIDGE_BUS_NAME || 'default',
};

module.exports = { config };
