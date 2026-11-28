/**
 * src/api/apiClient.ts
 *
 * Production-Ready Integration Boundary for PortSync.
 * Currently, the prototype executes against deterministic in-memory & LocalStorage-persisted
 * services. In production, each domain service swaps its local adapter for these REST,
 * WebSocket, IoT/GPS telemetry, and ML inference endpoints.
 */

export interface ApiIntegrationConfig {
  mode: 'simulated' | 'hybrid' | 'production';
  restBaseUrl: string;
  wsTelemetryUrl: string;
  iotMqttBrokerUrl: string;
  mlInferenceUrl: string;
  authProvider: 'demo-local' | 'oauth2-rbac';
}

export const defaultApiConfig: ApiIntegrationConfig = {
  mode: 'simulated',
  restBaseUrl: 'https://api.portsync.goes-port.internal/v1',
  wsTelemetryUrl: 'wss://telemetry.portsync.goes-port.internal/ws',
  iotMqttBrokerUrl: 'mqtts://iot.portsync.goes-port.internal:8883',
  mlInferenceUrl: 'https://ml.portsync.goes-port.internal/predict',
  authProvider: 'demo-local',
};

export const INTEGRATION_POINTS = [
  {
    layer: 'PostgreSQL + TimescaleDB',
    target: '/v1/ships, /v1/containers, /v1/dispatches',
    status: 'Simulated (LocalStorage)',
    description: 'Transactional vessel manifests, berth schedules, container lifecycle & audit logs.',
  },
  {
    layer: 'Real-Time WebSocket Hub',
    target: 'wss://.../ws/digital-twin',
    status: 'Simulated (Zustand Reactive State)',
    description: 'Pushes live crane telemetry, berth occupancy, and alert events to all operator consoles.',
  },
  {
    layer: 'GPS & Fleet Telematics',
    target: 'mqtts://.../vehicles/+/gps',
    status: 'Simulated (Coordinate Interpolation)',
    description: 'Streams terminal truck, forklift, and AGV coordinates + fuel sensor levels.',
  },
  {
    layer: 'IoT Crane & Yard Sensors',
    target: 'mqtts://.../cranes/+/health',
    status: 'Simulated (Rule-Based Health)',
    description: 'Spreader load, motor vibration, hydraulic pressure, and yard block occupancy sensors.',
  },
  {
    layer: 'AI / ML Prediction Service',
    target: 'POST /predict/eta-and-allocation',
    status: 'Simulated (Weighted Scoring Engine)',
    description: 'Replaces rule-based scoring with trained ETA delay and predictive maintenance models.',
  },
  {
    layer: 'Auth & Role-Based Access (RBAC)',
    target: 'OAuth2 / OIDC SSO',
    status: 'Demo Operator Account',
    description: 'Enforces Senior Port Controller, Berth Planner, and Fleet Supervisor permissions.',
  },
];

export async function apiRequest<T>(
  endpoint: string,
  _options?: RequestInit,
  fallback?: () => T
): Promise<T> {
  // In prototype mode, execute the local simulated fallback transparently
  if (fallback) {
    return Promise.resolve(fallback());
  }
  throw new Error(`Endpoint ${endpoint} requires production backend connection.`);
}
