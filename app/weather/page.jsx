"use client";

import { useFarm } from "@/context/FarmContext";
import { useWeather } from "@/hooks/useWeather";
import { getWeatherEmoji, getWeatherLabel } from "@/lib/water";
import PageHeading from "@/components/PageHeading";
import WeatherPanel from "@/components/WeatherPanel";

export default function WeatherPage() {
  const { selectedFarm } = useFarm();
  const { weather, loading, error, refresh } = useWeather(selectedFarm?.location);
  const days = weather?.daily || [];
  return (
    <>
      <PageHeading eyebrow="Local forecast" title="Weather outlook" description="Weather information for the active farm location. Forecast data is used by the irrigation estimator." action={<button onClick={refresh} className="rounded-xl border border-[#e1e9e1] bg-white px-4 py-2.5 text-xs font-bold text-[#52715a] hover:bg-[#f7faf7]">↻ Refresh</button>} />
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-4">
          <WeatherPanel weather={weather} loading={loading} error={error} />
          <div className="rounded-2xl border border-[#e5ece5] bg-white p-5">
            <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#7b9d82]">Farm location</div>
            <div className="mt-2 text-lg font-extrabold text-[#294632]">{weather?.location?.name || selectedFarm?.location || "No farm selected"}</div>
            <p className="mt-2 text-[11px] leading-5 text-[#87948a]">Change the active farm from the selector at the top to view weather for another farm.</p>
            {weather?.fetchedAt && <div className="mt-3 text-[9px] text-[#a0aaa2]">Forecast checked: {new Date(weather.fetchedAt).toLocaleString("en-IN")}</div>}
          </div>
        </div>
        <div className="rounded-2xl border border-[#e5ece5] bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between"><div><h2 className="text-base font-extrabold text-[#294632]">7-day forecast</h2><p className="mt-1 text-[10px] text-[#8b988e]">Daily weather summary</p></div><span className="rounded-full bg-[#edf7ef] px-3 py-1 text-[9px] font-bold text-[#237a4b]">Open-Meteo</span></div>
          {loading && !weather && <div className="py-10 text-center text-xs text-[#8b988e]">Loading forecast…</div>}
          {error && !weather && <div className="mt-5 rounded-xl bg-[#fff8eb] p-3 text-xs text-[#916c36]">{error}</div>}
          <div className="mt-5 divide-y divide-[#edf1ed]">
            {days.map((day, index) => <div key={day.date} className="flex items-center justify-between gap-3 py-3"><div className="flex items-center gap-3"><span className="text-2xl">{getWeatherEmoji(day.weather_code)}</span><div><div className="text-xs font-bold text-[#405b48]">{index === 0 ? "Today" : new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short" })}</div><div className="mt-0.5 text-[10px] text-[#9aa79d]">{getWeatherLabel(day.weather_code)}</div></div></div><div className="text-right"><div className="text-xs font-bold text-[#405b48]">{day.temperature_2m_max ?? "—"}°C</div><div className="mt-0.5 text-[10px] text-[#6b91a7]">☔ {Number(day.precipitation_sum || 0).toFixed(1)} mm</div></div></div>)}
          </div>
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-[#e5ece5] bg-[#f0f6f0] p-4 text-[10px] leading-5 text-[#718176]">Weather forecasts can change. Check the latest local conditions before making irrigation decisions. Rain shown in a forecast does not guarantee that enough water will reach the crop roots.</div>
    </>
  );
}
