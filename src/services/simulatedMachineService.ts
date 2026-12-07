import { MachineState, MachineCommand, MachineAlert } from '../types';
import { calculateDryingEstimation } from './dryingEngine';

export type StateListener = (state: MachineState) => void;

class SimulatedMachineService {
  private listeners: Set<StateListener> = new Set();
  private timer: number | null = null;
  private elapsedSeconds: number = 2400; // default pre-loaded to ~72% progress for immediate impressive view
  private isSimulating: boolean = true;
  private maxSafeTemperature: number = 45.0;

  private state: MachineState = {
    machineId: 'mch_2026_001',
    machineNumber: 'ZNT-2026-001',
    machineStatus: 'ONLINE',
    timestamp: new Date().toISOString(),

    temperature: 38.4,
    humidity: 32,

    topTrayTemperature: 39.1,
    middleTrayTemperature: 38.4,
    bottomTrayTemperature: 37.8,

    initialWeight: 1.20,
    currentWeight: 1.06,
    finalWeight: 1.02,

    fanStatus: 'ON',
    heaterStatus: 'ON',
    airflowStatus: 'NORMAL',

    dryingProgress: 72,
    dryingStage: 'ACTIVE DRYING',
    estimatedTimeRemaining: 42,

    solarPower: 68,
    batteryLevel: 76,
    powerConsumption: 42,
    powerMode: 'SOLAR ASSIST',

    activeBatchId: 'ZN-001',
    agarbattiType: 'Sandal',

    alerts: [],
  };

  constructor() {
    this.startSimulation();
  }

  public getState(): MachineState {
    return { ...this.state };
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const currentState = this.getState();
    this.listeners.forEach(fn => fn(currentState));
  }

  public setMaxSafeTemperature(temp: number) {
    this.maxSafeTemperature = temp;
  }

  public startSimulation() {
    if (this.timer) clearInterval(this.timer);
    this.isSimulating = true;
    this.timer = window.setInterval(() => this.tick(), 1000);
  }

  public pauseSimulation() {
    this.isSimulating = false;
    this.state.dryingStage = 'PAUSED';
    this.state.heaterStatus = 'OFF';
    this.state.fanStatus = 'SAFE_MODE';
    this.notify();
  }

  public resetSimulation() {
    this.elapsedSeconds = 0;
    this.state = {
      ...this.state,
      temperature: 28.4,
      humidity: 65,
      topTrayTemperature: 28.6,
      middleTrayTemperature: 28.4,
      bottomTrayTemperature: 28.2,
      initialWeight: 1.20,
      currentWeight: 1.20,
      finalWeight: 1.02,
      fanStatus: 'OFF',
      heaterStatus: 'OFF',
      airflowStatus: 'NORMAL',
      dryingProgress: 0,
      dryingStage: 'INITIAL',
      estimatedTimeRemaining: 60,
      alerts: [],
    };
    this.notify();
  }

  public sendCommand(cmd: MachineCommand) {
    switch (cmd.command) {
      case 'START':
        this.state.dryingStage = 'PREHEAT';
        this.state.heaterStatus = 'ON';
        this.state.fanStatus = 'ON';
        this.state.machineStatus = 'ONLINE';
        if (cmd.payload?.initialWeight) {
          this.state.initialWeight = cmd.payload.initialWeight;
          this.state.currentWeight = cmd.payload.initialWeight;
          this.state.finalWeight = Number((cmd.payload.initialWeight * 0.85).toFixed(2));
        }
        if (cmd.payload?.batchId) {
          this.state.activeBatchId = cmd.payload.batchId;
        }
        if (cmd.payload?.agarbattiType) {
          this.state.agarbattiType = cmd.payload.agarbattiType;
        }
        this.startSimulation();
        break;

      case 'PAUSE':
        this.pauseSimulation();
        break;

      case 'RESUME':
        this.state.dryingStage = 'ACTIVE DRYING';
        this.state.heaterStatus = 'ON';
        this.state.fanStatus = 'ON';
        this.startSimulation();
        break;

      case 'STOP':
        this.isSimulating = false;
        this.state.dryingStage = 'STOPPED';
        this.state.heaterStatus = 'OFF';
        this.state.fanStatus = 'OFF';
        this.notify();
        break;

      case 'RESET':
        this.resetSimulation();
        break;

      case 'TRIGGER_HIGH_TEMP':
        this.state.temperature = 46.8;
        this.state.topTrayTemperature = 47.5;
        this.state.middleTrayTemperature = 46.8;
        this.state.bottomTrayTemperature = 46.0;
        this.evaluateSafetyLimits();
        this.notify();
        break;
    }
  }

