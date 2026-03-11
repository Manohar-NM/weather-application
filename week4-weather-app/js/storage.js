(function () {
    class StorageService {
        constructor(prefix) {
            this.prefix = prefix;
        }

        read(key, fallback) {
            try {
                const rawValue = localStorage.getItem(this.prefix + key);
                return rawValue ? JSON.parse(rawValue) : fallback;
            } catch (error) {
                return fallback;
            }
        }

        write(key, value) {
            try {
                localStorage.setItem(this.prefix + key, JSON.stringify(value));
            } catch (error) {
                console.warn("Storage write failed", error);
            }
        }

        remove(key) {
            try {
                localStorage.removeItem(this.prefix + key);
            } catch (error) {
                console.warn("Storage remove failed", error);
            }
        }
    }

    window.StorageService = StorageService;
})();
