const API_CONFIG = {
  geocodingBaseUrl: "https://geocoding-api.open-meteo.com/v1/search",
  forecastBaseUrl: "https://api.open-meteo.com/v1/forecast",
  storageKey: "live_weather_last_city"
};

const WEATHER_CODE_MAP = {
  0: { label: "Clear", description: "Clear sky", icon: "sun" },
  1: { label: "Clear", description: "Mainly clear", icon: "sun-cloud" },
  2: { label: "Cloudy", description: "Partly cloudy", icon: "sun-cloud" },
  3: { label: "Cloudy", description: "Overcast", icon: "cloud" },
  45: { label: "Fog", description: "Fog", icon: "fog" },
  48: { label: "Fog", description: "Depositing rime fog", icon: "fog" },
  51: { label: "Drizzle", description: "Light drizzle", icon: "rain" },
  53: { label: "Drizzle", description: "Moderate drizzle", icon: "rain" },
  55: { label: "Drizzle", description: "Dense drizzle", icon: "rain" },
  56: { label: "Drizzle", description: "Light freezing drizzle", icon: "sleet" },
  57: { label: "Drizzle", description: "Dense freezing drizzle", icon: "sleet" },
  61: { label: "Rain", description: "Slight rain", icon: "rain" },
  63: { label: "Rain", description: "Moderate rain", icon: "rain" },
  65: { label: "Rain", description: "Heavy rain", icon: "rain" },
  66: { label: "Rain", description: "Light freezing rain", icon: "sleet" },
  67: { label: "Rain", description: "Heavy freezing rain", icon: "sleet" },
  71: { label: "Snow", description: "Slight snow fall", icon: "snow" },
  73: { label: "Snow", description: "Moderate snow fall", icon: "snow" },
  75: { label: "Snow", description: "Heavy snow fall", icon: "snow" },
  77: { label: "Snow", description: "Snow grains", icon: "snow" },
  80: { label: "Showers", description: "Slight rain showers", icon: "rain" },
  81: { label: "Showers", description: "Moderate rain showers", icon: "rain" },
  82: { label: "Showers", description: "Violent rain showers", icon: "rain" },
  85: { label: "Snow", description: "Slight snow showers", icon: "snow" },
  86: { label: "Snow", description: "Heavy snow showers", icon: "snow" },
  95: { label: "Thunderstorm", description: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm", description: "Thunderstorm with slight hail", icon: "storm" },
  99: { label: "Thunderstorm", description: "Thunderstorm with heavy hail", icon: "storm" }
};

const ICON_PATHS = {
  sun: [
    { tag: "circle", attrs: { cx: "12", cy: "12", r: "4" } },
    { tag: "path", attrs: { d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" } }
  ],
  "sun-cloud": [
    { tag: "path", attrs: { d: "M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128" } },
    { tag: "path", attrs: { d: "M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" } }
  ],
  cloud: [
    { tag: "path", attrs: { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" } }
  ],
  fog: [
    { tag: "path", attrs: { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" } },
    { tag: "path", attrs: { d: "M16 17H7M17 21H9" } }
  ],
  rain: [
    { tag: "path", attrs: { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" } },
    { tag: "path", attrs: { d: "M16 14v6M8 14v6M12 16v6" } }
  ],
  sleet: [
    { tag: "path", attrs: { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" } },
    { tag: "path", attrs: { d: "M8 15l2 5M14 15l2 5M12 19h.01" } }
  ],
  snow: [
    { tag: "path", attrs: { d: "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" } },
    { tag: "path", attrs: { d: "M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01" } }
  ],
  storm: [
    { tag: "path", attrs: { d: "M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973" } },
    { tag: "path", attrs: { d: "m13 12-3 5h4l-3 5" } }
  ]
};

const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusArea = document.getElementById("status-area");
const currentWeatherEl = document.getElementById("current-weather");
const forecastHeadingEl = document.getElementById("forecast-heading");
const forecastGridEl = document.getElementById("forecast-grid");

let isLoading = false;

function getWeatherInfo(code) {
  return WEATHER_CODE_MAP[code] || {
    label: "Unknown",
    description: "Conditions unavailable",
    icon: "cloud"
  };
}

function createWeatherIcon(iconName, className) {
  const svgNS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(svgNS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.8");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);

  const shapes = ICON_PATHS[iconName] || ICON_PATHS.cloud;
  for (const shape of shapes) {
    const el = document.createElementNS(svgNS, shape.tag);
    for (const [attr, value] of Object.entries(shape.attrs)) {
      el.setAttribute(attr, value);
    }
    svg.appendChild(el);
  }

  return svg;
}

function setLoadingState(loading, cityLabel) {
  isLoading = loading;
  searchButton.disabled = loading;
  searchButton.textContent = loading ? "Loading..." : "Search";

  if (loading) {
    setStatus(`Loading weather for ${cityLabel}...`, "loading");
  }
}

function clearStatus() {
  statusArea.replaceChildren();
}

function setStatus(message, type) {
  statusArea.replaceChildren();
  const banner = document.createElement("div");
  banner.className = `status-banner status-banner--${type}`;

  if (type === "loading") {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    banner.appendChild(spinner);
  }

  const text = document.createElement("span");
  text.textContent = message;
  banner.appendChild(text);

  statusArea.appendChild(banner);
}

function clearWeatherDisplay() {
  currentWeatherEl.replaceChildren();
  forecastGridEl.replaceChildren();
  forecastHeadingEl.hidden = true;
}

function debounce(fn, delayMs) {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delayMs);
  };
}

function validateCityInput(rawValue) {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return { valid: false, error: "Please enter a city name before searching." };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: "Please enter at least 2 characters for the city name." };
  }
  return { valid: true, value: trimmed };
}

class WeatherServiceError extends Error {
  constructor(message, kind = "error") {
    super(message);
    this.name = "WeatherServiceError";
    this.kind = kind;
  }
}

async function findCity(name) {
  const url = `${API_CONFIG.geocodingBaseUrl}?count=1&language=en&format=json&name=${encodeURIComponent(name)}`;

  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new WeatherServiceError("Network problem: unable to reach the city search service. Please check your connection.");
  }

  if (!res.ok) {
    throw new WeatherServiceError("The search service is not responding right now. Please try again shortly.");
  }

  const data = await res.json();
  if (!data.results || !data.results.length) {
    throw new WeatherServiceError(`City not found: "${name}". Try checking the spelling or searching a nearby city.`, "warning");
  }

  const city = data.results[0];
  return {
    name: city.name,
    region: city.admin1 || "",
    country: city.country || "",
    lat: city.latitude,
    lon: city.longitude
  };
}

async function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    forecast_days: "5",
    timezone: "auto"
  });

  const url = `${API_CONFIG.forecastBaseUrl}?${params.toString()}`;

  let res;
  try {
    res = await fetch(url);
  } catch {
    throw new WeatherServiceError("Network problem: unable to reach the weather forecast service. Please check your connection.");
  }

  if (!res.ok) {
    throw new WeatherServiceError("Could not load the forecast right now. Please try again shortly.");
  }

  return res.json();
}

function formatTemperature(value, unit = "°C") {
  return `${Math.round(value)}${unit}`;
}

function renderCurrentWeather(city, weatherData) {
  currentWeatherEl.replaceChildren();

  const current = weatherData.current;
  const units = weatherData.current_units || {};
  const tempUnit = units.temperature_2m || "°C";
  const windUnit = units.wind_speed_10m || "km/h";
  const info = getWeatherInfo(current.weather_code);

  const card = document.createElement("article");
  card.className = "current-card";

  const leftCol = document.createElement("div");

  const title = document.createElement("h2");
  title.className = "current-location";
  title.textContent = [city.name, city.region, city.country].filter(Boolean).join(", ");
  leftCol.appendChild(title);

  const meta = document.createElement("p");
  meta.className = "current-meta";
  const observedDate = current.time ? new Date(current.time) : new Date();
  meta.textContent = `Updated ${observedDate.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  })}`;
  leftCol.appendChild(meta);

  const conditionRow = document.createElement("div");
  conditionRow.className = "current-condition-row";

  const badge = document.createElement("span");
  badge.className = "condition-badge";
  badge.textContent = info.label;
  conditionRow.appendChild(badge);

  const desc = document.createElement("span");
  desc.className = "condition-description";
  desc.textContent = info.description;
  conditionRow.appendChild(desc);

  leftCol.appendChild(conditionRow);

  const stats = document.createElement("div");
  stats.className = "current-stats";

  const statEntries = [
    { label: "Feels like", value: formatTemperature(current.apparent_temperature, tempUnit) },
    { label: "Humidity", value: `${Math.round(current.relative_humidity_2m)}%` },
    { label: "Wind", value: `${Math.round(current.wind_speed_10m)} ${windUnit}` }
  ];

  for (const entry of statEntries) {
    const item = document.createElement("div");
    item.className = "stat-item";

    const labelEl = document.createElement("span");
    labelEl.className = "stat-label";
    labelEl.textContent = entry.label;

    const valueEl = document.createElement("span");
    valueEl.className = "stat-value";
    valueEl.textContent = entry.value;

    item.append(labelEl, valueEl);
    stats.appendChild(item);
  }

  leftCol.appendChild(stats);

  const rightCol = document.createElement("div");
  rightCol.className = "current-temp-block";

  const icon = createWeatherIcon(info.icon, "weather-icon");
  const temp = document.createElement("div");
  temp.className = "current-temp";
  temp.textContent = formatTemperature(current.temperature_2m, tempUnit);

  rightCol.append(icon, temp);
  card.append(leftCol, rightCol);
  currentWeatherEl.appendChild(card);
}

function renderForecast(weatherData) {
  forecastGridEl.replaceChildren();

  const daily = weatherData.daily;
  if (!daily || !Array.isArray(daily.time) || !daily.time.length) {
    forecastHeadingEl.hidden = true;
    return;
  }

  const tempUnit = (weatherData.daily_units && weatherData.daily_units.temperature_2m_max) || "°C";
  forecastHeadingEl.hidden = false;

  daily.time.forEach((isoDate, index) => {
    const dateObj = new Date(`${isoDate}T12:00:00`);
    const dayName = dateObj.toLocaleDateString(undefined, { weekday: "short" });
    const formattedDate = dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const code = daily.weather_code ? daily.weather_code[index] : undefined;
    const info = getWeatherInfo(code);

    const card = document.createElement("article");
    card.className = "forecast-card";

    const dayEl = document.createElement("div");
    dayEl.className = "forecast-day";
    dayEl.textContent = index === 0 ? "Today" : dayName;

    const dateEl = document.createElement("div");
    dateEl.className = "forecast-date";
    dateEl.textContent = formattedDate;

    const iconEl = createWeatherIcon(info.icon, "forecast-icon");

    const labelEl = document.createElement("div");
    labelEl.className = "forecast-label";
    labelEl.textContent = info.label;

    const tempsEl = document.createElement("div");
    tempsEl.className = "forecast-temps";

    const maxEl = document.createElement("span");
    maxEl.className = "temp-max";
    maxEl.textContent = formatTemperature(daily.temperature_2m_max[index], tempUnit);

    const minEl = document.createElement("span");
    minEl.className = "temp-min";
    minEl.textContent = formatTemperature(daily.temperature_2m_min[index], tempUnit);

    tempsEl.append(maxEl, minEl);
    card.append(dayEl, dateEl, iconEl, labelEl, tempsEl);
    forecastGridEl.appendChild(card);
  });
}

async function searchAndRenderWeather(cityName) {
  if (isLoading) return;

  setLoadingState(true, cityName);

  try {
    const city = await findCity(cityName);
    const weather = await getWeather(city.lat, city.lon);

    renderCurrentWeather(city, weather);
    renderForecast(weather);
    clearStatus();

    try {
      localStorage.setItem(API_CONFIG.storageKey, city.name);
    } catch {
      // Ignore storage quota or privacy mode errors.
    }
  } catch (err) {
    clearWeatherDisplay();
    const kind = err instanceof WeatherServiceError ? err.kind : "error";
    const message = err instanceof Error ? err.message : "Something went wrong while loading weather data.";
    setStatus(message, kind);
  } finally {
    setLoadingState(false, cityName);
  }
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const validation = validateCityInput(cityInput.value);

  if (!validation.valid) {
    setStatus(validation.error, "warning");
    cityInput.focus();
    return;
  }

  searchAndRenderWeather(validation.value);
});

const handleDebouncedInput = debounce(() => {
  if (!isLoading && cityInput.value.trim().length >= 2) {
    const currentBanner = statusArea.querySelector(".status-banner--warning");
    if (currentBanner) {
      clearStatus();
    }
  }
}, 250);

cityInput.addEventListener("input", handleDebouncedInput);

document.addEventListener("DOMContentLoaded", () => {
  try {
    const savedCity = localStorage.getItem(API_CONFIG.storageKey);
    if (savedCity && savedCity.trim()) {
      cityInput.value = savedCity;
      searchAndRenderWeather(savedCity);
    }
  } catch {
    // Ignore storage access errors.
  }
});
