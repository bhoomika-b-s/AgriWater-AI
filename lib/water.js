const CROP_COEFFICIENTS = {
  Tomato: { Initial: 0.60, Development: 0.80, "Mid-season": 1.15, "Late-season": 0.80 },
  Rice: { Initial: 1.05, Development: 1.10, "Mid-season": 1.20, "Late-season": 0.90 },
  Maize: { Initial: 0.30, Development: 0.70, "Mid-season": 1.20, "Late-season": 0.60 },
  Banana: { Initial: 0.50, Development: 0.85, "Mid-season": 1.10, "Late-season": 1.00 },
  Cucumber: { Initial: 0.60, Development: 0.90, "Mid-season": 1.00, "Late-season": 0.75 },
  Groundnut: { Initial: 0.40, Development: 0.80, "Mid-season": 1.05, "Late-season": 0.60 },
  Coconut: { Initial: 0.70, Development: 0.90, "Mid-season": 1.00, "Late-season": 0.85 },
  Other: { Initial: 0.65, Development: 0.85, "Mid-season": 1.00, "Late-season": 0.80 },
};

const EFFICIENCY = { Drip: 0.90, Sprinkler: 0.75, Surface: 0.60 };
const SQ_METRES_PER_ACRE = 4046.8564224;

export function getCropCoefficient(crop, stage) {
  return CROP_COEFFICIENTS[crop]?.[stage] ?? CROP_COEFFICIENTS.Other[stage] ?? 0.8;
}

/**
 * Estimate gross irrigation water using the FAO-style relationship ETc = ETo × Kc.
 * The estimate subtracts an 80% share of forecast rainfall as effective rainfall,
 * then adjusts for the selected irrigation method's assumed efficiency.
 * This is an educational estimate, not a measured soil-water balance.
 */
export function calculateWaterRequirement(farm, weatherDay = null) {
  if (!farm) return null;
  const rawEto = weatherDay?.et0_fao_evapotranspiration;
  const hasEto = rawEto !== null && rawEto !== undefined && Number.isFinite(Number(rawEto));
  const eto = hasEto ? Number(rawEto) : 4.0;
  const rainfall = Number.isFinite(Number(weatherDay?.precipitation_sum))
    ? Number(weatherDay.precipitation_sum)
    : 0;
  const kc = getCropCoefficient(farm.crop, farm.stage);
  const cropUse = eto * kc;
  const effectiveRain = rainfall * 0.8;
  const netIrrigationMm = Math.max(cropUse - effectiveRain, 0);
  const areaSqMetres = Math.max(Number(farm.area) || 0, 0) * SQ_METRES_PER_ACRE;
  const efficiency = EFFICIENCY[farm.irrigation] ?? 0.75;
  const litres = (netIrrigationMm * areaSqMetres) / efficiency;
  return {
    eto,
    kc,
    cropUse,
    rainfall,
    effectiveRain,
    netIrrigationMm,
    litres: Math.round(litres),
    efficiency,
    areaSqMetres,
    isFallback: !hasEto,
  };
}

export function formatLitres(value) {
  return `${Math.round(Number(value) || 0).toLocaleString("en-IN")} L`;
}

export function getWeatherLabel(code) {
  if (code === 0) return "Clear sky";
  if ([1, 2, 3].includes(code)) return "Partly cloudy";
  if ([45, 48].includes(code)) return "Foggy";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Weather update";
}

export function getWeatherEmoji(code) {
  if (code === 0) return "☀️";
  if ([1, 2, 3].includes(code)) return "🌤️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 56, 57].includes(code)) return "🌦️";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "🌧️";
  if ([95, 96, 99].includes(code)) return "⛈️";
  return "🌱";
}

