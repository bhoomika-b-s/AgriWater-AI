"use client";

import { useMemo } from "react";
import { useFarm } from "@/context/FarmContext";
import { useWeather } from "@/hooks/useWeather";
import { calculateWaterRequirement, formatLitres } from "@/lib/water";
import PageHeading from "@/components/PageHeading";
import StatCard from "@/components/StatCard";
import SimpleBarChart from "@/components/SimpleBarChart";

export default function AnalyticsPage() {
  const { selectedFarm, waterLogs } = useFarm();
  const { weather } = useWeather(selectedFarm?.location);
  const farmLogs = waterLogs.filter((log) => log.farmId === selectedFarm?.id);
  const totalUsed = farmLogs.reduce((sum, log) => sum + Number(log.litres || 0), 0);
  const todayUsed = farmLogs.filter((log) => new Date(log.date).toDateString() === new Date().toDateString()).reduce((sum, log) => sum + Number(log.litres || 0), 0);
  const forecastData = (weather?.daily || []).slice(0, 7).map((day) => ({
    label: new Date(`${day.date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short" }),
    value: calculateWaterRequirement(selectedFarm, day)?.litres || 0,
  }));
  const recentLogs = useMemo(() => farmLogs.slice(0, 8), [farmLogs]);

  return (
    <>
      <PageHeading eyebrow="Usage insights" title="Water analytics" description="Compare the forecast water estimate with the actual amounts you record after irrigation." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total water logged" value={formatLitres(totalUsed)} note="For the selected farm" icon="💧" tone="blue" />
        <StatCard label="Logged today" value={formatLitres(todayUsed)} note="Based on entries you saved" icon="◷" tone="green" />
        <StatCard label="Recorded sessions" value={String(farmLogs.length)} note="Water-use entries" icon="▤" tone="purple" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <SimpleBarChart data={forecastData} title="Forecast irrigation requirement" subtitle="Estimated gross litres for each of the next 7 days" />
        <div className="rounded-2xl border border-[#e6ede6] bg-white p-5">
          <h2 className="text-sm font-extrabold text-[#294632]">Recent water-use entries</h2><p className="mt-1 text-[10px] text-[#8b988e]">Actual usage entered manually by you</p>
          {recentLogs.length === 0 ? <div className="py-12 text-center"><div className="text-3xl">📝</div><div className="mt-3 text-xs font-bold text-[#52675a]">No usage recorded yet</div><p className="mt-1 text-[10px] text-[#9aa79d]">Record actual water use from the Overview page.</p></div> : <div className="mt-4 divide-y divide-[#edf1ed]">{recentLogs.map((log) => <div key={log.id} className="flex items-center justify-between gap-3 py-3"><div><div className="text-xs font-bold text-[#405b48]">{new Date(log.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div><div className="mt-0.5 text-[9px] text-[#98a39a]">{new Date(log.date).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</div></div><div className="text-sm font-extrabold text-[#237a4b]">{formatLitres(log.litres)}</div></div>)}</div>}
        </div>
      </div>
      <div className="mt-6 rounded-2xl border border-[#e5ece5] bg-[#f0f6f0] p-5"><h2 className="text-sm font-extrabold text-[#31543b]">Understanding these charts</h2><p className="mt-2 text-[11px] leading-6 text-[#718176]">The forecast chart shows calculated irrigation estimates, not measured consumption. The usage entries are amounts you enter manually. The app does not currently use soil sensors, pump meters or automatic irrigation hardware, so it cannot measure real water use by itself.</p></div>
    </>
  );
}
