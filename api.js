import { API_KEY } from './config.js';

const BASE = 'https://api.weatherapi.com/v1';

const cacheTTL = 10 * 60 * 1000;
const cacheKey = 'owm_cache_v1';
const inflight = new Map();

function now() { return Date.now() }
function getStore() { try { return JSON.parse(sessionStorage.getItem(cacheKey) || '{}') } catch { return {} } }
function setStore(obj) { sessionStorage.setItem(cacheKey, JSON.stringify(obj)) }
function readCache(key) { const s = getStore(); const e = s[key]; if (!e) return null; if (now() - e.t > cacheTTL) { delete s[key]; setStore(s); return null } return e.v }
function writeCache(key, val) { const s = getStore(); const entries = Object.entries(s); if (entries.length >= 5) { entries.sort((a, b) => a[1].t - b[1].t); delete s[entries[0][0]] } s[key] = { t: now(), v: val }; setStore(s) }

function withDedupe(key, fn) { if (inflight.has(key)) return inflight.get(key); const p = fn().finally(() => inflight.delete(key)); inflight.set(key, p); return p }

async function fetchJSON(url, { timeout = 10000 } = {}) {
    const ac = new AbortController();
    const to = setTimeout(() => ac.abort(), timeout);
    try {
        const res = await fetch(url, { signal: ac.signal });
        if (!res.ok) { const text = await res.text().catch(() => ''); const err = new Error(`HTTP ${res.status}`); err.status = res.status; err.body = text; throw err }
        return await res.json();
    } catch (e) { if (e.name === 'AbortError') { const err = new Error('Request timeout'); err.code = 'TIMEOUT'; throw err } throw e }
    finally { clearTimeout(to) }
}

// WeatherAPI endpoints
// - Search:        /search.json?q=QUERY&key=KEY
// - Forecast:      /forecast.json?q=QUERY&days=4&aqi=no&alerts=no&key=KEY

export async function searchCities(q, limit = 5) {
    if (!q || !q.trim()) return [];
    const key = `wa:search:${q.toLowerCase()}`;
    const cached = readCache(key); if (cached) return cached;
    const url = `${BASE}/search.json?key=${API_KEY}&q=${encodeURIComponent(q)}`;
    const res = await withDedupe(key, () => fetchJSON(url));
    const trimmed = Array.isArray(res) ? res.slice(0, limit) : [];
    writeCache(key, trimmed); return trimmed;
}

export async function forecastByCity(q) {
    const key = `wa:forecast:${q.toLowerCase()}`;
    const cached = readCache(key); if (cached) return cached;
    const url = `${BASE}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(q)}&days=4&aqi=no&alerts=no`;
    const res = await withDedupe(key, () => fetchJSON(url));
    writeCache(key, res); return res;
}

export async function forecastByCoords(lat, lon) {
    const key = `wa:forecast:${lat.toFixed(3)},${lon.toFixed(3)}`;
    const cached = readCache(key); if (cached) return cached;
    const url = `${BASE}/forecast.json?key=${API_KEY}&q=${lat},${lon}&days=4&aqi=no&alerts=no`;
    const res = await withDedupe(key, () => fetchJSON(url));
    writeCache(key, res); return res;
}

export function iconUrlFromWeatherAPI(iconPath) {
    if (!iconPath) return '';
    // WeatherAPI returns URLs starting with //cdn... ensure https
    if (iconPath.startsWith('//')) return `https:${iconPath}`;
    return iconPath;
}
