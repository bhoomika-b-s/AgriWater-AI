"use client";

import { useState } from "react";
import { useFarm } from "@/context/FarmContext";
import { useWeather } from "@/hooks/useWeather";
import { calculateWaterRequirement, formatLitres } from "@/lib/water";
import PageHeading from "@/components/PageHeading";

const SUGGESTIONS = [
  "Should I irrigate my crop today?",
  "How can I save water on my farm?",
  "Explain my water requirement in simple words.",
  "What should I consider when rain is forecast?",
];

export default function AssistantPage() {
  const { selectedFarm } = useFarm();
  const { weather } = useWeather(selectedFarm?.location);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask(value = question) {
    const cleanQuestion = value.trim();
    if (!cleanQuestion || loading || !selectedFarm) return;
    setMessages((current) => [...current, { role: "user", text: cleanQuestion }]);
    setQuestion("");
    setLoading(true);
    setError("");
    const estimate = calculateWaterRequirement(selectedFarm, weather?.daily?.[0] || null);
    try {
      const response = await fetch("/api/ai-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: cleanQuestion,
          farm: selectedFarm,
          estimate: {
            estimatedLitres: estimate.litres,
            cropWaterUseMm: Number(estimate.cropUse.toFixed(2)),
            effectiveRainMm: Number(estimate.effectiveRain.toFixed(2)),
            referenceEvapotranspirationMm: estimate.eto,
            cropCoefficient: estimate.kc,
            irrigationEfficiency: estimate.efficiency,
            isFallbackEstimate: estimate.isFallback,
          },
          weather: weather ? {
            location: weather.location?.name,
            current: weather.current,
            todayForecast: weather.daily?.[0],
          } : { status: "Weather data is not available" },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The AI assistant could not respond.");
      setMessages((current) => [...current, { role: "assistant", text: result.reply }]);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    ask();
  }

  return (
    <>
      <PageHeading eyebrow="AI-powered guidance" title="Ask AgriWater AI" description="Get practical irrigation guidance based on your selected crop, farm size, calculated water estimate and local weather." />
      <div className="grid gap-5 xl:grid-cols-[1fr_300px]">
        <section className="flex min-h-[620px] flex-col overflow-hidden rounded-2xl border border-[#e5ece5] bg-white card-shadow">
          <div className="flex items-center gap-3 border-b border-[#edf1ed] bg-[#fbfdfb] p-4 sm:p-5"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#e7f4e9] text-xl">✳</div><div><div className="text-sm font-extrabold text-[#294632]">AgriWater AI Assistant</div><div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[#89968d]"><span className="h-1.5 w-1.5 rounded-full bg-[#50a56d]"/> Gemini-powered · Farm-aware guidance</div></div></div>
          <div className="flex-1 space-y-4 overflow-y-auto bg-[#fbfdfb] p-4 sm:p-6">
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#e5ece5] bg-white p-4 text-[12px] leading-6 text-[#5d7063] shadow-sm">Hello! I can help you understand your crop's estimated water requirement, plan irrigation around the forecast and find ways to reduce water waste. What would you like to know?</div>
            {messages.map((message, index) => <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] whitespace-pre-wrap rounded-2xl p-4 text-[12px] leading-6 ${message.role === "user" ? "rounded-tr-sm bg-[#237a4b] text-white" : "rounded-tl-sm border border-[#e5ece5] bg-white text-[#5d7063] shadow-sm"}`}>{message.text}</div></div>)}
            {loading && <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-[#e5ece5] bg-white p-4 text-xs text-[#829087]">AgriWater AI is preparing advice…</div>}
            {error && <div className="rounded-xl border border-[#f0ded9] bg-[#fff8f6] p-3 text-[11px] leading-5 text-[#a45e51]">{error}</div>}
          </div>
          {messages.length === 0 && <div className="border-t border-[#edf1ed] bg-white px-4 pt-4"><div className="mb-2 text-[9px] font-bold uppercase tracking-[0.15em] text-[#9aa79d]">Try asking</div><div className="flex flex-wrap gap-2">{SUGGESTIONS.map((suggestion) => <button key={suggestion} onClick={() => ask(suggestion)} disabled={loading || !selectedFarm} className="rounded-full border border-[#e1eae1] bg-[#fbfdfb] px-3 py-2 text-left text-[10px] text-[#617566] transition hover:border-[#a9cfb2] hover:bg-[#eff7f0] disabled:opacity-50">{suggestion}</button>)}</div></div>}
          <form onSubmit={submit} className="border-t border-[#edf1ed] bg-white p-4 sm:p-5"><div className="flex items-end gap-2"><textarea value={question} onChange={(event) => setQuestion(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(event); } }} rows={2} maxLength={1200} placeholder="Ask about your crop, water need or irrigation plan…" className="min-h-[48px] flex-1 resize-y rounded-xl border border-[#e1e9e1] bg-[#fbfdfb] px-3 py-3 text-xs leading-5 text-[#31543b] outline-none focus:border-[#79b98b]"/><button disabled={loading || !question.trim() || !selectedFarm} className="rounded-xl bg-[#237a4b] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#185b37] disabled:cursor-not-allowed disabled:opacity-40">{loading ? "…" : "Send ↗"}</button></div><div className="mt-2 text-[9px] text-[#a0aaa2]">Press Enter to send · Shift + Enter for a new line</div></form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-[#dcebe0] bg-gradient-to-br from-[#eef8ef] to-white p-5"><div className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#6b9775]">Farm context</div><h3 className="mt-2 text-base font-extrabold text-[#294632]">{selectedFarm?.name || "No farm selected"}</h3><div className="mt-3 space-y-2 text-[11px] text-[#718176]"><div className="flex justify-between gap-2"><span>Crop</span><strong className="text-[#31543b]">{selectedFarm?.crop || "—"}</strong></div><div className="flex justify-between gap-2"><span>Area</span><strong className="text-[#31543b]">{selectedFarm?.area || "—"} acres</strong></div><div className="flex justify-between gap-2"><span>Stage</span><strong className="text-[#31543b]">{selectedFarm?.stage || "—"}</strong></div><div className="flex justify-between gap-2"><span>Location</span><strong className="max-w-[140px] truncate text-[#31543b]">{selectedFarm?.location || "—"}</strong></div></div><div className="mt-4 border-t border-[#dcebe0] pt-3"><div className="text-[9px] text-[#8aa18e]">Current estimated water need</div><div className="mt-1 text-xl font-extrabold text-[#237a4b]">{selectedFarm ? formatLitres(calculateWaterRequirement(selectedFarm, weather?.daily?.[0] || null).litres) : "—"}</div></div></div>
          <div className="rounded-2xl border border-[#e5ece5] bg-white p-5"><div className="text-sm font-extrabold text-[#294632]">Good to know</div><p className="mt-2 text-[11px] leading-5 text-[#849188]">AI suggestions are guidance, not sensor readings. Check soil moisture and local agricultural advice before changing your watering routine.</p></div>
          <div className="rounded-2xl border border-[#e5ece5] bg-white p-5"><div className="text-sm font-extrabold text-[#294632]">AI provider</div><div className="mt-2 text-[11px] text-[#728177]">Google Gemini API</div><div className="mt-1 text-[10px] text-[#9aa79d]">Model: gemini-3.6-flash by default</div><div className="mt-3 text-[9px] leading-5 text-[#9aa79d]">Your API key is stored on the server in an environment variable. It is not sent to the browser.</div></div>
        </aside>
      </div>
    </>
  );
}
