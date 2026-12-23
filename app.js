const form=document.querySelector('#search'),cityInput=document.querySelector('#city'),statusEl=document.querySelector('#status'),currentEl=document.querySelector('#current'),forecastEl=document.querySelector('#forecast'),unitBtn=document.querySelector('#unit');let fahrenheit=false,lastWeather=null;
const icons={0:'☀️',1:'🌤️',2:'⛅',3:'☁️',45:'🌫️',48:'🌫️',51:'🌦️',53:'🌦️',55:'🌧️',61:'🌧️',63:'🌧️',65:'🌧️',71:'🌨️',73:'❄️',75:'❄️',80:'🌦️',81:'🌧️',82:'⛈️',95:'⛈️'};
const label=c=>({0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',71:'Light snow',73:'Snow',75:'Heavy snow',80:'Showers',81:'Rain showers',82:'Heavy showers',95:'Thunderstorm'}[c]||'Weather');
const temp=n=>Math.round(fahrenheit?n*9/5+32:n)+(fahrenheit?'°F':'°C');
async function loadWeather(name){statusEl.textContent='Finding city…';currentEl.classList.add('hidden');forecastEl.innerHTML='';try{const g=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(name)+'&count=1&language=en&format=json');if(!g.ok)throw Error('Could not search for that city.');const place=(await g.json()).results?.[0];if(!place)throw Error('City not found. Try another name.');statusEl.textContent='Loading forecast…';const url='https://api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&longitude='+place.longitude+'&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5';const r=await fetch(url);if(!r.ok)throw Error('Weather service is unavailable.');lastWeather={place,data:await r.json()};localStorage.setItem('weather-cache-'+place.name.toLowerCase(),JSON.stringify({savedAt:Date.now(),weather:lastWeather}));render();}catch(e){const cached=localStorage.getItem('weather-cache-'+name.toLowerCase());if(cached){lastWeather=JSON.parse(cached).weather;render();statusEl.textContent+=' · Showing saved forecast (offline fallback).';}else statusEl.textContent=e.message;}}
function render(){const {place,data}=lastWeather,c=data.current;statusEl.textContent=place.name+', '+(place.country||'');currentEl.classList.remove('hidden');currentEl.innerHTML='<div><h2>Now in '+place.name+'</h2><div class="temp">'+temp(c.temperature_2m)+'</div><strong>'+icons[c.weather_code]+' '+label(c.weather_code)+'</strong><p class="muted">Feels like '+temp(c.apparent_temperature)+' · Humidity '+c.relative_humidity_2m+'%</p></div><div><p>💨 Wind</p><strong>'+Math.round(c.wind_speed_10m)+' km/h</strong></div>';forecastEl.innerHTML=data.daily.time.map((d,i)=>'<article class="day"><strong>'+new Date(d+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})+'</strong><span style="font-size:1.8rem">'+(icons[data.daily.weather_code[i]]||'🌡️')+'</span><span>'+label(data.daily.weather_code[i])+'</span><b>'+temp(data.daily.temperature_2m_max[i])+'</b><small>Low '+temp(data.daily.temperature_2m_min[i])+'</small></article>').join('');}
form.addEventListener('submit',e=>{e.preventDefault();if(cityInput.value.trim())loadWeather(cityInput.value.trim());});unitBtn.addEventListener('click',()=>{fahrenheit=!fahrenheit;unitBtn.textContent=fahrenheit?'°F / °C':'°C / °F';if(lastWeather)render();});
// Recent searches make it quicker to revisit frequently checked places.
(function(){
  const key='weather-recent-cities', host=document.querySelector('#search');
  const recent=document.createElement('div'); recent.className='recent-cities'; recent.setAttribute('aria-label','Recent cities'); host.insertAdjacentElement('afterend',recent);
  const style=document.createElement('style'); style.textContent='.recent-cities{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.recent-cities button{background:#eaf2ff;color:#205ca9;padding:8px 12px;font-size:.85rem}'; document.head.append(style);
  function draw(){const names=JSON.parse(localStorage.getItem(key)||'[]');recent.innerHTML=names.map(n=>'<button type="button" data-city="'+n.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'">'+n.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</button>').join('');}
  host.addEventListener('submit',()=>{const name=cityInput.value.trim();if(!name)return;const names=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>x.toLowerCase()!==name.toLowerCase());names.unshift(name);localStorage.setItem(key,JSON.stringify(names.slice(0,5)));setTimeout(draw,0);});
  recent.addEventListener('click',e=>{const name=e.target.dataset.city;if(name){cityInput.value=name;loadWeather(name);}});
  draw();
})();

(function(){
 const button=document.createElement('button');button.type='button';button.id='use-location';button.textContent='Use my location';button.className='location-button';form.insertAdjacentElement('afterend',button);
 const style=document.createElement('style');style.textContent='.location-button{margin:10px 0;padding:10px 14px;border-radius:10px;border:0;background:#dcecff;color:#174f8b;cursor:pointer;font:inherit}';document.head.append(style);
 button.addEventListener('click',()=>{
  if(!navigator.geolocation){statusEl.textContent='Location is not supported by this browser.';return;}
  button.disabled=true;statusEl.textContent='Getting your location…';
  navigator.geolocation.getCurrentPosition(async position=>{
   try{
    const {latitude,longitude}=position.coords;
    const url='https://api.open-meteo.com/v1/forecast?latitude='+latitude+'&longitude='+longitude+'&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5';
    const response=await fetch(url);if(!response.ok)throw Error('Could not load local weather.');
    lastWeather={place:{name:'Your location',country:''},data:await response.json()};render();
   }catch(error){statusEl.textContent=error.message;}
   finally{button.disabled=false;}
  },()=>{statusEl.textContent='Location permission was unavailable. You can search for a city instead.';button.disabled=false;},{timeout:10000});
 });
})();