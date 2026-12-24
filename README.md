# Live Weather Dashboard

A responsive weather dashboard built with vanilla HTML, CSS, and JavaScript using the [Open-Meteo](https://open-meteo.com/) Geocoding and Forecast APIs.

- **Live App:** https://mahesha867.github.io/live-weather-dashboard/
- **Repository:** https://github.com/mahesha867/live-weather-dashboard

## Features

- **City Search**: Looks up cities via the Open-Meteo Geocoding API with URL-encoded queries.
- **Current Weather & 5-Day Forecast**: Displays current temperature, weather condition label and SVG icon, feels-like temperature, humidity, wind speed, and a 5-day high/low forecast.
- **Safe Dynamic DOM Rendering**: Uses `document.createElement`, `document.createElementNS`, and `textContent` instead of `innerHTML` for all user-supplied and API-returned text.
- **State Handling**: Covers empty-input validation, loading state (with disabled submit button), city-not-found warnings, and network/API errors.
- **Persistence**: Remembers the last searched city in `localStorage`.
- **Responsive Design**: Adapts from a 5-column forecast grid on desktop to 3, 2, or 1 columns on smaller screens.

## Error Handling Notes

1. **Input validation**: Submitting an empty string or fewer than 2 characters shows a warning banner without making an API request. Debounced input handling clears validation warnings as the user types without firing API calls on every keystroke.
2. **Network failures**: `fetch()` calls are wrapped in `try/catch` blocks so offline or DNS failures surface a clear network problem message.
3. **HTTP status checks**: Every response checks `res.ok` before calling `res.json()`, throwing a descriptive error if the geocoding or forecast service returns a non-2xx status.
4. **Empty API results**: If the geocoding API returns no `results` array or an empty array, a friendly "City not found" message is shown and previous stale weather cards are cleared.

## Running Locally

Open `index.html` with VS Code Live Server or any static file server:

```bash
python -m http.server 8000
```
