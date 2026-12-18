"use client";

import { useState } from "react";
import PageHeading from "@/components/PageHeading";
import { useFarm } from "@/context/FarmContext";
import { CROP_OPTIONS, SOIL_OPTIONS, STAGE_OPTIONS, IRRIGATION_OPTIONS } from "@/lib/constants";

const EMPTY_FORM = {
  name: "",
  location: "",
  area: "",
  crop: "Tomato",
  soil: "Loamy",
  stage: "Mid-season",
  irrigation: "Drip",
};

function Field({ label, children }) {
  return <label className="block"><span className="mb-1.5 block text-[11px] font-bold text-[#627469]">{label}</span>{children}</label>;
}

const inputClass = "w-full rounded-xl border border-[#e1e9e1] bg-[#fcfefc] px-3 py-2.5 text-sm text-[#31543b] outline-none transition focus:border-[#79b98b] focus:ring-2 focus:ring-[#e3f2e7]";

export default function FarmsPage() {
  const { farms, selectedFarmId, setSelectedFarmId, addFarm, updateFarm, deleteFarm } = useFarm();
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function startAdd() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
    setFormOpen(true);
  }

  function startEdit(farm) {
    setEditingId(farm.id);
    setForm({ ...farm, area: String(farm.area) });
    setError("");
    setFormOpen(true);
  }

  function submit(event) {
    event.preventDefault();
    if (!form.name.trim() || !form.location.trim() || Number(form.area) <= 0) {
      setError("Enter a farm name, location and an area greater than zero.");
      return;
    }
    const details = { ...form, name: form.name.trim(), location: form.location.trim(), area: Number(form.area) };
    if (editingId) updateFarm(editingId, details);
    else addFarm(details);
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
    setError("");
  }

  function remove(farm) {
    if (window.confirm(`Delete ${farm.name}?`)) deleteFarm(farm.id);
  }

  return (
    <>
      <PageHeading eyebrow="Farm management" title="My farms" description="Add your farm details once. AgriWater uses them to estimate crop water needs and prepare irrigation guidance." action={<button onClick={startAdd} className="rounded-xl bg-[#237a4b] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#185b37]">＋ Add new farm</button>} />

      {formOpen && (
        <div className="mb-7 rounded-2xl border border-[#dce9dd] bg-white p-5 card-shadow sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="text-base font-extrabold text-[#294632]">{editingId ? "Edit farm details" : "Add a farm"}</h2><p className="mt-1 text-[11px] text-[#8b988e]">All fields are used to prepare the water estimate.</p></div><button onClick={() => setFormOpen(false)} className="rounded-lg px-3 py-1.5 text-sm text-[#7e8d83] hover:bg-[#f3f7f3]">✕</button></div>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Field label="Farm name"><input className={inputClass} value={form.name} onChange={(event) => change("name", event.target.value)} placeholder="e.g. North Field" required /></Field>
            <Field label="Location (town or city)"><input className={inputClass} value={form.location} onChange={(event) => change("location", event.target.value)} placeholder="e.g. Mangalore, India" required /></Field>
            <Field label="Farm area (acres)"><input className={inputClass} type="number" min="0.01" step="0.01" value={form.area} onChange={(event) => change("area", event.target.value)} placeholder="e.g. 0.5" required /></Field>
            <Field label="Crop"><select className={inputClass} value={form.crop} onChange={(event) => change("crop", event.target.value)}>{CROP_OPTIONS.map((item) => <option key={item}>{item}</option>)}</select></Field>
            <Field label="Soil type"><select className={inputClass} value={form.soil} onChange={(event) => change("soil", event.target.value)}>{SOIL_OPTIONS.map((item) => <option key={item}>{item}</option>)}</select></Field>
            <Field label="Crop growth stage"><select className={inputClass} value={form.stage} onChange={(event) => change("stage", event.target.value)}>{STAGE_OPTIONS.map((item) => <option key={item}>{item}</option>)}</select></Field>
            <Field label="Irrigation method"><select className={inputClass} value={form.irrigation} onChange={(event) => change("irrigation", event.target.value)}>{IRRIGATION_OPTIONS.map((item) => <option key={item}>{item}</option>)}</select></Field>
            {error && <div className="self-center text-xs font-semibold text-red-600 sm:col-span-2 xl:col-span-3">{error}</div>}
            <div className="flex items-end gap-2 sm:col-span-2 xl:col-span-3"><button type="submit" className="rounded-xl bg-[#237a4b] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#185b37]">{editingId ? "Save changes" : "Save farm"}</button><button type="button" onClick={() => setFormOpen(false)} className="rounded-xl border border-[#e1e9e1] px-5 py-2.5 text-xs font-bold text-[#718176] hover:bg-[#f8fbf8]">Cancel</button></div>
          </form>
        </div>
      )}

      {farms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#cbdccc] bg-white p-12 text-center"><div className="text-4xl">🌾</div><h2 className="mt-3 font-bold text-[#294632]">No farms yet</h2><p className="mt-1 text-sm text-[#87948a]">Add a farm to start planning irrigation.</p><button onClick={startAdd} className="mt-4 rounded-xl bg-[#237a4b] px-4 py-2 text-xs font-bold text-white">Add your first farm</button></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {farms.map((farm) => {
            const active = farm.id === selectedFarmId;
            return <article key={farm.id} className={`rounded-2xl border bg-white p-5 card-shadow ${active ? "border-[#a8d3b3] ring-1 ring-[#d7ebdc]" : "border-[#e6ede6]"}`}>
              <div className="flex items-start justify-between gap-2"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eaf5ed] text-2xl">🌱</div>{active && <span className="rounded-full bg-[#eaf5ed] px-3 py-1 text-[9px] font-bold uppercase tracking-wide text-[#237a4b]">Active farm</span>}</div>
              <h2 className="mt-4 text-lg font-extrabold text-[#294632]">{farm.name}</h2><p className="mt-1 text-[11px] text-[#859288]">⌖ {farm.location}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-[#f7faf7] p-3"><div><div className="text-[9px] text-[#94a096]">Area</div><div className="mt-1 text-sm font-bold text-[#31543b]">{farm.area} acres</div></div><div><div className="text-[9px] text-[#94a096]">Crop</div><div className="mt-1 text-sm font-bold text-[#31543b]">{farm.crop}</div></div><div><div className="text-[9px] text-[#94a096]">Soil</div><div className="mt-1 text-xs font-semibold text-[#52675a]">{farm.soil}</div></div><div><div className="text-[9px] text-[#94a096]">Irrigation</div><div className="mt-1 text-xs font-semibold text-[#52675a]">{farm.irrigation}</div></div></div>
              <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => setSelectedFarmId(farm.id)} disabled={active} className="flex-1 rounded-xl bg-[#237a4b] px-3 py-2 text-[10px] font-bold text-white disabled:bg-[#eaf5ed] disabled:text-[#237a4b]">{active ? "Currently selected" : "Set as active"}</button><button onClick={() => startEdit(farm)} className="rounded-xl border border-[#e2eae2] px-3 py-2 text-[10px] font-bold text-[#65786a] hover:bg-[#f7faf7]">Edit</button><button onClick={() => remove(farm)} className="rounded-xl border border-[#f1e3e0] px-3 py-2 text-[10px] font-bold text-[#b36a5c] hover:bg-[#fff8f7]">Delete</button></div>
            </article>;
          })}
        </div>
      )}
      <div className="mt-7 rounded-2xl border border-[#e5ece5] bg-[#f0f6f0] p-4 text-[11px] leading-5 text-[#718176]">Your farm details are saved in this browser using local storage. They are not uploaded to a database or shared with other users.</div>
    </>
  );
}
