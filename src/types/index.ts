export type Language = 'en' | 'ta' | 'hi';

export type MachineStatus = 'ONLINE' | 'OFFLINE' | 'MAINTENANCE';

export type DryingStage = 'INITIAL' | 'PREHEAT' | 'ACTIVE DRYING' | 'FINAL DRYING' | 'COMPLETE' | 'PAUSED' | 'STOPPED';

export type AgarbattiType = 'Sandal' | 'Rose' | 'Jasmine' | 'Floral' | 'Other';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface Machine {
  id: string;
  machineNumber: string;
  machineName: string;
  ownerId: string;
  status: MachineStatus;
  lastSeen: string;
  firmwareVersion: string;
}

export interface Batch {
  id: string;
  machineId: string;
  ownerId: string;
  agarbattiType: AgarbattiType;
  fragrance: string;
  trayCount: number;
  initialWeight: number; // in kg
  currentWeight: number; // in kg
  finalWeight?: number; // in kg
  weightLossPercentage?: number;
  targetTemp: number; // in °C
  targetHumidity: number; // in %
  condition: 'Normal' | 'High Humidity' | 'Uneven Drying';
  dryingStage: DryingStage;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'PAUSED';
  createdAt: string;
  completedAt?: string;
  durationSeconds: number;
  averageTemp?: number;
  finalHumidity?: number;
  trayUniformity?: 'GOOD' | 'UNIFORM' | 'IMBALANCE';
}

export interface MachineAlert {
  id: string;
  type: 'HIGH_TEMP' | 'TEMP_IMBALANCE' | 'SENSOR_DISCONNECT' | 'MACHINE_OFFLINE' | 'LOW_BATTERY' | 'HUMIDITY_TARGET' | 'DRYING_COMPLETE';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  timestamp: string;
  dismissed: boolean;
}

export interface MachineState {
  machineId: string;
  machineNumber: string;
  machineStatus: MachineStatus;
  timestamp: string;

  // Main environmental sensors
  temperature: number;
  humidity: number;

  // Multi-tray NTC sensors
  topTrayTemperature: number;
  middleTrayTemperature: number;
  bottomTrayTemperature: number;

  // Load cell weight sensors
  initialWeight: number;
  currentWeight: number;
  finalWeight: number;

  // Actuators
  fanStatus: 'ON' | 'OFF' | 'SAFE_MODE';
  heaterStatus: 'ON' | 'OFF';
  airflowStatus: 'NORMAL' | 'LOW' | 'HIGH';

  // Drying Metrics
  dryingProgress: number; // 0 - 100%
  dryingStage: DryingStage;
  estimatedTimeRemaining: number; // in minutes

  // Solar & Power
  solarPower: number; // Watts
  batteryLevel: number; // %
  powerConsumption: number; // Watts
  powerMode: 'SOLAR ASSIST' | 'BATTERY' | 'GRID';

  // Active Batch metadata
  activeBatchId: string | null;
  agarbattiType: AgarbattiType;
  
  // Safety Alerts
  alerts: MachineAlert[];
}

export interface MachineCommand {
  command: 'START' | 'PAUSE' | 'RESUME' | 'STOP' | 'RESET' | 'SET_TARGET_TEMP' | 'SET_TARGET_HUMIDITY' | 'TRIGGER_HIGH_TEMP';
  payload?: any;
}

export interface SystemComponent {
  id: string;
  name: string;
  category: 'MCU' | 'SENSOR' | 'ACTUATOR' | 'DISPLAY' | 'POWER';
  status: 'CONNECTED' | 'DISCONNECTED' | 'WARNING';
  readings: string;
  lastCheck: string;
  details: string;
}

export interface AppSettings {
  targetTemperature: number;
  maxSafeTemperature: number;
  targetHumidity: number;
  maxTrayDifference: number;
  maxDryingTimeMinutes: number;
  fanMode: 'AUTO' | 'CONTINUOUS' | 'PULSED';
  language: Language;
  voiceGuideEnabled: boolean;
  demoModeEnabled: boolean;
}

export interface DryingHistoryPoint {
  time: string;
  timestamp: number;
  temperature: number;
  humidity: number;
  weight: number;
  topTray: number;
  middleTray: number;
  bottomTray: number;
}
