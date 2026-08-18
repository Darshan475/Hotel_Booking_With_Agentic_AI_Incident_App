/**
 * Hotel Booking Service
 * Core business logic for hotel search and booking operations
 */

const { telemetry } = require('./telemetry');
const { incidentScenarios } = require('./incidentScenarios');
const { v4: uuidv4 } = require('uuid');

class BookingService {
  constructor() {
    this.hotels = [
      {
        hotel_id: 'H-1001',
        name: 'Azure Bay Suites',
        city: 'New York',
        description: 'Luxury waterfront hotel in Manhattan',
        rating: 4.9,
        price_per_night: 240,
        currency: 'USD',
        available_rooms: 5,
        image_url: 'https://example.com/azure-bay.jpg'
      },
      {
        hotel_id: 'H-1002',
        name: 'Metro Luxe',
        city: 'New York',
        description: 'Modern boutique hotel in Midtown',
        rating: 4.7,
        price_per_night: 195,
        currency: 'USD',
        available_rooms: 8,
        image_url: 'https://example.com/metro-luxe.jpg'
      },
      {
        hotel_id: 'H-2001',
        name: 'Sunset Palm',
        city: 'Miami',
        description: 'Beachfront resort in South Beach',
        rating: 4.8,
        price_per_night: 285,
        currency: 'USD',
        available_rooms: 4,
        image_url: 'https://example.com/sunset-palm.jpg'
      },
      {
        hotel_id: 'H-3001',
        name: 'Alpine Heights',
        city: 'Seattle',
        description: 'Mountain view hotel with spa',
        rating: 4.6,
        price_per_night: 210,
        currency: 'USD',
        available_rooms: 7,
        image_url: 'https://example.com/alpine-heights.jpg'
      }
    ];
    this.bookings = {};
  }

  searchHotels(city, checkIn, checkOut) {
    const span = telemetry.startSpan('search_hotels', { city, checkIn, checkOut });

    try {
      const normalized = (city || '').trim().toLowerCase();
      const results =
        !normalized
          ? this.hotels
          : this.hotels.filter((hotel) => hotel.city.toLowerCase().includes(normalized));

      telemetry.recordMetric('hotel_search', results.length, { city });
      span.end();
      return results;
    } catch (error) {
      telemetry.recordError('search_hotels_failed', { city, error: error.message });
      span.end();
      throw error;
    }
  }

  async createBooking({ hotelId, guestName, nights = 1 }) {
    const span = telemetry.startSpan('create_booking', { hotelId, guestName, nights });

    try {
      // Check for incident scenarios
      await incidentScenarios.checkAndTrigger('create_booking', {
        hotel_id: hotelId,
        guest_name: guestName,
        nights,
      });

      const bookingId = `BK-${uuidv4().substring(0, 12)}`;
      const hotel = this.hotels.find((h) => h.hotel_id === hotelId);

      if (!hotel) {
        throw new Error(`Hotel ${hotelId} not found`);
      }

      const totalAmount = hotel.price_per_night * nights;

      const booking = {
        booking_id: bookingId,
        hotel_id: hotelId,
        guest_name: guestName,
        nights,
        status: 'confirmed',
        total_amount: totalAmount,
        currency: hotel.currency,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      this.bookings[bookingId] = booking;

      telemetry.recordMetric('booking_created', 1.0, {
        hotel_id: hotelId,
        status: 'success',
      });

      span.end();
      return booking;
    } catch (error) {
      telemetry.recordError('create_booking_failed', {
        hotel_id: hotelId,
        guest_name: guestName,
        error: error.message,
      });
      span.end();
      throw error;
    }
  }

  getBookingHistory(guestName) {
    const span = telemetry.startSpan('get_booking_history', { guestName });

    try {
      const bookings = Object.values(this.bookings).filter(
        (b) => b.guest_name.toLowerCase() === guestName.toLowerCase()
      );

      telemetry.recordMetric('booking_history_retrieved', bookings.length, { guest_name: guestName });
      span.end();
      return bookings;
    } catch (error) {
      telemetry.recordError('get_booking_history_failed', {
        guest_name: guestName,
        error: error.message,
      });
      span.end();
      throw error;
    }
  }

  getBooking(bookingId) {
    return this.bookings[bookingId] || null;
  }
}

module.exports = { BookingService };
