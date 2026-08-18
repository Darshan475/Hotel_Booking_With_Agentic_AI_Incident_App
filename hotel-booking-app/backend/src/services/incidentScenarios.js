/**
 * Incident Simulation Scenarios
 * Controlled failure modes for testing Agentic AI incident response
 */

const { config } = require('../config');
const { telemetry } = require('./telemetry');
const { v4: uuidv4 } = require('uuid');

class IncidentScenarios {
  async checkAndTrigger(operation, context = {}) {
    if (!config.incidentEnabled || config.incidentScenario === 'none') {
      return;
    }

    // Random failure based on configured rate
    if (Math.random() > config.incidentFailureRate) {
      return;
    }

    const scenario = config.incidentScenario;
    const incident = {
      incident_id: `INC-${uuidv4().substring(0, 12)}`,
      timestamp: new Date().toISOString(),
      service: 'hotel-booking-api',
      operation,
      context,
    };

    switch (scenario) {
      case 'timeout':
        return this.simulateTimeout(incident);
      case 'failure':
        return this.simulateBookingFailure(incident);
      case 'high_latency':
        return this.simulateHighLatency(incident);
      case 'dynamodb_failure':
        return this.simulateDynamoDBFailure(incident);
      case 'duplicate_booking':
        return this.simulateDuplicateBooking(incident);
      case 'payment_failure':
        return this.simulatePaymentFailure(incident);
      case 'notification_failure':
        return this.simulateNotificationFailure(incident);
      default:
        return;
    }
  }

  async simulateTimeout(incident) {
    incident.incident_type = 'lambda_timeout';
    incident.severity = 'critical';
    incident.description = 'Lambda function timed out processing booking request';

    telemetry.recordEvent('incident_simulated', incident);

    // Simulate 35 second delay (exceeding Lambda's 30s timeout)
    await new Promise((resolve) => setTimeout(resolve, 35000));
    throw new Error('Lambda timeout simulated');
  }

  async simulateBookingFailure(incident) {
    incident.incident_type = 'booking_failure';
    incident.severity = 'high';
    incident.description = 'Booking creation failed unexpectedly';
    incident.context.error_code = 'BOOKING_FAILED';

    telemetry.recordEvent('incident_simulated', incident);
    throw new Error('Simulated booking failure');
  }

  async simulateHighLatency(incident) {
    incident.incident_type = 'high_latency';
    incident.severity = 'medium';
    incident.description = 'API response time exceeds threshold (>5s)';

    telemetry.recordEvent('incident_simulated', incident);

    // Simulate 8-10 second response time
    const delay = 8000 + Math.random() * 2000;
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  async simulateDynamoDBFailure(incident) {
    incident.incident_type = 'dynamodb_failure';
    incident.severity = 'critical';
    incident.description = 'DynamoDB write failed - service unavailable';
    incident.context.error_code = 'ServiceUnavailable';

    telemetry.recordEvent('incident_simulated', incident);
    throw new Error('DynamoDB service unavailable');
  }

  async simulateDuplicateBooking(incident) {
    incident.incident_type = 'duplicate_booking';
    incident.severity = 'high';
    incident.description = 'Duplicate booking detected for same guest and dates';
    incident.context.duplicate_booking_id = `BK-${uuidv4().substring(0, 8)}`;

    telemetry.recordEvent('incident_simulated', incident);
    throw new Error('Duplicate booking prevented');
  }

  async simulatePaymentFailure(incident) {
    incident.incident_type = 'payment_failure';
    incident.severity = 'critical';
    incident.description = 'Payment processing failed - gateway error';
    incident.context.payment_status = 'declined';

    telemetry.recordEvent('incident_simulated', incident);
    throw new Error('Payment declined');
  }

  async simulateNotificationFailure(incident) {
    incident.incident_type = 'notification_failure';
    incident.severity = 'medium';
    incident.description = 'Email notification failed to send';
    incident.context.notification_type = 'booking_confirmation';

    telemetry.recordEvent('incident_simulated', incident);
    // Don't throw - this is async and shouldn't block booking
  }
}

const incidentScenarios = new IncidentScenarios();

module.exports = { IncidentScenarios, incidentScenarios };
