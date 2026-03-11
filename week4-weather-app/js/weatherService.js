(function () {
    class WeatherService {
        constructor(config, storage) {
            this.config = config;
            this.storage = storage;
            this.cacheKey = "weather-cache";
        }

        async searchCities(query) {
            if (!query || query.trim().length < 2) {
                return [];
            }

            const url = new URL(this.config.geoBaseUrl + "/direct");
            url.searchParams.set("q", query.trim());
            url.searchParams.set("limit", "5");
            url.searchParams.set("appid", this.config.openWeatherApiKey);

            const results = await this.fetchJson(url.toString());
            return results.map((item) => ({
                name: item.name,
                state: item.state || "",
                country: item.country,
                lat: item.lat,
                lon: item.lon
            }));
        }

        async getWeatherBundleByCity(cityName) {
            const suggestions = await this.searchCities(cityName);
            if (!suggestions.length) {
                throw new Error("City not found. Try a broader search term.");
            }

            return this.getWeatherBundleByCoords(suggestions[0]);
        }

        async getWeatherBundleByCoords(location) {
            const cacheKey = this.createCacheKey(location);
            const cached = this.getCached(cacheKey);
            if (cached) {
                return { ...cached, fromCache: true };
            }

            const currentUrl = new URL(this.config.weatherBaseUrl + "/weather");
            currentUrl.searchParams.set("lat", String(location.lat));
            currentUrl.searchParams.set("lon", String(location.lon));
            currentUrl.searchParams.set("units", "metric");
            currentUrl.searchParams.set("appid", this.config.openWeatherApiKey);

            const forecastUrl = new URL(this.config.weatherBaseUrl + "/forecast");
            forecastUrl.searchParams.set("lat", String(location.lat));
            forecastUrl.searchParams.set("lon", String(location.lon));
            forecastUrl.searchParams.set("units", "metric");
            forecastUrl.searchParams.set("appid", this.config.openWeatherApiKey);

            const [current, forecast] = await Promise.all([
                this.fetchJson(currentUrl.toString()),
                this.fetchJson(forecastUrl.toString())
            ]);

            const payload = {
                current,
                forecast,
                location: {
                    name: current.name,
                    country: current.sys.country,
                    lat: current.coord.lat,
                    lon: current.coord.lon
                },
                cachedAt: Date.now()
            };

            this.saveCache(cacheKey, payload);
            return { ...payload, fromCache: false };
        }

        async reverseGeocode(lat, lon) {
            const url = new URL(this.config.geoBaseUrl + "/reverse");
            url.searchParams.set("lat", String(lat));
            url.searchParams.set("lon", String(lon));
            url.searchParams.set("limit", "1");
            url.searchParams.set("appid", this.config.openWeatherApiKey);

            const results = await this.fetchJson(url.toString());
            const match = results[0];
            return match ? {
                name: match.name,
                state: match.state || "",
                country: match.country,
                lat: match.lat,
                lon: match.lon
            } : { lat, lon };
        }

        createCacheKey(location) {
            if (location.name) {
                return "city:" + location.name.toLowerCase() + ":" + (location.country || "");
            }
            return "coords:" + Number(location.lat).toFixed(3) + ":" + Number(location.lon).toFixed(3);
        }

        getCached(cacheKey) {
            const cache = this.storage.read(this.cacheKey, {});
            const entry = cache[cacheKey];
            if (!entry) {
                return null;
            }

            if (Date.now() - entry.cachedAt > this.config.cacheDurationMs) {
                delete cache[cacheKey];
                this.storage.write(this.cacheKey, cache);
                return null;
            }

            return entry;
        }

        saveCache(cacheKey, payload) {
            const cache = this.storage.read(this.cacheKey, {});
            cache[cacheKey] = payload;
            this.storage.write(this.cacheKey, cache);
        }

        async fetchJson(url) {
            if (!this.config.openWeatherApiKey || this.config.openWeatherApiKey === "YOUR_OPENWEATHERMAP_API_KEY") {
                throw new Error("Missing OpenWeatherMap API key. Add it in js/config.js or inject it before app load.");
            }

            const response = await fetch(url);
            if (!response.ok) {
                if (response.status === 401) {
                    throw new Error("Invalid API key. Verify your OpenWeatherMap credentials.");
                }
                if (response.status === 404) {
                    throw new Error("Weather data not found for this location.");
                }
                throw new Error("API request failed with status " + response.status + ".");
            }

            return response.json();
        }
    }

    window.WeatherService = WeatherService;
})();
