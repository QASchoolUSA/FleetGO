"use client";

import type { ProductFitment } from "@/lib/catalog/types";
import { useGarage } from "@/lib/garage/store";
import { productFitsVehicle, vehicleLabel } from "@/lib/vehicles";

export function FitmentBadge({ fitment }: { fitment: ProductFitment[] }) {
  const vehicle = useGarage((s) => s.vehicle);
  const openFinder = useGarage((s) => s.openFinder);

  if (!vehicle) {
    return (
      <button
        type="button"
        onClick={openFinder}
        className="inline-flex items-center rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--navy)] transition-colors hover:border-[var(--field)]/40"
      >
        Select your vehicle to check fitment
      </button>
    );
  }

  const fits = productFitsVehicle(fitment, vehicle);

  if (fits) {
    return (
      <p className="inline-flex items-center rounded-md bg-[var(--field)] px-3 py-1.5 text-xs font-medium text-white">
        Fits your vehicle · {vehicleLabel(vehicle)}
      </p>
    );
  }

  return (
    <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md border border-[var(--line)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-medium text-[var(--ink-muted)]">
      <span>Not a confirmed fit for {vehicleLabel(vehicle)}</span>
      <button
        type="button"
        onClick={openFinder}
        className="font-semibold text-[var(--field)] hover:underline"
      >
        Change vehicle
      </button>
    </p>
  );
}

export function FitmentList({ fitment }: { fitment: ProductFitment[] }) {
  const vehicle = useGarage((s) => s.vehicle);

  return (
    <ul className="mt-3 divide-y divide-[var(--line)] rounded-lg border border-[var(--line)]">
      {fitment.map((f, i) => {
        const matches =
          vehicle != null &&
          productFitsVehicle([f], vehicle);
        return (
          <li
            key={`${f.make}-${f.model}-${i}`}
            className={`px-4 py-3 text-sm ${matches ? "bg-[var(--field)]/5" : ""}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-[var(--navy)]">
                {f.yearFrom && f.yearTo && f.yearFrom === f.yearTo
                  ? f.yearFrom
                  : `${f.yearFrom}–${f.yearTo}`}{" "}
                {f.make} {f.model}
              </span>
              {f.engine ? (
                <span className="text-[var(--ink-muted)]">· {f.engine}</span>
              ) : null}
              {matches ? (
                <span className="rounded-md bg-[var(--field)] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-white">
                  Fits yours
                </span>
              ) : null}
            </div>
            {f.notes ? (
              <p className="mt-1 text-[var(--ink-muted)]">{f.notes}</p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
