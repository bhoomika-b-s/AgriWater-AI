"use client";

import { useCallback, useEffect, useState } from "react";

export function useWeather(location) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!location) {
      setWeather(null);
      setError("");
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    async function loadWeather() {
      setWeather(null);
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/weather?location=${encodeURIComponent(location)}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load weather right now.");
        setWeather(result);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message || "Weather service is unavailable.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadWeather();
    return () => controller.abort();
  }, [location, refreshKey]);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);
  return { weather, loading, error, refresh };
}
