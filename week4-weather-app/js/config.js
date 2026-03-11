(function () {
    window.WEATHER_APP_CONFIG = {
        openWeatherApiKey: "YOUR_OPENWEATHERMAP_API_KEY",
        weatherBaseUrl: "https://api.openweathermap.org/data/2.5",
        geoBaseUrl: "https://api.openweathermap.org/geo/1.0",
        cacheDurationMs: 10 * 60 * 1000,
        defaultCity: "New York",
        maxFavorites: 6
    };
})();
