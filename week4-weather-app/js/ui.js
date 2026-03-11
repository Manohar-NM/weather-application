(function () {
    class WeatherUI {
        constructor() {
            this.currentUnit = "metric";
            this.dom = {
                searchInput: document.getElementById("searchInput"),
                searchButton: document.getElementById("searchButton"),
                autocompleteList: document.getElementById("autocompleteList"),
                currentWeather: document.getElementById("currentWeather"),
                forecast: document.getElementById("forecast"),
                unitToggle: document.getElementById("unitToggle"),
                favoritesList: document.getElementById("favoritesList"),
                clearFavoritesButton: document.getElementById("clearFavoritesButton"),
                statusRegion: document.getElementById("statusRegion"),
                locationButton: document.getElementById("locationButton"),
                lastUpdatedText: document.getElementById("lastUpdatedText"),
                favoriteButtonTemplate: document.getElementById("favoriteButtonTemplate")
            };
        }

        setUnit(unit) {
            this.currentUnit = unit;
            const buttons = this.dom.unitToggle.querySelectorAll(".unit-button");
            buttons.forEach((button) => {
                button.classList.toggle("active", button.dataset.unit === unit);
            });
        }

        getUnitSymbol() {
            return this.currentUnit === "metric" ? "C" : "F";
        }

        convertTemperature(valueInCelsius) {
            if (this.currentUnit === "imperial") {
                return Math.round((valueInCelsius * 9) / 5 + 32);
            }
            return Math.round(valueInCelsius);
        }

        getSpeed(valueInMetersPerSecond) {
            if (this.currentUnit === "imperial") {
                return Math.round(valueInMetersPerSecond * 2.237) + " mph";
            }
            return Math.round(valueInMetersPerSecond) + " m/s";
        }

        getWeatherIcon(conditionId, iconCode) {
            if (conditionId >= 200 && conditionId < 300) return "icon-storm";
            if (conditionId >= 300 && conditionId < 600) return "icon-rain";
            if (conditionId >= 600 && conditionId < 700) return "icon-snow";
            if (conditionId >= 700 && conditionId < 800) return "icon-mist";
            if (conditionId === 800) return iconCode && iconCode.endsWith("n") ? "icon-night" : "icon-sun";
            return "icon-cloud";
        }

        updateTheme(iconCode) {
            document.body.classList.remove("day-mode", "night-mode");
            document.body.classList.add(iconCode && iconCode.endsWith("n") ? "night-mode" : "day-mode");
        }

        renderCurrentWeather(bundle, isFavorite) {
            const current = bundle.current;
            const weather = current.weather[0];
            const iconClass = this.getWeatherIcon(weather.id, weather.icon);
            const temp = this.convertTemperature(current.main.temp);
            const feelsLike = this.convertTemperature(current.main.feels_like);
            const sunrise = new Date(current.sys.sunrise * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            const sunset = new Date(current.sys.sunset * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            const updatedAt = new Date(bundle.cachedAt).toLocaleString();

            this.updateTheme(weather.icon);
            this.dom.lastUpdatedText.textContent = "Last updated: " + updatedAt + (bundle.fromCache ? " (loaded from cache)" : "");

            this.dom.currentWeather.innerHTML = [
                "<div class=\"current-overview\">",
                "  <div>",
                "    <div class=\"city-line\">",
                "      <h2>" + this.escapeHtml(current.name + ", " + current.sys.country) + "</h2>",
                "    </div>",
                "    <p class=\"timestamp\">Coordinates: " + current.coord.lat.toFixed(2) + ", " + current.coord.lon.toFixed(2) + "</p>",
                "    <div class=\"temperature-band\">",
                "      <div class=\"weather-symbol\"><i class=\"icon " + iconClass + "\"></i></div>",
                "      <div>",
                "        <div class=\"temperature-value\">" + temp + "°" + this.getUnitSymbol() + "</div>",
                "        <p class=\"condition-line\">" + this.escapeHtml(weather.description) + "</p>",
                "      </div>",
                "    </div>",
                "    <button class=\"favorite-action\" type=\"button\" id=\"favoriteToggleButton\">" + (isFavorite ? "Remove from Favorites" : "Save to Favorites") + "</button>",
                "  </div>",
                "  <div class=\"detail-grid\">",
                "    <div class=\"detail-card\"><span class=\"detail-label\">Feels Like</span><span class=\"detail-value\">" + feelsLike + "°" + this.getUnitSymbol() + "</span></div>",
                "    <div class=\"detail-card\"><span class=\"detail-label\">Humidity</span><span class=\"detail-value\">" + current.main.humidity + "%</span></div>",
                "    <div class=\"detail-card\"><span class=\"detail-label\">Wind</span><span class=\"detail-value\">" + this.getSpeed(current.wind.speed) + "</span></div>",
                "    <div class=\"detail-card\"><span class=\"detail-label\">Pressure</span><span class=\"detail-value\">" + current.main.pressure + " hPa</span></div>",
                "    <div class=\"detail-card\"><span class=\"detail-label\">Sunrise</span><span class=\"detail-value\">" + sunrise + "</span></div>",
                "    <div class=\"detail-card\"><span class=\"detail-label\">Sunset</span><span class=\"detail-value\">" + sunset + "</span></div>",
                "  </div>",
                "</div>"
            ].join("");

            return document.getElementById("favoriteToggleButton");
        }

        renderForecast(forecastData) {
            const dailyForecast = this.pickDailyForecasts(forecastData.list);
            this.dom.forecast.classList.remove("forecast-empty");
            this.dom.forecast.innerHTML = dailyForecast.map((entry) => {
                const date = new Date(entry.dt * 1000);
                const day = date.toLocaleDateString([], { weekday: "short" });
                const iconClass = this.getWeatherIcon(entry.weather[0].id, entry.weather[0].icon);
                const min = this.convertTemperature(entry.main.temp_min);
                const max = this.convertTemperature(entry.main.temp_max);
                return [
                    "<article class=\"forecast-card\">",
                    "  <p class=\"forecast-day\">" + day + "</p>",
                    "  <div class=\"forecast-icon\"><i class=\"icon " + iconClass + "\"></i></div>",
                    "  <div class=\"forecast-temp-row\"><span>" + max + "°</span><span>" + min + "°</span></div>",
                    "  <p class=\"forecast-desc\">" + this.escapeHtml(entry.weather[0].description) + "</p>",
                    "</article>"
                ].join("");
            }).join("");
        }

        pickDailyForecasts(items) {
            const byDate = new Map();
            items.forEach((item) => {
                const key = new Date(item.dt * 1000).toDateString();
                if (!byDate.has(key) && item.dt_txt.includes("12:00:00")) {
                    byDate.set(key, item);
                }
            });

            if (byDate.size < 5) {
                items.forEach((item) => {
                    const key = new Date(item.dt * 1000).toDateString();
                    if (!byDate.has(key)) {
                        byDate.set(key, item);
                    }
                });
            }

            return Array.from(byDate.values()).slice(0, 5);
        }

        renderFavorites(favorites) {
            this.dom.favoritesList.innerHTML = "";
            if (!favorites.length) {
                this.dom.favoritesList.innerHTML = "<p class=\"meta-text\">No favorites saved yet.</p>";
                return;
            }

            favorites.forEach((favorite) => {
                const fragment = this.dom.favoriteButtonTemplate.content.cloneNode(true);
                const button = fragment.querySelector("button");
                button.textContent = favorite.name + (favorite.country ? ", " + favorite.country : "");
                button.dataset.lat = favorite.lat;
                button.dataset.lon = favorite.lon;
                button.dataset.name = favorite.name;
                button.dataset.country = favorite.country;
                this.dom.favoritesList.appendChild(fragment);
            });
        }

        renderAutocomplete(items, activeIndex) {
            this.dom.autocompleteList.innerHTML = "";
            if (!items.length) {
                this.dom.autocompleteList.classList.remove("visible");
                return;
            }

            items.forEach((item, index) => {
                const li = document.createElement("li");
                const button = document.createElement("button");
                button.type = "button";
                button.className = "autocomplete-item" + (index === activeIndex ? " active" : "");
                button.dataset.lat = item.lat;
                button.dataset.lon = item.lon;
                button.dataset.name = item.name;
                button.dataset.country = item.country;
                button.dataset.state = item.state;
                button.textContent = [item.name, item.state, item.country].filter(Boolean).join(", ");
                li.appendChild(button);
                this.dom.autocompleteList.appendChild(li);
            });

            this.dom.autocompleteList.classList.add("visible");
        }

        clearAutocomplete() {
            this.dom.autocompleteList.innerHTML = "";
            this.dom.autocompleteList.classList.remove("visible");
        }

        showStatus(type, message) {
            this.dom.statusRegion.innerHTML = "<div class=\"status-message " + type + "\">" + message + "</div>";
        }

        showLoading(message) {
            this.showStatus("loading", message + " <span class=\"loading-dots\"><span></span><span></span><span></span></span>");
        }

        clearWeatherCards() {
            this.dom.currentWeather.innerHTML = "<p>Search for a city or use your location to load the latest weather.</p>";
            this.dom.forecast.className = "forecast-grid forecast-empty";
            this.dom.forecast.innerHTML = "<p>Forecast data will appear here after a successful search.</p>";
        }

        escapeHtml(value) {
            return String(value)
                .replaceAll("&", "&amp;")
                .replaceAll("<", "&lt;")
                .replaceAll(">", "&gt;")
                .replaceAll("\"", "&quot;")
                .replaceAll("'", "&#39;");
        }
    }

    window.WeatherUI = WeatherUI;
})();
