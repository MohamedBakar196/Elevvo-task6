# Real-Time Weather Dashboard

A minimal, responsive single-page app to view current weather and a 3-day forecast for cities using WeatherAPI.com.

## Setup
- Create `weather-dashboard/config.js` and set your WeatherAPI key:
```js
export const API_KEY = 'YOUR_KEY';
```
- Open `weather-dashboard/index.html` in a browser.

## Why Fetch API
- Native, no dependencies, supports AbortController for timeouts and integrates well with the browser cache APIs.

## Features
- Search cities with 300ms debounce and suggestion list via WeatherAPI Search API.
- Current weather: city, country, temperature (°C), description, icon.
- Details: humidity, wind speed, sunrise/sunset in local time.
- 3-day forecast using One Call API daily data.
- Use My Location via Geolocation.
- Loading skeletons and clear error states (404 city not found, 401 invalid API key, timeout, generic network error).
- Caching last 5 queries in sessionStorage with 10-minute TTL and in-flight request deduplication.
- Responsive layout, keyboard-accessible controls, and ARIA labels.

## Endpoints
- Search cities: `https://api.weatherapi.com/v1/search.json?key={API_KEY}&q={query}`
- Forecast (current + 3 days): `https://api.weatherapi.com/v1/forecast.json?key={API_KEY}&q={city_or_latlon}&days=4&aqi=no&alerts=no`
- Icons: WeatherAPI `condition.icon` field (protocol-relative). We force HTTPS.

## Acceptance Tests
- Enter "Cairo" in search → shows current and 3-day forecast with icons.
- Click "Use my location" and grant permission → loads weather for current coordinates.
- Enter an invalid city name → shows "City not found".
- Go offline during fetch → shows "Network error" or "Network timeout" and you can retry by searching again.
- Test on mobile viewport → layout stacks and remains readable.

## Notes
- Do not commit your API key.
