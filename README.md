# PortSync — Smart Digital Twin & Intelligent Resource Platform for a GOES Port

> **One Platform. Smarter Ports.**

PortSync is a functional, enterprise-grade operational prototype for a GOES port, uniting vessel & berth management, 7-signal smart resource allocation, fleet & container lifecycle tracking, warehouse & rail/road dispatch, sustainability & predictive maintenance, an interactive SVG Digital Twin, and a non-destructive What-If Disruption Simulation Engine.

## Key Capabilities
- **Overview Dashboard**: Live KPIs, Port Health Score gauge, operational activity & utilization charts, ship arrival timeline, alerts, and rule-based operational insights.
- **Interactive Digital Twin & What-If Simulation**: Live SVG port map (berths, vessels, 8 cranes, 20 moving vehicles, 12 yard blocks, 4 warehouses, rail/road corridor) with click-to-inspect telemetry and non-destructive disruption scenarios (e.g., *Crane 3 fails at Berth 2*).
- **Ship & Dock Management**: Register incoming vessels, evaluate berth suitability, and allocate berths with manual override.
- **Smart Resource Allocation Engine**: Deterministic 7-signal weighted scoring (Availability, Equipment Health, Fuel Level, Warehouse Capacity, Container Priority, Distance, ETA) for Crane, Vehicle, Driver, Warehouse, and Dispatch Timing.
- **Fleet, Container Lifecycle, Warehouse & Dispatch**: End-to-end tracking from Ship Arrival → Unloading → Yard Storage → Warehouse → Rail/Road Dispatch.
- **Alerts, Analytics, Sustainability & Predictive Maintenance**: Alert acknowledgement/resolution, CO₂ per container tracking, and rule-based maintenance flags.
- **End-to-End Workflow & Hackathon Demo Mode**: Guided 12-step operational pipeline and repeatable 10-step judge demo with full reset.

## Tech Stack
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **State & Persistence**: Zustand + `localStorage`
- **Charts & Icons**: Recharts, Lucide React

## Local Development
```bash
npm install
npm run dev
```
*(On Windows PowerShell if `npm.ps1` is restricted, run `npm.cmd install` and `npm.cmd run dev`.)*

## Production Build
```bash
npm run build
```
