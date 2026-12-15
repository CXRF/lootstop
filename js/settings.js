// ==========================================
// LOOTSTOP - STORE SETTINGS CORE
// Version 1.0
// ==========================================

window.LootStopSettings = (() => {

    "use strict";

    const SETTINGS_API =
        "https://api.lootstop.xyz/settings";

    let currentSettings = null;
    let pendingRequest = null;

    async function getSettings(forceRefresh = false) {

        if (pendingRequest) {

            return pendingRequest;

        }

        if (currentSettings && !forceRefresh) {

            return currentSettings;

        }

        currentSettings = null;

        pendingRequest = (async () => {

            const controller = new AbortController();

            const timeout = setTimeout(
                () => controller.abort(),
                10000
            );

            try {

                const response = await fetch(
                    SETTINGS_API,
                    {
                        cache: "no-store",
                        signal: controller.signal
                    }
                );

                if (!response.ok) {

                    throw new Error(
                        "Unable to load store settings."
                    );

                }

                const data = await response.json();

                if (
                    data.success !== true ||
                    !data.settings ||
                    !["open", "closed"].includes(
                        data.settings.store_status
                    ) ||
                    typeof data.settings.maintenance_mode !== "boolean"
                ) {

                    throw new Error(
                        "Invalid store settings."
                    );

                }

                currentSettings = Object.freeze({
                    ...data.settings
                });

                return currentSettings;

            } catch (error) {

                currentSettings = null;

                console.error(
                    "LOOTSTOP SETTINGS ERROR:",
                    error.message
                );

                throw error;

            } finally {

                clearTimeout(timeout);

            }

        })();

        try {

            return await pendingRequest;

        } finally {

            pendingRequest = null;

        }

    }

    async function isStoreOpen() {

        try {

            const settings = await getSettings(true);

            return (
                settings.store_status === "open" &&
                settings.maintenance_mode === false
            );

        } catch (error) {

            return false;

        }

    }

    async function isMaintenanceMode() {

        const settings = await getSettings();

        return settings.maintenance_mode === true;

    }

    function getCachedSettings() {

        return currentSettings;

    }

    return Object.freeze({

        getSettings,
        isStoreOpen,
        isMaintenanceMode,
        getCachedSettings

    });

})();
