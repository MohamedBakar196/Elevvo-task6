import { iconUrlFromWeatherAPI } from './api.js';

function fmtTemp(v){return `${Math.round(v)}°C`}
function pad(n){return n.toString().padStart(2,'0')}
function toLocal(ts,offset){const d=new Date((ts+offset)*1000);const hh=pad(d.getUTCHours());const mm=pad(d.getUTCMinutes());return `${hh}:${mm}`}

export function setStatus(html,kind='ok'){const el=document.getElementById('status-content');el.innerHTML=html?`<span class="${kind}">${html}</span>`:''}
export function setLoading(on){const card=document.getElementById('current-card');const list=document.getElementById('forecast-cards');card.classList.toggle('skeleton',on);list.classList.toggle('loading',on)}

export function renderSuggestions(items){const ul=document.getElementById('suggestions');ul.innerHTML='';if(!items||!items.length){ul.classList.remove('show');return}items.forEach((it,idx)=>{const li=document.createElement('li');li.setAttribute('role','option');li.tabIndex=0;li.dataset.idx=idx;li.innerHTML=`<span>${it.name}${it.region?`, ${it.region}`:''}</span><span>${it.country||''}</span>`;ul.appendChild(li)});ul.classList.add('show')}
export function clearSuggestions(){const ul=document.getElementById('suggestions');ul.innerHTML='';ul.classList.remove('show')}

export function renderCurrent(data){
  const place=document.getElementById('place-name');
  const temp=document.getElementById('current-temp');
  const icon=document.getElementById('current-icon');
  const desc=document.getElementById('current-desc');
  const humidity=document.getElementById('humidity');
  const wind=document.getElementById('wind');
  const sunrise=document.getElementById('sunrise');
  const sunset=document.getElementById('sunset');

  const name=`${data.location?.name||''}, ${data.location?.country||''}`;
  place.textContent=name;
  temp.textContent=fmtTemp(data.current?.temp_c ?? 0);
  const ic=data.current?.condition?.icon||'';
  icon.src=iconUrlFromWeatherAPI(ic);icon.width=72;icon.height=72;icon.alt=data.current?.condition?.text||'';
  desc.textContent=data.current?.condition?.text||'';
  humidity.textContent=`الرطوبة: ${data.current?.humidity ?? 0}%`;
  const windMs=((data.current?.wind_kph ?? 0)/3.6);
  wind.textContent=`الرياح: ${Math.round(windMs)} m/s`;
  const astro=data.forecast?.forecastday?.[0]?.astro;
  sunrise.textContent=`شروق: ${astro?.sunrise || '—'}`;
  sunset.textContent=`غروب: ${astro?.sunset || '—'}`;
}

export function renderForecast(data){
  const wrap=document.getElementById('forecast-cards');
  wrap.innerHTML='';
  const tpl=document.getElementById('forecast-card-tpl');
  const days=(data.forecast?.forecastday||[]).slice(1,4);
  days.forEach(d=>{
    const n=tpl.content.cloneNode(true);
    const dayEl=n.querySelector('.day');
    const iconEl=n.querySelector('.icon');
    const range=n.querySelector('.range');
    const fdesc=n.querySelector('.fdesc');
    const date=new Date((d.date_epoch||0)*1000);
    const name=date.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
    dayEl.textContent=name;
    iconEl.src=iconUrlFromWeatherAPI(d.day?.condition?.icon||'');
    iconEl.alt=d.day?.condition?.text||'';
    range.textContent=`${fmtTemp(d.day?.maxtemp_c ?? 0)} / ${fmtTemp(d.day?.mintemp_c ?? 0)}`;
    fdesc.textContent=d.day?.condition?.text||'';
    wrap.appendChild(n)
  })
}

export function renderError(msg){setStatus(msg,'error')}
