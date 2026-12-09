import { fleetGoBrand } from "./theme";

/** Workspace icon — MegaStockUS mark (Apollo blue + scarlet) */
export function FleetGoIcon() {
  return (
    <svg viewBox="0 0 32 32" width="1em" height="1em" aria-hidden focusable="false">
      <rect width="32" height="32" rx="6" fill={fleetGoBrand.field} />
      <text
        x="16"
        y="21"
        textAnchor="middle"
        fill={fleetGoBrand.surface}
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontSize="13"
        fontWeight="700"
        letterSpacing="0.04em"
      >
        M
        <tspan fill={fleetGoBrand.signal}>S</tspan>
      </text>
    </svg>
  );
}
