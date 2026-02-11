/**
 * STEP 1: Weather Monitoring Application
 * ----------------------------------------
 * This is the main app. It must load telemetry.js FIRST so that
 * OpenTelemetry can instrument our HTTP and Express code.
 *
 * What this app does:
 * - GET /health  → Kubernetes liveness/readiness probe
 * - GET /weather?city=Phoenix → Fetches current weather from Open-Meteo (free API, no key)
 */

require('./telemetry.js');

const express = require('express');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 3000;

// Optional: a few known cities so we don't need geocoding every time (Open-Meteo uses lat/lon)
const CITY_COORDS = {
  phoenix: { lat: 33.4484, lon: -112.074 },
  newyork: { lat: 40.7128, lon: -74.006 },
  london: { lat: 51.5074, lon: -0.1278 },
  tokyo: { lat: 35.6762, lon: 139.6503 },
};

/**
 * Fetch weather from Open-Meteo (free, no API key).
 * Docs: https://open-meteo.com/en/docs
 */
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

/**
 * Resolve city name to lat/lon. Try our map first, else use Open-Meteo geocoding.
 */
async function resolveCity(cityName) {
  const key = cityName.toLowerCase().replace(/\s+/g, '');
  if (CITY_COORDS[key]) {
    return CITY_COORDS[key];
  }
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`;
  return new Promise((resolve, reject) => {
    http.get(geoUrl, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          const first = json.results && json.results[0];
          if (first) {
            resolve({ lat: first.latitude, lon: first.longitude });
          } else {
            reject(new Error(`City not found: ${cityName}`));
          }
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

// Health check for Kubernetes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'weather-monitoring-app' });
});

// Weather endpoint: ?city=Phoenix
app.get('/weather', async (req, res) => {
  const city = req.query.city || 'Phoenix';
  try {
    const { lat, lon } = await resolveCity(city);
    const weather = await fetchWeather(lat, lon);
    const current = weather.current_weather;
    if (!current) {
      return res.status(502).json({ error: 'No current weather in API response' });
    }
    res.json({
      city,
      coordinates: { lat, lon },
      temperature: current.temperature,
      unit: current.temperature_2m_unit || '°C',
      wind_speed: current.windspeed,
      wind_direction: current.winddirection,
      weather_code: current.weathercode,
      time: current.time,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to fetch weather' });
  }
});

// Root: simple info
app.get('/', (req, res) => {
  res.send(`
    <h1>Weather Monitoring App</h1>
    <p>Try: <a href="/weather?city=Phoenix">/weather?city=Phoenix</a></p>
    <p><a href="/health">/health</a></p>
  `);
});

app.listen(PORT, () => {
  console.log(`Weather monitoring app listening on port ${PORT}`);
  console.log(`  Health: http://localhost:${PORT}/health`);
  console.log(`  Weather: http://localhost:${PORT}/weather?city=Phoenix`);
});
