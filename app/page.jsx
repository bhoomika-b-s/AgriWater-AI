"use client";

import Link from "next/link";
import { useState } from "react";
import { useFarm } from "@/context/FarmContext";
import { useWeather } from "@/hooks/useWeather";
import { calculateWaterRequirement, formatLitres, getWeatherEmoji, getWeatherLabel } from "@/lib/water";
import PageHeading from "@/components/PageHeading";
import StatCard from "@/components/StatCard";
import WeatherPanel from "@/components/WeatherPanel";
import SimpleBarChart from "@/components/SimpleBarChart";

export default function DashboardPage() {
  const { selectedFarm, farms, waterLogs, logWaterUsage } = useFarm();
  const { weather, loading, error } = useWeather(selectedFarm?.location);
  const [actualUsage, setActualUsage] = useState("");
  const [notice, setNotice] = useState("");
  const today = weather?.daily?.[0] || null;
  const estimate = calculateWaterRequirement(selectedFarm, today);
  const todayLogs = waterLogs.filter((log) => log.farmId === selectedFarm?.id && new Date(log.date).toDateString() === new Date().toDateString());
  const actualToday = todayLogs.reduce((sum, log) => sum + log.litres, 0);
  const chartData = (weather?.daily || []).slice(0, 5).map((day) => ({
    label: new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short" }),
    value: calculateWaterRequirement(selectedFarm, day)?.litres || 0,
  }));

  function saveUsage(event) {
    event.preventDefault();
    const value = Number(actualUsage);
    if (!Number.isFinite(value) || value <= 0) return;
    logWaterUsage(value);
    setActualUsage("");
    setNotice("Water usage saved in this browser.");
    setTimeout(() => setNotice(""), 3000);
  }

  return (
    <>
      <PageHeading eyebrow="Farm overview" title="Good day, farmer 🌿" description="Here is your farm's water outlook and the next best action." action={<Link href="/farms" className="rounded-xl bg-[#237a4b] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#185b37]">＋ Add a farm</Link>} />

      {!selectedFarm ? (
        <div className="rounded-2xl border border-dashed border-[#cbdccc] bg-white p-10 text-center"><div className="text-4xl">🌱</div><h2 className="mt-3 font-bold">Add your first farm</h2><p className="mt-1 text-sm text-[#839087]">Add crop and location details to see water estimates.</p><Link href="/farms" className="mt-4 inline-block rounded-xl bg-[#237a4b] px-4 py-2 text-sm font-bold text-white">Add farm details</Link></div>
      ) : (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Farm area" value={`${selectedFarm.area} acres`} note="Selected farm" icon="▧" tone="green" />
            <StatCard label="Estimated water today" value={formatLitres(estimate?.litres)} note={estimate?.isFallback ? "Fallback estimate until weather loads" : "Weather-adjusted crop estimate"} icon="💧" tone="blue" />
            <StatCard label="Water logged today" value={formatLitres(actualToday)} note="Entered by you" icon="◷" tone="purple" />
            <StatCard label="Crop & stage" value={selectedFarm.crop} note={`${selectedFarm.stage} stage · ${selectedFarm.soil}`} icon="♧" tone="amber" />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-5">
              <WeatherPanel weather={weather} loading={loading} error={error} />
              <div className="rounded-2xl border border-[#e4ece4] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#3a9660]">Today's irrigation guide</div><h2 className="mt-1 text-lg font-extrabold text-[#294632]">{estimate.litres > 0 ? "Plan a measured watering" : "Rain may cover today's need"}</h2></div>
                  <span className="rounded-full bg-[#edf7ef] px-3 py-1 text-[10px] font-bold text-[#28794a]">{estimate.isFallback ? "Approximate" : "Weather based"}</span>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#f7faf7] p-3"><div className="text-[10px] text-[#89968d]">Crop water use</div><div className="mt-1 text-lg font-bold text-[#31543b]">{estimate.cropUse.toFixed(1)} mm</div></div>
                  <div className="rounded-xl bg-[#f7faf7] p-3"><div className="text-[10px] text-[#89968d]">Effective rain</div><div className="mt-1 text-lg font-bold text-[#31543b]">{estimate.effectiveRain.toFixed(1)} mm</div></div>
                  <div className="rounded-xl bg-[#f7faf7] p-3"><div className="text-[10px] text-[#89968d]">Irrigation efficiency</div><div className="mt-1 text-lg font-bold text-[#31543b]">{Math.round(estimate.efficiency * 100)}%</div></div>
                </div>
                <p className="mt-4 text-[11px] leading-5 text-[#7d8a80]">Estimated gross water: <strong className="text-[#31543b]">{formatLitres(estimate.litres)}</strong>. Check the soil near the crop roots before irrigating. This estimate does not measure actual soil moisture.</p>
                <Link href="/irrigation" className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#237a4b]">View 7-day irrigation plan <span>→</span></Link>
              </div>
              <SimpleBarChart data={chartData} title="Water need for the next 5 days" subtitle="Estimated litres for this farm · based on forecast weather" />
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#dcebe0] bg-gradient-to-br from-[#1d6d40] to-[#2e8b58] p-6 text-white">
                <div className="flex items-center justify-between"><div className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">Your selected farm</div><span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold">Active</span></div>
                <h2 className="mt-3 text-[22px] font-extrabold">{selectedFarm.name}</h2>
                <p className="mt-1 text-xs text-white/70">⌖ {selectedFarm.location}</p>
                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-4">
                  <div><div className="text-[10px] text-white/60">Crop</div><div className="mt-1 text-sm font-bold">{selectedFarm.crop}</div></div>
                  <div><div className="text-[10px] text-white/60">Irrigation</div><div className="mt-1 text-sm font-bold">{selectedFarm.irrigation}</div></div>
                  <div><div className="text-[10px] text-white/60">Soil</div><div className="mt-1 text-sm font-bold">{selectedFarm.soil}</div></div>
                  <div><div className="text-[10px] text-white/60">Growth stage</div><div className="mt-1 text-sm font-bold">{selectedFarm.stage}</div></div>
                </div>
                <Link href="/farms" className="mt-5 inline-block rounded-xl bg-white px-4 py-2 text-[11px] font-bold text-[#216b40]">Manage farms</Link>
              </div>

              <div className="rounded-2xl border border-[#e6ede6] bg-white p-5">
                <div className="flex items-center justify-between"><h3 className="text-sm font-extrabold text-[#294632]">Record actual water use</h3><span className="text-lg">📝</span></div>
                <p className="mt-1 text-[11px] leading-5 text-[#8a988e]">Enter the amount you actually used. This will appear in Analytics.</p>
                <form onSubmit={saveUsage} className="mt-4 flex gap-2">
                  <input type="number" min="1" step="1" required value={actualUsage} onChange={(event) => setActualUsage(event.target.value)} placeholder="Litres used" className="min-w-0 flex-1 rounded-xl border border-[#e2eae2] bg-[#fbfdfb] px-3 py-2.5 text-sm outline-none focus:border-[#79b98b]" />
                  <button className="rounded-xl bg-[#237a4b] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#185b37]">Save</button>
                </form>
                {notice && <div className="mt-2 text-[10px] font-semibold text-[#237a4b]">{notice}</div>}
              </div>

              <div className="rounded-2xl border border-[#e6ede6] bg-white p-5">
                <h3 className="text-sm font-extrabold text-[#294632]">Quick tools</h3>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Link href="/assistant" className="rounded-xl bg-[#f4f8f4] p-3 transition hover:bg-[#eaf5ed]"><div className="text-xl">✳</div><div className="mt-2 text-[11px] font-bold text-[#31543b]">Ask AgriWater AI</div><div className="mt-1 text-[9px] text-[#8b988e]">Get crop-aware advice</div></Link>
                  <Link href="/weather" className="rounded-xl bg-[#f4f8f4] p-3 transition hover:bg-[#eaf5ed]"><div className="text-xl">🌦️</div><div className="mt-2 text-[11px] font-bold text-[#31543b]">Check forecast</div><div className="mt-1 text-[9px] text-[#8b988e]">See the next 7 days</div></Link>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      {farms.length > 1 && <div className="mt-7 text-[10px] text-[#9aa79d]">You have {farms.length} farms saved in this browser. Change the active farm from the selector in the top bar.</div>}
    </>
  );
}
