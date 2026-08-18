/**
 * Agentic AI Integration Adapter
 * Clean boundary for communicating with existing Agentic AI application
 */

const axios = require('axios');
const { config } = require('../config');
const { telemetry } = require('./telemetry');

class AgenticAIAdapter {
  constructor() {
    this.baseUrl = config.agenticAiBaseUrl;
    this.apiKey = config.agenticAiApiKey;
    this.protocol = config.agenticAiProtocol;
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: this._buildHeaders(),
    });
  }

  _buildHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'User-Agent': 'HotelBookingAPI/1.0',
    };
    if (this.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  async reportIncident(incident) {
    try {
      const response = await this.client.post('/api/incidents/report', {
        incident_id: incident.incident_id,
        timestamp: incident.timestamp,
        incident_type: incident.incident_type,
        service: 'hotel-booking-api',
        severity: incident.severity,
        description: incident.description,
        context: incident.context || {},
      });

      telemetry.recordEvent('incident_reported_to_agentic_ai', {
        incident_id: incident.incident_id,
        agentic_incident_id: response.data.incident_id,
      });

      return response.data;
    } catch (error) {
      telemetry.recordError('agentic_ai_report_failed', {
        incident_id: incident.incident_id,
        error: error.message,
      });
      console.error('Failed to report incident to Agentic AI:', error.message);
      return null;
    }
  }

  async healthCheck() {
    try {
      const response = await this.client.get('/health');
      return response.status === 200;
    } catch (error) {
      return false;
    }
  }

  async getIncidentStatus(incidentId) {
    try {
      const response = await this.client.get(`/api/incidents/${incidentId}`);
      return response.data;
    } catch (error) {
      return null;
    }
  }
}

const agenticAdapter = new AgenticAIAdapter();

module.exports = { AgenticAIAdapter, agenticAdapter };
