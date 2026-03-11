(function () {
    const config = window.WEATHER_APP_CONFIG;
    const storage = new window.StorageService("week4-weather-app:");
    const service = new window.WeatherService(config, storage);
    const ui = new window.WeatherUI();

    const FAVORITES_KEY = "favorites";
    let autocompleteResults = [];
    let activeAutocompleteIndex = -1;
    let lastBundle = null;
    let selectedLocation = null;

    function getFavorites() {
        return storage.read(FAVORITES_KEY, []);
    }

    function saveFavorites(favorites) {
        storage.write(FAVORITES_KEY, favorites.slice(0, config.maxFavorites));
        ui.renderFavorites(getFavorites());
    }

    function isFavorite(location) {
        return Boolean(location) && getFavorites().some((item) => item.name === location.name && item.country === location.country);
    }

    function toggleFavorite() {
        if (!selectedLocation) {
            return;
        }

        const favorites = getFavorites();
        if (isFavorite(selectedLocation)) {
            saveFavorites(favorites.filter((item) => !(item.name === selectedLocation.name && item.country === selectedLocation.country)));
        } else {
            favorites.unshift(selectedLocation);
            saveFavorites(favorites);
        }

        if (lastBundle) {
            bindFavoriteButton(ui.renderCurrentWeather(lastBundle, isFavorite(selectedLocation)));
            ui.renderForecast(lastBundle.forecast);
        }
    }

    function bindFavoriteButton(button) {
        if (button) {
            button.addEventListener("click", toggleFavorite);
        }
    }

    async function renderBundle(bundle) {
        lastBundle = bundle;
        selectedLocation = {
            name: bundle.location.name,
            country: bundle.location.country,
            lat: bundle.location.lat,
            lon: bundle.location.lon
        };

        bindFavoriteButton(ui.renderCurrentWeather(bundle, isFavorite(selectedLocation)));
        ui.renderForecast(bundle.forecast);
        ui.showStatus("success", "Weather updated for " + bundle.location.name + ".");
    }

    async function loadWeatherForLocation(location) {
        ui.showLoading("Fetching weather");
        try {
            const bundle = await service.getWeatherBundleByCoords(location);
            await renderBundle(bundle);
        } catch (error) {
            ui.clearWeatherCards();
            ui.showStatus("error", error.message);
        }
    }

    async function searchByText(query) {
        if (!query || !query.trim()) {
            ui.showStatus("error", "Enter a city name to search.");
            return;
        }

        ui.showLoading("Searching for " + query.trim());
        try {
            const bundle = await service.getWeatherBundleByCity(query.trim());
            await renderBundle(bundle);
        } catch (error) {
            ui.clearWeatherCards();
            ui.showStatus("error", error.message);
        } finally {
            ui.clearAutocomplete();
        }
    }

    async function handleAutocomplete(query) {
        if (!query || query.trim().length < 2) {
            autocompleteResults = [];
            activeAutocompleteIndex = -1;
            ui.clearAutocomplete();
            return;
        }

        try {
            autocompleteResults = await service.searchCities(query.trim());
            activeAutocompleteIndex = -1;
            ui.renderAutocomplete(autocompleteResults, activeAutocompleteIndex);
        } catch (error) {
            autocompleteResults = [];
            activeAutocompleteIndex = -1;
            ui.clearAutocomplete();
        }
    }

    function updateUnit(unit) {
        ui.setUnit(unit);
        if (lastBundle) {
            bindFavoriteButton(ui.renderCurrentWeather(lastBundle, isFavorite(selectedLocation)));
            ui.renderForecast(lastBundle.forecast);
        }
    }

    function attachEvents() {
        ui.dom.searchButton.addEventListener("click", () => searchByText(ui.dom.searchInput.value));
        ui.dom.searchInput.addEventListener("input", (event) => handleAutocomplete(event.target.value));
        ui.dom.searchInput.addEventListener("keydown", (event) => {
            if (!autocompleteResults.length) {
                if (event.key === "Enter") {
                    searchByText(ui.dom.searchInput.value);
                }
                return;
            }

            if (event.key === "ArrowDown") {
                event.preventDefault();
                activeAutocompleteIndex = (activeAutocompleteIndex + 1) % autocompleteResults.length;
                ui.renderAutocomplete(autocompleteResults, activeAutocompleteIndex);
            } else if (event.key === "ArrowUp") {
                event.preventDefault();
                activeAutocompleteIndex = (activeAutocompleteIndex - 1 + autocompleteResults.length) % autocompleteResults.length;
                ui.renderAutocomplete(autocompleteResults, activeAutocompleteIndex);
            } else if (event.key === "Enter") {
                event.preventDefault();
                if (activeAutocompleteIndex >= 0) {
                    const location = autocompleteResults[activeAutocompleteIndex];
                    ui.dom.searchInput.value = [location.name, location.state, location.country].filter(Boolean).join(", ");
                    ui.clearAutocomplete();
                    loadWeatherForLocation(location);
                } else {
                    searchByText(ui.dom.searchInput.value);
                }
            } else if (event.key === "Escape") {
                ui.clearAutocomplete();
            }
        });

        ui.dom.autocompleteList.addEventListener("click", (event) => {
            const button = event.target.closest(".autocomplete-item");
            if (!button) {
                return;
            }

            const location = {
                name: button.dataset.name,
                country: button.dataset.country,
                state: button.dataset.state,
                lat: Number(button.dataset.lat),
                lon: Number(button.dataset.lon)
            };
            ui.dom.searchInput.value = [location.name, location.state, location.country].filter(Boolean).join(", ");
            ui.clearAutocomplete();
            loadWeatherForLocation(location);
        });

        ui.dom.unitToggle.addEventListener("click", (event) => {
            const button = event.target.closest(".unit-button");
            if (!button) {
                return;
            }
            updateUnit(button.dataset.unit);
        });

        ui.dom.favoritesList.addEventListener("click", (event) => {
            const button = event.target.closest(".favorite-chip");
            if (!button) {
                return;
            }
            loadWeatherForLocation({
                name: button.dataset.name,
                country: button.dataset.country,
                lat: Number(button.dataset.lat),
                lon: Number(button.dataset.lon)
            });
        });

        ui.dom.clearFavoritesButton.addEventListener("click", () => saveFavorites([]));

        ui.dom.locationButton.addEventListener("click", () => {
            if (!navigator.geolocation) {
                ui.showStatus("error", "Geolocation is not supported in this browser.");
                return;
            }

            ui.showLoading("Detecting your location");
            navigator.geolocation.getCurrentPosition(async (position) => {
                try {
                    const location = await service.reverseGeocode(position.coords.latitude, position.coords.longitude);
                    loadWeatherForLocation(location);
                } catch (error) {
                    ui.showStatus("error", error.message);
                }
            }, () => {
                ui.showStatus("error", "Location access was denied.");
            });
        });

        document.addEventListener("click", (event) => {
            if (!event.target.closest(".search-block")) {
                ui.clearAutocomplete();
            }
        });
    }

    function init() {
        ui.renderFavorites(getFavorites());
        ui.setUnit("metric");
        attachEvents();
        ui.dom.searchInput.value = config.defaultCity;
    }

    init();
})();
