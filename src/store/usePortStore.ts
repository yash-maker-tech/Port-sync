import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AllocationRecommendation,
  AllocationWeights,
  Berth,
  Container,
  ContainerStage,
  Crane,
  DispatchPlan,
  Driver,
  OperatorUser,
  PortAlert,
  PriorityLevel,
  Ship,
  SimulationResult,
  Vehicle,
  Warehouse,
  WhatIfScenario,
  YardBlock,
} from '../models/types';
import {
  createInitialAlerts,
  createInitialBerths,
  createInitialContainers,
  createInitialCranes,
  createInitialDispatches,
  createInitialDrivers,
  createInitialShips,
  createInitialVehicles,
  createInitialWarehouses,
  createInitialYardBlocks,
} from '../data/seedData';
import { allocationEngine, DEFAULT_ALLOCATION_WEIGHTS } from '../services/allocationEngine';
import { simulationEngine } from '../services/simulationEngine';

export interface PortStoreState {
  // Auth
  currentUser: OperatorUser | null;
  login: (user: OperatorUser) => void;
  loginDemo: () => void;
  logout: () => void;

  // Core operational entities
  ships: Ship[];
  berths: Berth[];
  cranes: Crane[];
  vehicles: Vehicle[];
  drivers: Driver[];
  yardBlocks: YardBlock[];
  warehouses: Warehouse[];
  containers: Container[];
  dispatches: DispatchPlan[];
  alerts: PortAlert[];

  // Smart Allocation & Simulation
  allocationWeights: AllocationWeights;
  latestRecommendation: AllocationRecommendation | null;
  activeSimulation: SimulationResult | null;
  liveTelemetryEnabled: boolean;

  // Demo & Workflow
  demoStep: number;
  setDemoStep: (step: number) => void;

  // Ship & Berth actions
  registerShip: (input: {
    name: string;
    imo: string;
    flag: string;
    eta: string;
    containerCount: number;
    priority: PriorityLevel;
    cargoType: string;
    draftMeters: number;
    lengthMeters: number;
  }) => Ship;
  assignShipToBerth: (shipId: string, berthId: string) => void;
  releaseBerth: (berthId: string) => void;

  // Allocation actions
  setAllocationWeights: (weights: AllocationWeights) => void;
  generateAllocation: (shipId?: string, containerId?: string) => AllocationRecommendation;
  acceptAllocation: (recId: string) => void;
  rejectAllocation: (recId: string) => void;

  // Fleet & Crane actions
  updateVehicleStatus: (
    vehicleId: string,
    patch: Partial<Pick<Vehicle, 'isAvailable' | 'status' | 'assignedTask' | 'fuelLevel' | 'health' | 'maintenanceStatus'>>
  ) => void;
  updateCraneStatus: (
    craneId: string,
    patch: Partial<Pick<Crane, 'isAvailable' | 'status' | 'health' | 'assignedShipId'>>
  ) => void;

  // Container actions
  advanceContainerStage: (containerId: string, targetStage: ContainerStage, targetLocation?: string) => void;
  unloadNextBatchForShip: (shipId: string, count?: number) => void;

  // Warehouse & Dispatch actions
  createDispatchPlan: (input: {
    mode: 'Rail' | 'Road';
    priority: PriorityLevel;
    departureTime: string;
    warehouseId: string;
    vehicleId?: string;
    destination: string;
    containerIds: string[];
  }) => DispatchPlan;
  updateDispatchStatus: (dispatchId: string, status: DispatchPlan['status']) => void;

  // Alert actions
  acknowledgeAlert: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  addAlert: (alert: Omit<PortAlert, 'id' | 'timestamp' | 'status'>) => void;

  // What-If Simulation actions
  runWhatIfSimulation: (scenario: WhatIfScenario) => SimulationResult;
  approveSimulation: () => void;
  rejectSimulation: () => void;

  // Telemetry & Reset
  setLiveTelemetryEnabled: (enabled: boolean) => void;
  tickTelemetry: () => void;
  resetAllData: () => void;
}

const DEMO_OPERATOR: OperatorUser = {
  id: 'op-demo-1',
  name: 'Capt. Arjun Verma',
  role: 'Senior Port Controller',
  email: 'controller@portsync.goes-port.io',
  shift: 'Day Shift A (06:00 - 18:00)',
};

