"use client";

export default function SimpleBarChart({ data = [], title = "Water estimate", subtitle = "Litres per day" }) {
  const max = Math.max(...data.map((item) => Number(item.value) || 0), 1);
  return (
    <div className="rounded-2xl border border-[#e6ede6] bg-white p-5">
      <div className="mb-5">
        <div className="text-sm font-bold text-[#294632]">{title}</div>
        <div className="mt-1 text-[10px] text-[#8b988e]">{subtitle}</div>
      </div>
      {data.length === 0 ? <div className="py-12 text-center text-xs text-[#9aa79d]">No chart data available.</div> : (
        <div className="flex h-[185px] items-end gap-2 sm:gap-4">
          {data.map((item, index) => {
            const height = Math.max((Number(item.value || 0) / max) * 135, 3);
            return (
              <div key={`${item.label}-${index}`} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <div className="text-[9px] font-semibold text-[#819087]">{Number(item.value || 0) > 999 ? `${(Number(item.value) / 1000).toFixed(1)}k` : Math.round(item.value || 0)}</div>
                <div className={`w-full max-w-[42px] rounded-t-lg ${index === 0 ? "bg-[#2c9259]" : "bg-[#cde8d3]"}`} style={{ height: `${height}px` }} title={`${Math.round(item.value || 0).toLocaleString("en-IN")} L`}/>
                <div className="truncate text-[9px] text-[#8c998f]">{item.label}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
