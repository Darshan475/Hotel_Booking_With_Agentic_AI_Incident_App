/**
 * Observability and Telemetry Layer
 * Abstracts OpenTelemetry to keep business logic decoupled from telemetry backend
 */

const { config } = require('../config');

class TelemetryProvider {
  recordMetric(name, value, labels = {}) {
    if (config.otelEnabled) {
      console.log(`[METRIC] ${name}=${value}`, labels);
    }
  }

  recordEvent(eventName, eventData = {}) {
    console.log(`[EVENT] ${eventName}`, eventData);
  }

  recordError(errorName, errorData = {}) {
    console.error(`[ERROR] ${errorName}`, errorData);
  }

  startSpan(spanName, attributes = {}) {
    const startTime = Date.now();
    return {
      end: () => {
        const duration = Date.now() - startTime;
        console.log(`[SPAN] ${spanName} took ${duration}ms`, attributes);
      }
    };
  }
}

const telemetry = new TelemetryProvider();

module.exports = { telemetry, TelemetryProvider };
