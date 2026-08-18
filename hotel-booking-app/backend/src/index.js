/**
 * Main Express Application
 * Hotel Booking API - Production Ready
 */

const express = require('express');
const { config } = require('./config');
const { BookingService } = require('./services/bookingService');
const { telemetry } = require('./services/telemetry');
const { agenticAdapter } = require('./services/agenticAiAdapter');

const app = express();
const bookingService = new BookingService();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Request logging middleware
app.use((req, res, next) => {
  const span = telemetry.startSpan(`${req.method} ${req.path}`, {
    method: req.method,
    path: req.path,
  });
  res.on('finish', () => {
    span.end();
  });
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: config.app_name,
    version: config.app_version,
    environment: config.environment,
    timestamp: new Date().toISOString(),
  });
});

// Application config
app.get('/api/config', (req, res) => {
  res.json({
    app_name: config.app_name,
    app_version: config.app_version,
    environment: config.environment,
    otel_enabled: config.otelEnabled,
    datadog_enabled: config.datadogEnabled,
    agentic_ai_enabled: !!config.agenticAiBaseUrl,
    agentic_ai_protocol: config.agenticAiProtocol,
    incident_scenario: config.incidentScenario,
    incident_enabled: config.incidentEnabled,
  });
});

// Hotel search
app.get('/api/hotels', (req, res) => {
  try {
    const city = req.query.city || '';
    const checkIn = req.query.check_in || '';
    const checkOut = req.query.check_out || '';

    const hotels = bookingService.searchHotels(city, checkIn, checkOut);

    telemetry.recordMetric('hotels_searched', hotels.length, { city });

    res.json({
      results: hotels,
      count: hotels.length,
      city: city || 'all',
    });
  } catch (error) {
    telemetry.recordError('search_hotels_error', { error: error.message });
    res.status(500).json({ detail: error.message });
  }
});

// Get hotel details
app.get('/api/hotels/:hotelId', (req, res) => {
  try {
    const hotel = bookingService.hotels.find((h) => h.hotel_id === req.params.hotelId);
    if (!hotel) {
      return res.status(404).json({ detail: 'Hotel not found' });
    }
    res.json(hotel);
  } catch (error) {
    telemetry.recordError('get_hotel_error', { hotel_id: req.params.hotelId });
    res.status(500).json({ detail: error.message });
  }
});

// Create booking
app.post('/api/bookings', async (req, res) => {
  try {
    const booking = await bookingService.createBooking({
      hotelId: req.body.hotel_id,
      guestName: req.body.guest_name,
      nights: Number(req.body.nights || 1),
    });

    telemetry.recordEvent('booking_created', {
      booking_id: booking.booking_id,
      hotel_id: booking.hotel_id,
    });

    res.status(201).json(booking);
  } catch (error) {
    telemetry.recordError('create_booking_error', {
      hotel_id: req.body.hotel_id,
      error: error.message,
    });
    res.status(400).json({ detail: error.message });
  }
});

// Get booking
app.get('/api/bookings/:bookingId', (req, res) => {
  try {
    const booking = bookingService.getBooking(req.params.bookingId);
    if (!booking) {
      return res.status(404).json({ detail: 'Booking not found' });
    }
    res.json(booking);
  } catch (error) {
    telemetry.recordError('get_booking_error', { booking_id: req.params.bookingId });
    res.status(500).json({ detail: error.message });
  }
});

// Booking history
app.get('/api/bookings', (req, res) => {
  try {
    const guestName = req.query.guest_name || '';
    if (!guestName) {
      return res.status(400).json({ detail: 'guest_name query parameter required' });
    }

    const bookings = bookingService.getBookingHistory(guestName);

    res.json({
      bookings,
      count: bookings.length,
      guest_name: guestName,
    });
  } catch (error) {
    telemetry.recordError('get_booking_history_error', { error: error.message });
    res.status(500).json({ detail: error.message });
  }
});

// Trigger incident scenario (for testing)
app.post('/api/incidents/trigger', (req, res) => {
  const scenario = req.body.scenario || 'none';
  config.incidentScenario = scenario;

  telemetry.recordEvent('incident_scenario_triggered', {
    scenario,
    timestamp: new Date().toISOString(),
  });

  res.json({
    scenario,
    status: 'activated',
    message: `Incident scenario '${scenario}' activated for next operation`,
  });
});

// Agentic AI health check
app.get('/api/agentic-ai/health', async (req, res) => {
  try {
    const isHealthy = await agenticAdapter.healthCheck();
    res.json({
      agentic_ai_available: isHealthy,
      base_url: config.agenticAiBaseUrl,
      protocol: config.agenticAiProtocol,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    method: req.method,
  });
});

// Error handler
app.use((error, req, res, next) => {
  telemetry.recordError('unhandled_error', {
    path: req.path,
    error: error.message,
    stack: error.stack,
  });

  res.status(500).json({
    error: 'Internal Server Error',
    message: config.debug ? error.message : 'An error occurred',
  });
});

module.exports = { app, bookingService };
    res.status(500).json({ detail: error.message });
  }
});

app.get('/api/bookings/history', (req, res) => {
  const guestName = String(req.query.guest_name || 'Guest');
  res.json({ results: bookingService.getBookingHistory(guestName) });
});

if (require.main === module) {
  app.listen(config.port, () => {
    console.log(`Hotel booking backend running at http://localhost:${config.port}`);
  });
}

module.exports = { app };