export const usePortStore = create<PortStoreState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      login: (user) => set({ currentUser: user }),
      loginDemo: () => set({ currentUser: DEMO_OPERATOR }),
      logout: () => set({ currentUser: null }),

      ships: createInitialShips(),
      berths: createInitialBerths(),
      cranes: createInitialCranes(),
      vehicles: createInitialVehicles(),
      drivers: createInitialDrivers(),
      yardBlocks: createInitialYardBlocks(),
      warehouses: createInitialWarehouses(),
      containers: createInitialContainers(),
      dispatches: createInitialDispatches(),
      alerts: createInitialAlerts(),

      allocationWeights: DEFAULT_ALLOCATION_WEIGHTS,
      latestRecommendation: null,
      activeSimulation: null,
      liveTelemetryEnabled: true,

      demoStep: 0,
      setDemoStep: (demoStep) => set({ demoStep }),

      registerShip: (input) => {
        const newShip: Ship = {
          id: `ship-${Date.now()}`,
          name: input.name,
          imo: input.imo,
          flag: input.flag || 'INT',
          eta: input.eta,
          berthWindowMinutes: 6,
          containerCount: input.containerCount,
          unloadedCount: 0,
          priority: input.priority,
          cargoType: input.cargoType,
          draftMeters: input.draftMeters,
          lengthMeters: input.lengthMeters,
          status: 'approaching',
          assignedCraneIds: [],
          delayMinutes: 0,
        };
        set((s) => ({
          ships: [newShip, ...s.ships],
          alerts: [
            {
              id: `alt-${Date.now()}`,
              title: `Incoming Vessel Registered: ${newShip.name}`,
              message: `${newShip.containerCount} containers (${newShip.cargoType}) arriving. Berth allocation ready.`,
              category: 'ship_delay',
              severity: 'info',
              assetId: newShip.id,
              assetName: newShip.name,
              timestamp: new Date().toISOString(),
              status: 'active',
            },
            ...s.alerts,
          ],
        }));
        return newShip;
      },

      assignShipToBerth: (shipId, berthId) => {
        set((s) => {
          const berth = s.berths.find((b) => b.id === berthId);
          if (!berth) return s;

          // Free any previous berth this ship had
          const updatedBerths = s.berths.map((b) => {
            if (b.id === berthId) {
              return { ...b, status: 'occupied' as const, assignedShipId: shipId };
            }
            if (b.assignedShipId === shipId) {
              return { ...b, status: 'available' as const, assignedShipId: undefined };
            }
            return b;
          });

          // Assign available cranes stationed at this berth
          const berthCranes = s.cranes
            .filter((c) => c.berthId === berthId && c.isAvailable && c.status !== 'critical')
            .slice(0, 2)
            .map((c) => c.id);

          const updatedCranes = s.cranes.map((c) =>
            berthCranes.includes(c.id) ? { ...c, assignedShipId: shipId } : c
          );

          const updatedShips = s.ships.map((sh) =>
            sh.id === shipId
              ? {
                  ...sh,
                  assignedBerthId: berthId,
                  status: 'berthed' as const,
                  assignedCraneIds: berthCranes,
                }
              : sh
          );

          return {
            ships: updatedShips,
            berths: updatedBerths,
            cranes: updatedCranes,
          };
        });
      },

      releaseBerth: (berthId) => {
        set((s) => {
          const berth = s.berths.find((b) => b.id === berthId);
          if (!berth?.assignedShipId) return s;
          const shipId = berth.assignedShipId;

          return {
            berths: s.berths.map((b) =>
              b.id === berthId ? { ...b, status: 'available', assignedShipId: undefined } : b
            ),
            ships: s.ships.map((sh) =>
              sh.id === shipId
                ? { ...sh, status: 'departed', assignedBerthId: undefined, assignedCraneIds: [] }
                : sh
            ),
            cranes: s.cranes.map((c) =>
              c.assignedShipId === shipId ? { ...c, assignedShipId: undefined } : c
            ),
          };
        });
      },

      setAllocationWeights: (allocationWeights) => set({ allocationWeights }),

      generateAllocation: (shipId, containerId) => {
        const s = get();
        const ship = shipId ? s.ships.find((x) => x.id === shipId) : s.ships[0];
        const container = containerId
          ? s.containers.find((x) => x.id === containerId)
          : s.containers.find((c) => c.stage !== 'dispatched');

        const rec = allocationEngine.generateRecommendation({
          ship,
          container,
          berths: s.berths,
          cranes: s.cranes,
          vehicles: s.vehicles,
          drivers: s.drivers,
          warehouses: s.warehouses,
          weights: s.allocationWeights,
        });
        set({ latestRecommendation: rec });
        return rec;
      },

      acceptAllocation: (recId) => {
        set((s) => {
          const rec = s.latestRecommendation;
          if (!rec || rec.id !== recId) return s;

          const craneId = rec.recommendedCrane?.item.id;
          const vehicleId = rec.recommendedVehicle?.item.id;
          const driverId = rec.recommendedDriver?.item.id;
          const whId = rec.recommendedWarehouse?.warehouse.id;

          return {
            latestRecommendation: { ...rec, status: 'accepted' },
            cranes: s.cranes.map((c) =>
              c.id === craneId ? { ...c, assignedShipId: rec.targetShipId || c.assignedShipId } : c
            ),
            vehicles: s.vehicles.map((v) =>
              v.id === vehicleId
                ? {
                    ...v,
                    isAvailable: false,
                    assignedDriverId: driverId || v.assignedDriverId,
                    assignedTask: `Allocated to ${rec.recommendedWarehouse?.warehouse.code || 'Quay'}`,
                  }
                : v
            ),
            drivers: s.drivers.map((d) =>
              d.id === driverId ? { ...d, isAvailable: false, assignedVehicleId: vehicleId } : d
            ),
            warehouses: s.warehouses.map((w) =>
              w.id === whId ? { ...w, incomingContainers: w.incomingContainers + 1 } : w
            ),
          };
        });
      },

      rejectAllocation: (recId) => {
        set((s) => {
          if (!s.latestRecommendation || s.latestRecommendation.id !== recId) return s;
          return {
            latestRecommendation: { ...s.latestRecommendation, status: 'rejected' },
          };
        });
      },

      updateVehicleStatus: (vehicleId, patch) => {
        set((s) => ({
          vehicles: s.vehicles.map((v) => (v.id === vehicleId ? { ...v, ...patch } : v)),
        }));
      },

      updateCraneStatus: (craneId, patch) => {
        set((s) => ({
          cranes: s.cranes.map((c) => (c.id === craneId ? { ...c, ...patch } : c)),
        }));
      },

      advanceContainerStage: (containerId, targetStage, targetLocation) => {
        set((s) => {
          const container = s.containers.find((c) => c.id === containerId);
          if (!container) return s;

          const stageLocations: Record<ContainerStage, string> = {
            ship_arrival: 'Ship Manifest',
            unloading: 'Quay Crane Apron',
            yard_storage: 'Yard Block B2',
            warehouse: 'Warehouse B',
            rail_road_dispatch: container.dispatchMode === 'Rail' ? 'Rail Siding 1' : 'Road Gate B',
            dispatched: `Departed (${container.destination})`,
          };

          const newLoc = targetLocation || stageLocations[targetStage];

          // Reflect warehouse occupancy if moving into warehouse
          let updatedWarehouses = s.warehouses;
          if (targetStage === 'warehouse' && container.stage !== 'warehouse') {
            updatedWarehouses = s.warehouses.map((w) =>
              w.id === 'wh-b'
                ? { ...w, occupied: Math.min(w.capacity, w.occupied + 1) }
                : w
            );
          }

          return {
            containers: s.containers.map((c) =>
              c.id === containerId ? { ...c, stage: targetStage, currentLocation: newLoc } : c
            ),
            warehouses: updatedWarehouses,
          };
        });
      },

      unloadNextBatchForShip: (shipId, count = 25) => {
        set((s) => ({
          ships: s.ships.map((sh) => {
            if (sh.id !== shipId) return sh;
            const nextUnloaded = Math.min(sh.containerCount, sh.unloadedCount + count);
            const nextStatus =
              nextUnloaded >= sh.containerCount ? ('ready_to_depart' as const) : ('unloading' as const);
            return { ...sh, unloadedCount: nextUnloaded, status: nextStatus };
          }),
        }));
      },

      createDispatchPlan: (input) => {
        const newPlan: DispatchPlan = {
          id: `disp-${Date.now()}`,
          code: `DSP-${input.mode.toUpperCase()}-${Math.floor(300 + Math.random() * 600)}`,
          mode: input.mode,
          priority: input.priority,
          departureTime: input.departureTime,
          warehouseId: input.warehouseId,
          vehicleId: input.vehicleId,
          containerIds: input.containerIds,
          destination: input.destination,
          status: 'scheduled',
          estimatedDelayMinutes: 0,
        };
        set((s) => ({
          dispatches: [newPlan, ...s.dispatches],
          warehouses: s.warehouses.map((w) =>
            w.id === input.warehouseId
              ? { ...w, outgoingContainers: w.outgoingContainers + Math.max(1, input.containerIds.length) }
              : w
          ),
        }));
        return newPlan;
      },

      updateDispatchStatus: (dispatchId, status) => {
        set((s) => ({
          dispatches: s.dispatches.map((d) => (d.id === dispatchId ? { ...d, status } : d)),
        }));
      },

      acknowledgeAlert: (alertId) => {
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, status: 'acknowledged' } : a)),
        }));
      },

      resolveAlert: (alertId) => {
        set((s) => ({
          alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, status: 'resolved' } : a)),
        }));
      },

      addAlert: (alert) => {
        set((s) => ({
          alerts: [
            {
              ...alert,
              id: `alt-${Date.now()}`,
              timestamp: new Date().toISOString(),
              status: 'active',
            },
            ...s.alerts,
          ],
        }));
      },

      runWhatIfSimulation: (scenario) => {
        const s = get();
        const result = simulationEngine.runScenario(scenario, s.cranes, s.berths);
        set({ activeSimulation: result });
        return result;
      },

      approveSimulation: () => {
        set((s) => {
          const sim = s.activeSimulation;
          if (!sim) return s;

          const failedId = sim.failedCrane.id;
          const replacementId = sim.replacementCrane?.id;
          const affectedBerth = sim.affectedBerth;

          const updatedCranes = s.cranes.map((c) => {
            if (c.id === failedId) {
              return { ...c, isAvailable: false, status: 'critical' as const, assignedShipId: undefined };
            }
            if (replacementId && c.id === replacementId) {
              return {
                ...c,
                berthId: affectedBerth.id,
                assignedShipId: affectedBerth.assignedShipId,
                status: 'operational' as const,
              };
            }
            return c;
          });

          const newAlert: PortAlert = {
            id: `alt-${Date.now()}`,
            title: `What-If Approved: ${sim.replacementCrane?.name || 'Backup'} → ${affectedBerth.code}`,
            message: `${sim.failedCrane.name} taken offline; ${sim.replacementCrane?.name || 'backup'} reassigned. Saved ${sim.alternativePlan.timeSavedMinutes}m vs waiting.`,
            category: 'crane_failure',
            severity: 'warning',
            assetId: failedId,
            assetName: sim.failedCrane.name,
            timestamp: new Date().toISOString(),
            status: 'acknowledged',
          };

          return {
            cranes: updatedCranes,
            activeSimulation: { ...sim, status: 'approved' },
            alerts: [newAlert, ...s.alerts],
          };
        });
      },

      rejectSimulation: () => set({ activeSimulation: null }),

      setLiveTelemetryEnabled: (liveTelemetryEnabled) => set({ liveTelemetryEnabled }),

      tickTelemetry: () => {
        set((s) => {
          if (!s.liveTelemetryEnabled) return s;
          return {
            vehicles: s.vehicles.map((v, i) => {
              if (!v.assignedTask || v.status === 'critical') return v;
              const dx = ((i % 3) - 1) * 8 + (Math.random() - 0.5) * 10;
              const dy = ((i % 2 === 0 ? 1 : -1) * 5) + (Math.random() - 0.5) * 8;
              return {
                ...v,
                x: Math.max(85, Math.min(890, Math.round(v.x + dx))),
                y: Math.max(195, Math.min(430, Math.round(v.y + dy))),
              };
            }),
          };
        });
      },

      resetAllData: () => {
        set({
          ships: createInitialShips(),
          berths: createInitialBerths(),
          cranes: createInitialCranes(),
          vehicles: createInitialVehicles(),
          drivers: createInitialDrivers(),
          yardBlocks: createInitialYardBlocks(),
          warehouses: createInitialWarehouses(),
          containers: createInitialContainers(),
          dispatches: createInitialDispatches(),
          alerts: createInitialAlerts(),
          latestRecommendation: null,
          activeSimulation: null,
          demoStep: 0,
        });
      },
    }),
    {
      name: 'portsync-goes-v1',
    }
  )
);
