export default function StatCard({ label, value, note, icon, tone = "green" }) {
  const tones = {
    green: "bg-[#eaf5ed] text-[#237a4b]",
    blue: "bg-[#eaf3f8] text-[#397b9b]",
    amber: "bg-[#fbf3e5] text-[#b17b2d]",
    purple: "bg-[#f2eef9] text-[#8064a8]",
  };
  return (
    <div className="card-shadow rounded-2xl border border-[#e7eee7] bg-white p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[11px] font-semibold text-[#87948a]">{label}</div>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${tones[tone] || tones.green}`}>{icon}</div>
      </div>
      <div className="mt-3 text-[25px] font-extrabold tracking-tight text-[#203c2b]">{value}</div>
      <div className="mt-1 text-[10px] text-[#93a096]">{note}</div>
    </div>
  );
}
