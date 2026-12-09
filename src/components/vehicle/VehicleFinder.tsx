"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useGarage } from "@/lib/garage/store";
import {
  listAllYears,
  listEngines,
  listMakesForYear,
  listModelsForYearMake,
  vehicleInCatalog,
  type VehicleCatalog,
} from "@/lib/vehicles";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";

export function VehicleFinder({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const vehicle = useGarage((s) => s.vehicle);
  const setVehicle = useGarage((s) => s.setVehicle);
  const clearVehicle = useGarage((s) => s.clearVehicle);
  const [catalog, setCatalog] = useState<VehicleCatalog | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [staleSaved, setStaleSaved] = useState(false);
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [engine, setEngine] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setLoadError(false);

    fetch("/api/vehicles")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load vehicles");
        return res.json() as Promise<{ catalog: VehicleCatalog }>;
      })
      .then((data) => {
        if (cancelled) return;
        const next = data.catalog ?? {};
        setCatalog(next);

        if (vehicle) {
          if (vehicleInCatalog(vehicle, next)) {
            setYear(String(vehicle.year));
            setMake(vehicle.make);
            setModel(vehicle.model);
            setEngine(vehicle.engine ?? "");
            setStaleSaved(false);
          } else {
            setYear("");
            setMake("");
            setModel("");
            setEngine("");
            setStaleSaved(true);
            clearVehicle();
          }
        } else {
          setYear("");
          setMake("");
          setModel("");
          setEngine("");
          setStaleSaved(false);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setCatalog({});
        setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // Prefill from garage when opening; ignore garage changes while open
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open-driven fetch
  }, [open]);

  const years = useMemo(
    () => (catalog ? listAllYears(catalog) : []),
    [catalog],
  );
  const makes = useMemo(
    () => (catalog && year ? listMakesForYear(Number(year), catalog) : []),
    [catalog, year],
  );
  const models = useMemo(
    () =>
      catalog && year && make
        ? listModelsForYearMake(Number(year), make, catalog)
        : [],
    [catalog, year, make],
  );
  const engines = useMemo(
    () => (catalog && make && model ? listEngines(make, model, catalog) : []),
    [catalog, make, model],
  );

  const emptyCatalog = !loading && catalog !== null && years.length === 0;

  function save() {
    if (!make || !model || !year) return;
    setVehicle({
      year: Number(year),
      make,
      model,
      engine: engine || undefined,
    });
    setStaleSaved(false);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center">
          <motion.button
            type="button"
            aria-label="Close vehicle finder"
            className="absolute inset-0 bg-black/45"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-finder-title"
            className="relative z-10 w-full max-w-lg rounded-t-xl bg-[var(--surface)] p-5 shadow-xl sm:rounded-xl sm:p-6"
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2
                  id="vehicle-finder-title"
                  className="font-display text-2xl font-semibold uppercase tracking-wide text-[var(--navy)]"
                >
                  Find parts that fit
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  Year, make, model — we&apos;ll show and badge compatible parts
                  across the catalog.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="rounded-md p-1 transition-colors hover:bg-[var(--surface-muted)]"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {staleSaved ? (
              <p className="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                Your saved vehicle is no longer in stock for our parts. Pick
                another below.
              </p>
            ) : null}

            {loading ? (
              <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                Loading vehicles…
              </p>
            ) : loadError ? (
              <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                Couldn&apos;t load vehicles. Try again in a moment.
              </p>
            ) : emptyCatalog ? (
              <p className="py-8 text-center text-sm text-[var(--ink-muted)]">
                No vehicle-specific parts are listed yet. Browse the catalog
                without a vehicle, or check back after inventory sync.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Year</span>
                  <Select
                    value={year}
                    onChange={(e) => {
                      setYear(e.target.value);
                      setMake("");
                      setModel("");
                      setEngine("");
                    }}
                  >
                    <option value="">Select year</option>
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </Select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Make</span>
                  <Select
                    value={make}
                    disabled={!year}
                    onChange={(e) => {
                      setMake(e.target.value);
                      setModel("");
                      setEngine("");
                    }}
                  >
                    <option value="">Select make</option>
                    {makes.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </Select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Model</span>
                  <Select
                    value={model}
                    disabled={!make}
                    onChange={(e) => {
                      setModel(e.target.value);
                      setEngine("");
                    }}
                  >
                    <option value="">Select model</option>
                    {models.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </Select>
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block font-medium">Engine (optional)</span>
                  <Select
                    value={engine}
                    disabled={!model || engines.length === 0}
                    onChange={(e) => setEngine(e.target.value)}
                  >
                    <option value="">Any</option>
                    {engines.map((eng) => (
                      <option key={eng} value={eng}>
                        {eng}
                      </option>
                    ))}
                  </Select>
                </label>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                onClick={save}
                disabled={
                  loading || emptyCatalog || loadError || !make || !model || !year
                }
                className="flex-1"
              >
                Save vehicle
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  clearVehicle();
                  setYear("");
                  setMake("");
                  setModel("");
                  setEngine("");
                  setStaleSaved(false);
                  onClose();
                }}
              >
                Clear
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
