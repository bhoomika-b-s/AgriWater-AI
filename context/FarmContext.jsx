"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_FARM } from "@/lib/constants";

const FarmContext = createContext(null);
const STORAGE_KEY = "agriwater-ai-data-v1";

export function FarmProvider({ children }) {
  const [farms, setFarms] = useState([DEFAULT_FARM]);
  const [selectedFarmId, setSelectedFarmId] = useState(DEFAULT_FARM.id);
  const [waterLogs, setWaterLogs] = useState([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.farms)) {
          setFarms(parsed.farms);
          setSelectedFarmId(parsed.selectedFarmId || parsed.farms[0]?.id || "");
          setWaterLogs(Array.isArray(parsed.waterLogs) ? parsed.waterLogs : []);
        }
      }
    } catch (error) {
      console.error("Could not load saved farm data:", error);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ farms, selectedFarmId, waterLogs })
    );
  }, [farms, selectedFarmId, waterLogs, ready]);

  const selectedFarm = useMemo(
    () => farms.find((farm) => farm.id === selectedFarmId) || farms[0] || null,
    [farms, selectedFarmId]
  );

  function addFarm(farmDetails) {
    const newFarm = { ...farmDetails, id: `farm-${Date.now()}` };
    setFarms((current) => [...current, newFarm]);
    setSelectedFarmId(newFarm.id);
  }

  function updateFarm(id, farmDetails) {
    setFarms((current) => current.map((farm) => farm.id === id ? { ...farm, ...farmDetails } : farm));
  }

  function deleteFarm(id) {
    const next = farms.filter((farm) => farm.id !== id);
    setFarms(next);
    if (selectedFarmId === id) setSelectedFarmId(next[0]?.id || "");
  }

  function logWaterUsage(litres, farmId = selectedFarmId) {
    const newLog = {
      id: `log-${Date.now()}`,
      farmId,
      litres: Number(litres),
      date: new Date().toISOString(),
    };
    setWaterLogs((current) => [newLog, ...current]);
  }

  const value = {
    farms,
    selectedFarm,
    selectedFarmId,
    setSelectedFarmId,
    waterLogs,
    addFarm,
    updateFarm,
    deleteFarm,
    logWaterUsage,
    ready,
  };

  return <FarmContext.Provider value={value}>{children}</FarmContext.Provider>;
}

export function useFarm() {
  const context = useContext(FarmContext);
  if (!context) throw new Error("useFarm must be used inside FarmProvider");
  return context;
}
