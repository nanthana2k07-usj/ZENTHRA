import { MachineState, MachineCommand } from '../types';
import { StateListener } from './simulatedMachineService';
import { simulatedMachineService } from './simulatedMachineService';

/**
 * WebSocketMachineService for Real Hardware Integration
 * 
 * Connects to physical ZENTHRA ESP32/Arduino hardware units over WebSocket/MQTT
 * using the unique machine serial number (e.g. ZNT-2026-001).
 */
export class WebSocketMachineService {
  private socket: WebSocket | null = null;
  private listeners: Set<StateListener> = new Set();
  private machineNumber: string = 'ZNT-2026-001';
  private isConnectedToHardware: boolean = false;

  public connect(machineNumber: string, wsUrl: string = 'ws://localhost:8080') {
    this.machineNumber = machineNumber;

    try {
      console.log(`[ZENTHRA Hardware Link] Connecting to ${wsUrl} for machine ${machineNumber}...`);
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log(`[ZENTHRA Hardware Link] Connected to WebSocket bridge for ${machineNumber}`);
        this.isConnectedToHardware = true;
        // Authenticate hardware stream
        this.socket?.send(JSON.stringify({ type: 'SUBSCRIBE', machineNumber }));
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.machineNumber === this.machineNumber) {
            // Update machine state from physical ESP32 sensor payload
            const updatedState: Partial<MachineState> = {
              machineNumber: data.machineNumber,
              temperature: data.temperature ?? 38.4,
              humidity: data.humidity ?? 32.0,
              topTrayTemperature: data.topTray ?? 39.1,
              middleTrayTemperature: data.middleTray ?? 38.4,
              bottomTrayTemperature: data.bottomTray ?? 37.8,
              currentWeight: data.weight ?? 1.06,
              solarPower: data.solarPower ?? 68,
              batteryLevel: data.batteryLevel ?? 76,
              timestamp: new Date().toISOString(),
            };

            this.notifyListeners({ ...simulatedMachineService.getState(), ...updatedState });
          }
        } catch (e) {
          console.warn('[ZENTHRA Hardware Link] Error parsing telemetry message:', e);
        }
      };

      this.socket.onerror = (err) => {
        console.warn('[ZENTHRA Hardware Link] WebSocket hardware server unavailable. Falling back to prototype simulation.', err);
        this.isConnectedToHardware = false;
      };

      this.socket.onclose = () => {
        console.log('[ZENTHRA Hardware Link] Hardware connection closed.');
        this.isConnectedToHardware = false;
      };
    } catch (e) {
      console.warn('[ZENTHRA Hardware Link] Connection attempt failed:', e);
    }
  }

  public sendCommand(cmd: MachineCommand) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: 'COMMAND',
        machineNumber: this.machineNumber,
        command: cmd.command,
        payload: cmd.payload
      }));
    } else {
      // Send to simulation as fallback
      simulatedMachineService.sendCommand(cmd);
    }
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners(state: MachineState) {
    this.listeners.forEach(fn => fn(state));
  }
}

export const webSocketMachineService = new WebSocketMachineService();