  private tick() {
    if (!this.isSimulating) return;

    this.state.timestamp = new Date().toISOString();

    // Solar fluctuation
    const solarNoise = (Math.random() - 0.5) * 4;
    this.state.solarPower = Math.max(0, Math.min(120, Math.round(68 + solarNoise)));
    this.state.batteryLevel = Math.max(10, Math.min(100, Number((76 - (this.elapsedSeconds * 0.001)).toFixed(1))));

    // Tick drying physics if heater/fan active
    if (this.state.dryingStage === 'PREHEAT') {
      this.elapsedSeconds += 1;
      this.state.temperature = Number((this.state.temperature + 0.3).toFixed(1));
      this.state.topTrayTemperature = Number((this.state.temperature + 0.7).toFixed(1));
      this.state.middleTrayTemperature = this.state.temperature;
      this.state.bottomTrayTemperature = Number((this.state.temperature - 0.6).toFixed(1));

      if (this.state.temperature >= 34.0) {
        this.state.dryingStage = 'ACTIVE DRYING';
      }
    } else if (this.state.dryingStage === 'ACTIVE DRYING' || this.state.dryingStage === 'FINAL DRYING') {
      this.elapsedSeconds += 2; // Accelerated for interactive demo feedback

      // Temperature gradually rises and stabilizes around 38.4 - 39.2°C
      const tempTarget = 38.6;
      if (this.state.temperature < tempTarget) {
        this.state.temperature = Number((this.state.temperature + 0.1).toFixed(1));
      } else {
        const noise = (Math.random() - 0.5) * 0.4;
        this.state.temperature = Number((tempTarget + noise).toFixed(1));
      }

      this.state.topTrayTemperature = Number((this.state.temperature + 0.7).toFixed(1));
      this.state.middleTrayTemperature = this.state.temperature;
      this.state.bottomTrayTemperature = Number((this.state.temperature - 0.6).toFixed(1));

      // Humidity drops gradually from initial down towards 24%
      if (this.state.humidity > 24) {
        this.state.humidity = Number((this.state.humidity - 0.15).toFixed(1));
      }

      // Batch Weight loss gradually decreases towards finalWeight (~15% loss)
      const targetWeight = this.state.finalWeight || (this.state.initialWeight * 0.85);
      if (this.state.currentWeight > targetWeight) {
        this.state.currentWeight = Number((this.state.currentWeight - 0.001).toFixed(3));
      }

      // Update Drying Estimation Engine
      const estimation = calculateDryingEstimation(
        this.state.initialWeight,
        this.state.currentWeight,
        targetWeight,
        this.state.temperature,
        this.state.humidity,
        this.state.topTrayTemperature,
        this.state.middleTrayTemperature,
        this.state.bottomTrayTemperature,
        this.elapsedSeconds
      );

      this.state.dryingProgress = estimation.progressPercentage;
      this.state.estimatedTimeRemaining = estimation.estimatedMinutesRemaining;

      if (estimation.progressPercentage >= 100 || this.state.humidity <= 24) {
        this.state.dryingProgress = 100;
        this.state.dryingStage = 'COMPLETE';
        this.state.heaterStatus = 'OFF';
        this.state.fanStatus = 'OFF';
        this.state.estimatedTimeRemaining = 0;
        this.addAlert({
          id: `alt_${Date.now()}`,
          type: 'DRYING_COMPLETE',
          severity: 'INFO',
          title: 'DRYING COMPLETE',
          description: `Batch ${this.state.activeBatchId || 'ZN-001'} has reached target moisture level.`,
          timestamp: new Date().toLocaleTimeString(),
          dismissed: false,
        });
      } else if (estimation.progressPercentage >= 85) {
        this.state.dryingStage = 'FINAL DRYING';
      }
    }

    this.evaluateSafetyLimits();
    this.notify();
  }

  private evaluateSafetyLimits() {
    // 1. High Temperature Emergency Check
    if (this.state.temperature >= this.maxSafeTemperature) {
      if (this.state.heaterStatus !== 'OFF') {
        this.state.heaterStatus = 'OFF';
        this.state.fanStatus = 'SAFE_MODE';
        this.state.airflowStatus = 'HIGH';
        this.addAlert({
          id: `alt_hightemp_${Date.now()}`,
          type: 'HIGH_TEMP',
          severity: 'CRITICAL',
          title: 'HIGH TEMPERATURE EMERGENCY',
          description: `Chamber temperature ${this.state.temperature}°C exceeded maximum safe limit (${this.maxSafeTemperature}°C). Heating shut off automatically.`,
          timestamp: new Date().toLocaleTimeString(),
          dismissed: false,
        });
      }
    }

    // 2. Tray Temperature Imbalance Check
    const maxTray = Math.max(this.state.topTrayTemperature, this.state.middleTrayTemperature, this.state.bottomTrayTemperature);
    const minTray = Math.min(this.state.topTrayTemperature, this.state.middleTrayTemperature, this.state.bottomTrayTemperature);
    const delta = maxTray - minTray;
    if (delta > 2.5) {
      const existing = this.state.alerts.find(a => a.type === 'TEMP_IMBALANCE' && !a.dismissed);
      if (!existing) {
        this.addAlert({
          id: `alt_imbalance_${Date.now()}`,
          type: 'TEMP_IMBALANCE',
          severity: 'WARNING',
          title: 'TRAY TEMPERATURE IMBALANCE',
          description: `Tray temperature variance is ${delta.toFixed(1)}°C. Adjusting circulation fan.`,
          timestamp: new Date().toLocaleTimeString(),
          dismissed: false,
        });
      }
    }
  }

  private addAlert(alert: MachineAlert) {
    // Avoid duplicate un-dismissed alerts of same type
    const exists = this.state.alerts.some(a => a.type === alert.type && !a.dismissed);
    if (!exists) {
      this.state.alerts = [alert, ...this.state.alerts];
    }
  }

  public dismissAlert(alertId: string) {
    this.state.alerts = this.state.alerts.map(a => a.id === alertId ? { ...a, dismissed: true } : a);
    this.notify();
  }
}

export const simulatedMachineService = new SimulatedMachineService();
