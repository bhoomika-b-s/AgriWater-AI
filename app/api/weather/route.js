import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const locationQuery = (searchParams.get("location") || "Mangalore, India").trim();
  if (!locationQuery) return NextResponse.json({ error: "Please provide a farm location." }, { status: 400 });

  try {
    const geoUrl = new URL("https://geocoding-api.open-meteo.com/v1/search");
    geoUrl.searchParams.set("name", locationQuery.split(",")[0].trim());
    geoUrl.searchParams.set("count", "10");
    geoUrl.searchParams.set("language", "en");
    geoUrl.searchParams.set("format", "json");

    const geoResponse = await fetch(geoUrl, { next: { revalidate: 3600 } });
    if (!geoResponse.ok) throw new Error("The location service could not be reached.");
    const geoData = await geoResponse.json();
    const results = geoData.results || [];
    const place = results.find((item) => item.country_code === "IN") || results[0];
    if (!place) return NextResponse.json({ error: `Could not find ${locationQuery}. Try a nearby town or city name.` }, { status: 404 });

    const forecastUrl = new URL("https://api.open-meteo.com/v1/forecast");
    forecastUrl.searchParams.set("latitude", String(place.latitude));
    forecastUrl.searchParams.set("longitude", String(place.longitude));
    forecastUrl.searchParams.set("current", "temperature_2m,relative_humidity_2m,precipitation,weather_code");
    forecastUrl.searchParams.set("daily", "temperature_2m_max,precipitation_sum,et0_fao_evapotranspiration,weather_code");
    forecastUrl.searchParams.set("timezone", "auto");
    forecastUrl.searchParams.set("forecast_days", "7");

    const forecastResponse = await fetch(forecastUrl, { next: { revalidate: 1800 } });
    if (!forecastResponse.ok) throw new Error("The weather service could not return a forecast.");
    const forecast = await forecastResponse.json();

    const daily = (forecast.daily?.time || []).map((date, index) => ({
      date,
      temperature_2m_max: forecast.daily.temperature_2m_max?.[index] ?? null,
      precipitation_sum: forecast.daily.precipitation_sum?.[index] ?? 0,
      et0_fao_evapotranspiration: forecast.daily.et0_fao_evapotranspiration?.[index] ?? null,
      weather_code: forecast.daily.weather_code?.[index] ?? 0,
    }));

    return NextResponse.json({
      location: { name: `${place.name}${place.admin1 ? `, ${place.admin1}` : ""}`, country: place.country },
      current: forecast.current,
      daily,
      timezone: forecast.timezone,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Weather API error:", error);
    return NextResponse.json({ error: error.message || "Could not load weather. Please try again." }, { status: 502 });
  }
}
