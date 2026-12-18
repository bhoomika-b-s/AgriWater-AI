import { getWeatherEmoji, getWeatherLabel } from "@/lib/water";

export default function WeatherPanel({ weather, loading, error, compact = false }) {
  if (loading && !weather) {
    return <div className="rounded-2xl border border-[#e4ece4] bg-white p-5"><div className="h-4 w-28 animate-pulse rounded bg-[#edf2ed]"/><div className="mt-4 h-10 w-32 animate-pulse rounded bg-[#edf2ed]"/><div className="mt-3 h-3 w-48 animate-pulse rounded bg-[#edf2ed]"/></div>;
  }
  if (error && !weather) {
    return <div className="rounded-2xl border border-[#f0e3ce] bg-[#fffaf1] p-5"><div className="text-sm font-bold text-[#94672d]">Weather unavailable</div><p className="mt-1 text-xs leading-5 text-[#8a7b64]">{error}</p><p className="mt-2 text-[10px] text-[#9b8b72]">The water calculator will use a clearly labelled fallback estimate.</p></div>;
  }
  if (!weather) return null;
  const current = weather.current;
  return (
    <div className={`relative overflow-hidden rounded-2xl border border-[#dcebe0] bg-gradient-to-br from-[#edf8ef] via-white to-[#e7f3f8] ${compact ? "p-5" : "p-6"}`}>
      <div className="absolute -right-7 -top-10 h-36 w-36 rounded-full bg-white/50 blur-2xl"/>
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#6e9279]">Current weather</div>
          <div className="mt-1 text-[12px] font-semibold text-[#476650]">{weather.location?.name || weather.locationName}</div>
          <div className="mt-4 flex items-center gap-3">
            <span className="text-4xl">{getWeatherEmoji(current?.weather_code)}</span>
            <div>
              <div className="text-[32px] font-extrabold leading-none tracking-tight text-[#234b32]">{Math.round(current?.temperature_2m ?? 0)}°C</div>
              <div className="mt-1 text-[11px] text-[#708477]">{getWeatherLabel(current?.weather_code)}</div>
            </div>
          </div>
        </div>
        <div className="space-y-3 pt-1 text-right">
          <div><div className="text-[10px] text-[#85958a]">Humidity</div><div className="text-sm font-bold text-[#31543b]">{current?.relative_humidity_2m ?? "—"}%</div></div>
          <div><div className="text-[10px] text-[#85958a]">Rain now</div><div className="text-sm font-bold text-[#31543b]">{current?.precipitation ?? 0} mm</div></div>
        </div>
      </div>
    </div>
  );
}
