"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFarm } from "@/context/FarmContext";

const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: "⌂" },
  { href: "/farms", label: "My farms", icon: "♧" },
  { href: "/irrigation", label: "Irrigation plan", icon: "◉" },
  { href: "/weather", label: "Weather", icon: "☼" },
  { href: "/assistant", label: "AI assistant", icon: "✳" },
  { href: "/analytics", label: "Analytics", icon: "▥" },
];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const { selectedFarm, farms, setSelectedFarmId } = useFarm();

  return (
    <div className="min-h-screen lg:flex">
      <aside className="hidden w-[250px] shrink-0 flex-col border-r border-[#e5ece5] bg-white px-5 py-6 lg:flex">
        <Link href="/" className="mb-9 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e5f4e9] text-2xl">🌱</div>
          <div>
            <div className="text-[17px] font-extrabold tracking-tight text-[#1e482f]">AgriWater <span className="text-[#30945a]">AI</span></div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a9a8d]">Smart irrigation</div>
          </div>
        </Link>

        <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa79d]">Workspace</div>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link key={item.href} href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition ${active ? "bg-[#eaf5ed] text-[#237a4b]" : "text-[#68786d] hover:bg-[#f5f8f4] hover:text-[#24583a]"}`}>
                <span className="flex h-6 w-6 items-center justify-center text-lg">{item.icon}</span>
                {item.label}
                {item.href === "/assistant" && <span className="ml-auto rounded-full bg-[#d9f0e0] px-2 py-0.5 text-[9px] font-bold text-[#237a4b]">AI</span>}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl bg-[#f1f7f1] p-4">
          <div className="mb-2 text-xl">💧</div>
          <div className="text-[13px] font-bold text-[#31543b]">Every drop counts</div>
          <p className="mt-1 text-[11px] leading-5 text-[#718176]">Use weather-aware estimates to plan irrigation and reduce unnecessary watering.</p>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-[#e5ece5] bg-white/90 px-4 py-3 backdrop-blur-xl sm:px-7 lg:px-9">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4">
            <div className="flex items-center gap-3 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e5f4e9] text-xl">🌱</div>
              <div className="font-extrabold text-[#1e482f]">AgriWater <span className="text-[#30945a]">AI</span></div>
            </div>
            <div className="hidden text-sm font-semibold text-[#718176] lg:block">Smart water planning for your farm</div>
            <div className="ml-auto flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <div className="text-[11px] font-bold text-[#2c4634]">Active farm</div>
                <div className="max-w-[180px] truncate text-[10px] text-[#839087]">{selectedFarm?.name || "No farm selected"}</div>
              </div>
              <select value={selectedFarm?.id || ""} onChange={(event) => setSelectedFarmId(event.target.value)}
                className="max-w-[170px] rounded-xl border border-[#e1e9e1] bg-[#fbfdfb] px-3 py-2 text-xs font-semibold text-[#31543b] outline-none focus:border-[#72b88a] sm:max-w-[220px]">
                {farms.map((farm) => <option key={farm.id} value={farm.id}>{farm.name}</option>)}
                {farms.length === 0 && <option value="">No farms added</option>}
              </select>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f3e9] text-sm font-bold text-[#237a4b]">F</div>
            </div>
          </div>
          <nav className="nav-scroll mt-3 flex gap-1 overflow-x-auto lg:hidden">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return <Link key={item.href} href={item.href} className={`shrink-0 rounded-lg px-3 py-2 text-[11px] font-semibold ${active ? "bg-[#eaf5ed] text-[#237a4b]" : "text-[#718176] hover:bg-[#f5f8f4]"}`}>{item.icon} <span className="ml-1">{item.label}</span></Link>;
            })}
          </nav>
        </header>
        <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8 lg:px-9 lg:py-9">{children}</div>
        <footer className="px-4 pb-7 text-center text-[10px] text-[#9aa79d] sm:px-7">AgriWater AI · Weather data by Open-Meteo · Estimates are for planning support and should be checked against field conditions.</footer>
      </main>
    </div>
  );
}
