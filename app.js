import { searchCities, forecastByCity, forecastByCoords } from './api.js';
import { setStatus, setLoading, renderSuggestions, clearSuggestions, renderCurrent, renderForecast, renderError } from './ui.js';

function debounce(fn, ms) { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms) } }

const input = document.getElementById('city-input');
const clearBtn = document.getElementById('clear-input');
const suggest = document.getElementById('suggestions');
const locateBtn = document.getElementById('use-location');

async function loadByCityName(name) {
  try {
    setLoading(true); setStatus('');
    const data = await forecastByCity(name);
    renderCurrent(data);
    renderForecast(data);
    setStatus('تم التحميل', 'ok')
  } catch (e) { handleError(e) } finally { setLoading(false) }
}

async function loadByCoords(lat, lon) {
  try {
    setLoading(true); setStatus('');
    const data = await forecastByCoords(lat, lon);
    renderCurrent(data);
    renderForecast(data);
    setStatus('تم التحميل', 'ok')
  } catch (e) { handleError(e) } finally { setLoading(false) }
}

function handleError(e) {
  if (e.status === 400) { renderError('City not found') }
  else if (e.status === 401) { renderError('Invalid API key (401)') }
  else if (e.code === 'TIMEOUT') { renderError('Network timeout') }
  else { renderError('Network error') }
}

const debouncedSuggest = debounce(async (q) => { try { if (!q) { clearSuggestions(); return } const res = await searchCities(q, 5); renderSuggestions(res) } catch { } }, 300);

input.addEventListener('input', (e) => { debouncedSuggest(e.target.value) })
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const q = input.value.trim(); if (q) { clearSuggestions(); loadByCityName(q) } } })
clearBtn.addEventListener('click', () => { input.value = ''; clearSuggestions(); input.focus() })

suggest.addEventListener('click', (e) => { const li = e.target.closest('li'); if (!li) return; const idx = Number(li.dataset.idx); const q = li.textContent.split(',')[0].trim(); input.value = q; clearSuggestions(); loadByCityName(q) })

locateBtn.addEventListener('click', () => {
  if (!navigator.geolocation) { renderError('Geolocation not supported'); return }
  setStatus('طلب إذن تحديد الموقع...');
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      loadByCoords(latitude, longitude)
    },
    (err) => {
      if (err.code === 1) { renderError('تم رفض إذن تحديد الموقع') }
      else if (err.code === 3) { renderError('انتهت مهلة تحديد الموقع') }
      else { renderError('تعذر تحديد الموقع') }
    },
    { timeout: 10000, maximumAge: 60000, enableHighAccuracy: false }
  );
});

window.addEventListener('click', (e) => { if (!document.querySelector('.search-input-group').contains(e.target)) clearSuggestions() })

loadByCityName('Cairo').catch(() => { })
