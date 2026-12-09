"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GarageVehicle } from "@/lib/vehicles";

type GarageState = {
  vehicle: GarageVehicle | null;
  finderOpen: boolean;
  setVehicle: (vehicle: GarageVehicle | null) => void;
  clearVehicle: () => void;
  openFinder: () => void;
  closeFinder: () => void;
};

export const useGarage = create<GarageState>()(
  persist(
    (set) => ({
      vehicle: null,
      finderOpen: false,
      setVehicle: (vehicle) => set({ vehicle }),
      clearVehicle: () => set({ vehicle: null }),
      openFinder: () => set({ finderOpen: true }),
      closeFinder: () => set({ finderOpen: false }),
    }),
    {
      name: "fleetgo-garage",
      partialize: (state) => ({ vehicle: state.vehicle }),
    },
  ),
);
