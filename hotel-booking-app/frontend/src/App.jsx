import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  Wifi,
  AlertTriangle,
  Zap,
  Clock,
  CheckCircle,
  XCircle,
} from 'lucide-react';

const demoHotels = [
  {
    hotel_id: 'H-1001',
    name: 'Azure Bay Suites',
    city: 'New York',
    rating: 4.9,
    price_per_night: 240,
    currency: 'USD',
    available_rooms: 5,
    tag: 'Ocean view'
  },
  {
    hotel_id: 'H-1002',
    name: 'Metro Luxe',
    city: 'New York',
    rating: 4.7,
    price_per_night: 195,
    currency: 'USD',
    available_rooms: 8,
    tag: 'Business stay'
  },
  {
    hotel_id: 'H-2001',
    name: 'Sunset Palm',
    city: 'Miami',
    rating: 4.8,
    price_per_night: 285,
    currency: 'USD',
    available_rooms: 4,
    tag: 'Pool access'
  }
];

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

export default function App() {
  const [tab, setTab] = useState('booking'); // booking, operations
  const [city, setCity] = useState('New York');
  const [checkIn, setCheckIn] = useState('2026-09-01');
  const [checkOut, setCheckOut] = useState('2026-09-03');
  const [hotels, setHotels] = useState([]);
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [guestName, setGuestName] = useState('Ava Thompson');
  const [nights, setNights] = useState(2);
  const [bookingId, setBookingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Operations dashboard state
  const [incidentScenario, setIncidentScenario] = useState('none');
  const [agenticAiHealth, setAgenticAiHealth] = useState(null);
  const [apiConfig, setApiConfig] = useState(null);
  const [incidents, setIncidents] = useState([]);

  const total = useMemo(
    () => (selectedHotel ? selectedHotel.price_per_night * nights : 0),
    [selectedHotel, nights]
  );

  // Load hotels
  const loadHotels = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `${API_BASE}/api/hotels?city=${encodeURIComponent(city)}&check_in=${checkIn}&check_out=${checkOut}`
      );
      const data = await response.json();
      if (response.ok && data.results?.length) {
        setHotels(data.results);
        setSelectedHotel(data.results[0]);
      } else {
        setError('No hotels found');
      }
    } catch (err) {
      setError('API unavailable - ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load API config and health
  const loadConfig = async () => {
    try {
      const [configRes, healthRes] = await Promise.all([
        fetch(`${API_BASE}/api/config`),
        fetch(`${API_BASE}/api/agentic-ai/health`),
      ]);

      if (configRes.ok) {
        setApiConfig(await configRes.json());
      }
      if (healthRes.ok) {
        setAgenticAiHealth(await healthRes.json());
      }
    } catch (err) {
      console.error('Error loading config:', err);
    }
  };

  useEffect(() => {
    loadHotels();
    loadConfig();
  }, []);

  // Create booking
  const submitBooking = async (event) => {
    event.preventDefault();
    if (!selectedHotel) return;

    try {
      const response = await fetch(`${API_BASE}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotel_id: selectedHotel.hotel_id,
          guest_name: guestName,
          nights,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Booking failed');
      }

      setBookingId(data.booking_id || 'BK-READY');
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to confirm booking');
    }
  };

  // Trigger incident
  const triggerIncident = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/incidents/trigger`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: incidentScenario }),
      });

      if (!response.ok) {
        throw new Error('Failed to trigger incident');
      }

      const newIncident = {
        id: `INC-${Date.now()}`,
        scenario: incidentScenario,
        timestamp: new Date().toISOString(),
        status: 'triggered',
      };
      setIncidents([newIncident, ...incidents]);
      setError('');
    } catch (err) {
      setError('Incident trigger failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Sparkles className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-slate-900">Hotel Booking</h1>
            </div>
            <div className="text-right text-sm text-slate-600">
              <p>v1.0.0</p>
              <p className="font-mono">{apiConfig?.environment || 'dev'}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-8">
            <button
              onClick={() => setTab('booking')}
              className={`px-4 py-4 border-b-2 font-semibold transition ${
                tab === 'booking'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="inline w-5 h-5 mr-2" />
              Book a Hotel
            </button>
            <button
              onClick={() => setTab('operations')}
              className={`px-4 py-4 border-b-2 font-semibold transition ${
                tab === 'operations'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="inline w-5 h-5 mr-2" />
              Operations & Incidents
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {tab === 'booking' ? (
          // Booking Tab
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Search & Selection */}
            <div className="lg:col-span-2 space-y-6">
              {/* Search Form */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4 text-slate-900">Find Your Perfect Stay</h2>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        <MapPin className="inline w-4 h-4 mr-1" />
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., New York"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        <CalendarDays className="inline w-4 h-4 mr-1" />
                        Check-in
                      </label>
                      <input
                        type="date"
                        value={checkIn}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        <CalendarDays className="inline w-4 h-4 mr-1" />
                        Check-out
                      </label>
                      <input
                        type="date"
                        value={checkOut}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <button
                    onClick={loadHotels}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
                  >
                    <Search className="w-5 h-5" />
                    {loading ? 'Searching...' : 'Search Hotels'}
                  </button>
                </div>

                {error && tab === 'booking' && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                    {error}
                  </div>
                )}
              </div>

              {/* Hotel Results */}
              <div className="space-y-3">
                {hotels.length > 0 ? (
                  hotels.map((hotel) => (
                    <div
                      key={hotel.hotel_id}
                      onClick={() => setSelectedHotel(hotel)}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition ${
                        selectedHotel?.hotel_id === hotel.hotel_id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-lg text-slate-900">{hotel.name}</h3>
                          <p className="text-sm text-slate-600">{hotel.city}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-yellow-500">
                            <Star className="w-4 h-4 fill-current" />
                            <span className="font-semibold">{hotel.rating}</span>
                          </div>
                          <p className="text-lg font-bold text-blue-600">
                            ${hotel.price_per_night}
                            <span className="text-xs text-slate-600">/night</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    No hotels found. Try searching.
                  </div>
                )}
              </div>
            </div>

            {/* Booking Summary */}
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                <h3 className="text-xl font-bold mb-4 text-slate-900">Booking Summary</h3>

                {selectedHotel && (
                  <>
                    <div className="space-y-3 mb-4 pb-4 border-b border-slate-200">
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Hotel:</span>
                        <span className="font-semibold">{selectedHotel.name}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Check-in:</span>
                        <span className="font-semibold">{checkIn}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Check-out:</span>
                        <span className="font-semibold">{checkOut}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Nights:</span>
                        <span className="font-semibold">{nights}</span>
                      </div>
                      <div className="flex justify-between text-lg font-bold text-blue-600 pt-2">
                        <span>Total:</span>
                        <span>${total}</span>
                      </div>
                    </div>

                    <form onSubmit={submitBooking} className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">
                          Guest Name
                        </label>
                        <input
                          type="text"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition"
                      >
                        <CheckCircle className="inline w-5 h-5 mr-2" />
                        Complete Booking
                      </button>
                    </form>

                    {bookingId && (
                      <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-slate-600">Booking Confirmed!</p>
                        <p className="font-mono font-bold text-green-700">{bookingId}</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ) : (
          // Operations Tab
          <div className="space-y-6">
            {/* System Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-slate-600">API Status</p>
                <p className="text-2xl font-bold text-green-600">Healthy</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                  <Wifi className="w-4 h-4 text-green-500" />
                  Running
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-slate-600">Agentic AI</p>
                <p className={`text-2xl font-bold ${agenticAiHealth?.agentic_ai_available ? 'text-green-600' : 'text-red-600'}`}>
                  {agenticAiHealth?.agentic_ai_available ? 'Connected' : 'Offline'}
                </p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                  <Zap className="w-4 h-4" />
                  {agenticAiHealth?.protocol || 'N/A'}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-slate-600">Environment</p>
                <p className="text-2xl font-bold text-blue-600 uppercase">{apiConfig?.environment || 'dev'}</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                  <Clock className="w-4 h-4" />
                  v{apiConfig?.app_version || '1.0.0'}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-slate-600">Incidents Triggered</p>
                <p className="text-2xl font-bold text-orange-600">{incidents.length}</p>
                <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                  <AlertTriangle className="w-4 h-4" />
                  {incidentScenario || 'none'}
                </div>
              </div>
            </div>

            {/* Incident Simulation */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4 text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
                Incident Simulation
              </h2>

              <p className="text-slate-600 mb-4">
                Trigger controlled failure scenarios to test Agentic AI incident detection and response.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <select
                  value={incidentScenario}
                  onChange={(e) => setIncidentScenario(e.target.value)}
                  className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="none">None (Healthy)</option>
                  <option value="timeout">Lambda Timeout</option>
                  <option value="failure">Booking Failure</option>
                  <option value="high_latency">High Latency</option>
                  <option value="dynamodb_failure">DynamoDB Failure</option>
                  <option value="duplicate_booking">Duplicate Booking</option>
                  <option value="payment_failure">Payment Failure</option>
                  <option value="notification_failure">Notification Failure</option>
                </select>

                <button
                  onClick={triggerIncident}
                  disabled={incidentScenario === 'none'}
                  className="bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white font-semibold py-2 rounded-lg transition"
                >
                  Trigger Incident
                </button>

                <button
                  onClick={() => {
                    setIncidentScenario('none');
                    setIncidents([]);
                  }}
                  className="bg-slate-600 hover:bg-slate-700 text-white font-semibold py-2 rounded-lg transition"
                >
                  Clear All
                </button>
              </div>

              {error && tab === 'operations' && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* Incidents Log */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold mb-4 text-slate-900">Triggered Incidents</h3>

              {incidents.length > 0 ? (
                <div className="space-y-3">
                  {incidents.map((incident) => (
                    <div
                      key={incident.id}
                      className="p-4 border border-slate-200 rounded-lg bg-slate-50"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-mono text-sm text-slate-600">{incident.id}</p>
                          <p className="font-semibold text-slate-900 capitalize">{incident.scenario}</p>
                          <p className="text-xs text-slate-500 mt-1">{new Date(incident.timestamp).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                          <span className="px-3 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded">
                            {incident.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-8 text-slate-500">No incidents triggered yet</p>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-600">
          <p>Hotel Booking API with Agentic AI Incident Response</p>
          <p className="mt-2 font-mono text-xs">
            Backend: {apiConfig?.app_name || 'connecting'} | OpenTelemetry:{' '}
            {apiConfig?.otel_enabled ? '✓' : '✗'}
          </p>
        </div>
      </footer>
    </div>
  );
}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-bold text-white">S</div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-300">StayFlow</p>
              <h1 className="text-lg font-semibold">Hotel Booking Suite</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200">Ops Console</button>
            <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-glow">Book a stay</button>
          </div>
        </header>

        <section className="mb-8 grid gap-4 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 p-6 shadow-glow">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-300">Travel intelligence</p>
              <h2 className="mt-2 text-3xl font-bold text-white">Search premium hotels with live observability</h2>
            </div>
            <div className="hidden items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300 md:flex">
              <ShieldCheck className="h-4 w-4" />
              Incident-aware platform
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <label className="rounded-2xl border border-slate-700 bg-slate-800/80 p-3">
              <span className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400"><MapPin className="h-4 w-4" /> Destination</span>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="w-full bg-transparent text-base text-white outline-none" />
            </label>

            <label className="rounded-2xl border border-slate-700 bg-slate-800/80 p-3">
              <span className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400"><CalendarDays className="h-4 w-4" /> Check-in</span>
              <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className="w-full bg-transparent text-base text-white outline-none" />
            </label>

            <label className="rounded-2xl border border-slate-700 bg-slate-800/80 p-3">
              <span className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-400"><CalendarDays className="h-4 w-4" /> Check-out</span>
              <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="w-full bg-transparent text-base text-white outline-none" />
            </label>

            <button onClick={loadHotels} className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 font-medium text-white shadow-glow hover:bg-blue-500">
              <Search className="h-4 w-4" />
              {loading ? 'Searching...' : 'Search stays'}
            </button>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.5fr_0.9fr]">
          <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {hotels.map((hotel) => (
              <article
                key={hotel.hotel_id}
                className={`rounded-3xl border p-5 transition ${
                  selectedHotel?.hotel_id === hotel.hotel_id
                    ? 'border-blue-500 bg-blue-500/10 shadow-glow'
                    : 'border-slate-800 bg-slate-900/80'
                }`}
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-blue-300">{hotel.tag}</p>
                    <h3 className="mt-2 text-xl font-semibold text-white">{hotel.name}</h3>
                  </div>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-300">
                    {hotel.available_rooms} rooms
                  </span>
                </div>

                <div className="mb-4 flex items-center gap-2 text-sm text-slate-300">
                  <MapPin className="h-4 w-4 text-blue-300" /> {hotel.city}
                </div>

                <div className="mb-4 flex items-center justify-between text-sm text-slate-300">
                  <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> {hotel.rating}</span>
                  <span>{hotel.hotel_id}</span>
                </div>

                <div className="mb-5 flex items-end gap-2">
                  <span className="text-3xl font-bold text-white">${hotel.price_per_night}</span>
                  <span className="pb-1 text-sm text-slate-400">/ night</span>
                </div>

                <button onClick={() => setSelectedHotel(hotel)} className="w-full rounded-xl border border-blue-500 bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-500">
                  Select hotel
                </button>
              </article>
            ))}
          </section>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-4 flex items-center gap-2 text-blue-300">
                <Wifi className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-[0.18em]">Booking summary</span>
              </div>

              {selectedHotel && (
                <form onSubmit={submitBooking} className="space-y-4">
                  <div>
                    <p className="text-sm text-slate-400">Selected hotel</p>
                    <p className="text-lg font-semibold text-white">{selectedHotel.name}</p>
                  </div>

                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-400">Guest name</span>
                    <input value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-blue-500" />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-sm text-slate-400">Nights</span>
                    <input type="number" min="1" max="14" value={nights} onChange={(e) => setNights(Number(e.target.value) || 1)} className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-blue-500" />
                  </label>

                  <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">
                    <div className="flex items-center justify-between text-sm text-slate-300">
                      <span>Estimated total</span>
                      <span className="text-lg font-semibold text-white">${total}</span>
                    </div>
                  </div>

                  <button type="submit" className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 font-medium text-slate-950 hover:bg-emerald-400">
                    Confirm booking
                  </button>
                </form>
              )}

              {bookingId && (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
                  Booking confirmed: {bookingId}
                </div>
              )}

              {error && (
                <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                  {error}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-4 flex items-center gap-2 text-blue-300">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-[0.18em]">Ops snapshot</span>
              </div>

              <div className="space-y-3 text-sm text-slate-300">
                <div className="flex items-center justify-between rounded-xl bg-slate-800 p-3"><span>Booking latency</span><span className="text-emerald-300">92ms</span></div>
                <div className="flex items-center justify-between rounded-xl bg-slate-800 p-3"><span>Availability</span><span className="text-blue-300">98.6%</span></div>
                <div className="flex items-center justify-between rounded-xl bg-slate-800 p-3"><span>Incident state</span><span className="text-amber-300">Nominal</span></div>
              </div>
            </section>
          </aside>
        </div>

        <section className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
          <div className="mb-4 flex items-center gap-2 text-blue-300">
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium uppercase tracking-[0.18em]">Guest experience</span>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              { title: 'Smart matching', text: 'AI engines rank stays based on traveler priorities and seasonal demand.' },
              { title: 'Incident visibility', text: 'Operational alerts route into the observability and incident workflow automatically.' },
              { title: 'Fast checkout', text: 'Booking flow is optimized for frictionless confirmations and confirmations.' }
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-800 bg-slate-800/60 p-4">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300"><Sparkles className="h-4 w-4" /></div>
                <h4 className="mb-2 text-lg font-semibold text-white">{item.title}</h4>
                <p className="text-sm text-slate-300">{item.text}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
