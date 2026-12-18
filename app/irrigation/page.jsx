"use client";

import { useFarm } from "@/context/FarmContext";
import { useWeather } from "@/hooks/useWeather";
import { calculateWaterRequirement, formatLitres, getWeatherEmoji, getWeatherLabel } from "@/lib/water";
import PageHeading from "@/components/PageHeading";

export default function IrrigationPage() {
  const { selectedFarm } = useFarm();
  const { weather, loading, error, refresh } = useWeather(selectedFarm?.location);
  const days = weather?.daily || [];

  return (
    <>
      <PageHeading eyebrow="Daily planning" title="Irrigation plan" description="A 7-day water estimate that considers crop stage, irrigation method and forecast weather." action={<button onClick={refresh} className="rounded-xl border border-[#e1e9e1] bg-white px-4 py-2.5 text-xs font-bold text-[#52715a] hover:bg-[#f7faf7]">↻ Refresh weather</button>} />
      {selectedFarm && <div className="mb-5 rounded-2xl border border-[#dcebe0] bg-[#eff7f0] p-4 sm:flex sm:items-center sm:justify-between"><div><div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#6b9775]">Planning for</div><div className="mt-1 text-sm font-extrabold text-[#31543b]">{selectedFarm.name}</div><div className="mt-1 text-[11px] text-[#7d8e80]">{selectedFarm.crop} · {selectedFarm.area} acres · {selectedFarm.irrigation} irrigation</div></div><div className="mt-3 text-[11px] text-[#6f8374] sm:mt-0">Location: {weather?.location?.name || selectedFarm.location}</div></div>}

      {loading && !weather && <div className="rounded-2xl border border-[#e5ece5] bg-white p-8 text-sm text-[#839087]">Loading forecast and preparing the plan…</div>}
      {error && !weather && <div className="mb-4 rounded-xl bg-[#fff8eb] p-4 text-xs leading-5 text-[#916c36]">Weather could not be loaded: {error}. The table will use an approximate fallback estimate when forecast data is unavailable.</div>}

      {days.length > 0 && selectedFarm ? (
        <div className="space-y-4">
          {days.map((day, index) => {
            const estimate = calculateWaterRequirement(selectedFarm, day);
            const action = estimate.litres === 0 ? "Check soil before watering" : day.precipitation_sum >= 5 ? "Check soil after rainfall" : "Consider planned irrigation";
            return <div key={day.date} className={`rounded-2xl border bg-white p-4 card-shadow sm:p-5 ${index === 0 ? "border-[#b8d9c0]" : "border-[#e6ede6]"}`}>
              <div className="grid items-center gap-3 sm:grid-cols-[1.15fr_0.8fr_0.8fr_0.9fr_1.2fr]">
                <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f1f7f1] text-2xl">{getWeatherEmoji(day.weather_code)}</div><div><div className="text-xs font-extrabold text-[#294632]">{index === 0 ? "Today" : new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "long" })}</div><div className="mt-1 text-[10px] text-[#92a096]">{new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</div></div></div>
                <div><div className="text-[9px] text-[#99a49b]">Weather</div><div className="mt-1 text-xs font-semibold text-[#52675a]">{getWeatherLabel(day.weather_code)}</div><div className="text-[10px] text-[#8b988e]">{day.temperature_2m_max ?? "—"}°C max</div></div>
                <div><div className="text-[9px] text-[#99a49b]">Rain forecast</div><div className="mt-1 text-sm font-bold text-[#426d88]">{Number(day.precipitation_sum || 0).toFixed(1)} mm</div></div>
                <div><div className="text-[9px] text-[#99a49b]">Estimated water</div><div className="mt-1 text-sm font-extrabold text-[#237a4b]">{formatLitres(estimate.litres)}</div><div className="text-[9px] text-[#9aa79d]">gross irrigation</div></div>
                <div className="rounded-xl bg-[#f6faf6] px-3 py-2.5"><div className="text-[9px] font-bold uppercase tracking-wide text-[#7a9a80]">Suggested check</div><div className="mt-1 text-[10px] leading-4 text-[#627469]">{action}</div></div>
              </div>
            </div>;
          })}
        </div>
      ) : !loading && <div className="rounded-2xl border border-dashed border-[#cbdccc] bg-white p-10 text-center text-sm text-[#87948a]">Select a farm to see its irrigation plan.</div>}

      <div className="mt-6 rounded-2xl border border-[#e5ece5] bg-white p-5">
        <h2 className="text-sm font-extrabold text-[#294632]">How the estimate is calculated</h2>
        <p className="mt-2 text-[11px] leading-6 text-[#7e8d83]">The app estimates crop water use using <strong>ETc = ETo × Kc</strong>. It uses reference evapotranspiration from the weather forecast, a crop coefficient for the selected crop and growth stage, estimated effective rainfall, farm area and an assumed irrigation efficiency. One millimetre of water over one square metre equals one litre.</p>
        <p className="mt-2 text-[10px] leading-5 text-[#9aa79d]">This is a simplified planning estimate. Actual irrigation depends on soil moisture, local climate, field conditions, crop variety and local agricultural guidance. Rice and other crops with special water-management practices may need additional local adjustments.</p>
      </div>
    </>
  );
}
