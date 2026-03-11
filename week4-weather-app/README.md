# Weather Application

## Project Description
A responsive weather application that fetches real-time weather data from the OpenWeatherMap API. Features include current weather, 5-day forecast, city search with autocomplete, favorites, localStorage caching, temperature conversion, loading states, and error handling.

## Project Overview and Objectives
This project was built to satisfy the required `week4-weather-app` structure using a static HTML, CSS, and JavaScript architecture. The objective is to provide a user-friendly weather dashboard that works across mobile, tablet, and desktop devices while keeping the code modular, readable, and deployable to GitHub Pages.

## Features
- Current weather conditions
- 5-day weather forecast
- City search with autocomplete
- Celsius/Fahrenheit conversion
- Favorite cities storage
- Responsive design
- Error handling and loading states
- localStorage caching with a 10-minute TTL
- Geolocation-based weather lookup
- Dynamic day/night theme based on weather data

## Setup Instructions
1. Get an API key from OpenWeatherMap.
2. Update [config.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/config.js) and replace `YOUR_OPENWEATHERMAP_API_KEY` with your real key.
3. Open [index.html](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/index.html) directly in a browser, or serve the folder with a static server.
4. Search for a city, use autocomplete, switch between Celsius and Fahrenheit, save favorites, or use your current location.

## API Used
OpenWeatherMap API
- Geocoding API
- Reverse Geocoding API
- Current Weather API
- 5 Day / 3 Hour Forecast API

## Code Structure Explanation
```text
week4-weather-app/
│── index.html
│── css/
│   ├── style.css
│   ├── weather-icons.css
│   └── responsive.css
│── js/
│   ├── app.js
│   ├── weatherService.js
│   ├── ui.js
│   ├── storage.js
│   └── config.js
│── assets/
│   ├── icons/
│   └── images/
│── README.md
│── .env.example
└── .gitignore
```

## Component Hierarchy Diagram
```text
App
├── Hero Header
├── Control Panel
│   ├── Search Block
│   │   ├── Search Input
│   │   ├── Search Button
│   │   └── Autocomplete List
│   ├── Favorites Block
│   └── Data Status Block
└── Weather Panel
    ├── Status Region
    ├── Current Weather Card
    └── Forecast Section
        └── Forecast Cards x 5
```

## How Technical Requirements Were Met
- Fetch data from OpenWeatherMap API: Implemented in [weatherService.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/weatherService.js).
- Display current weather and forecast: Implemented in [ui.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/ui.js).
- Implement city search with autocomplete: Implemented in [app.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/app.js).
- Add temperature unit conversion: Implemented in [ui.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/ui.js).
- Responsive design for all devices: Implemented in [responsive.css](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/css/responsive.css).
- Error handling for API failures: Implemented across the service and UI layers.
- Data caching with localStorage: Implemented in [storage.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/storage.js) and [weatherService.js](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/js/weatherService.js).
- User-friendly loading states: Implemented with animated status banners in [style.css](/c:/Users/Manohar%20NM/OneDrive/Desktop/Weather%20application/week4-weather-app/css/style.css).

## Screenshots of Working Application
Add these after running the app locally:
- Desktop dashboard view
- Mobile responsive view
- Autocomplete state
- Current weather plus forecast state

## Notes
- A valid OpenWeatherMap API key is required before live requests will succeed.
- The app is framework-free so the final folder can be deployed directly without a build step.
